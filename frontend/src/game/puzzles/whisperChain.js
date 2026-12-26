/**
 * Rules for the Hall of Whispers (Temple of Echoes, Quest 6).
 *
 * Each statue holds a thread to the next, and knows of no other. The player must
 * turn every thread around. They can hold on to three statues: one in the left
 * hand, one in the right, and the one they stand at. A statue that no hand holds
 * and no thread leads to is lost.
 *
 * Nothing here checks the order of the moves. The threads are really cut and
 * tied, and what goes wrong is whatever would go wrong in code.
 */
import { neverTwice } from "./fresh.js";

const HALLS = [
  { words: ["Please", "wipe", "your", "feet", "first"], isDark: false },
  // In the dark, the candle lasts exactly four steps for each statue
  { words: ["Tell", "them", "I", "only", "went", "for", "water"], isDark: true },
];
export const HALL_COUNT = HALLS.length;
const STEPS_PER_STATUE = 4;

function shuffled(count) {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export const createChain = neverTwice((hall) => {
  const { words, isDark } = HALLS[hall];
  const count = words.length;
  return {
    hall,
    isDark,
    words: [...words].reverse(),     // strung backwards: that is the problem
    next: words.map((_, i) => (i + 1 < count ? i + 1 : null)),
    spots: shuffled(count),          // where each statue stands in the room
    left: null,
    here: 0,
    right: null,
    stepsLeft: isDark ? count * STEPS_PER_STATUE : null,
    phase: "turning",                // "turning" | "spoken" | "lost"
    slip: null,
  };
});

/** The statues a whisper passes through from one of them, and whether it circles. */
export function follow(next, start) {
  const path = [];
  let at = start;
  while (at !== null && !path.includes(at)) {
    path.push(at);
    at = next[at];
  }
  return { path, isLoop: at !== null };
}

const MOVES = {
  left: ({ here }) => ({ left: here }),
  right: ({ here, next, right }) => ({ right: here === null ? right : next[here] }),
  turn: ({ here, next, left }) => ({ next: next.map((to, i) => (i === here ? left : to)) }),
  step: ({ right }) => ({ here: right }),
};

const lose = (state, slip) => ({ ...state, phase: "lost", slip });

/** Makes one move. A move that would change nothing is free. */
export function move(state, name) {
  if (state.phase !== "turning") return state;
  const change = MOVES[name](state);
  const isIdle = Object.entries(change).every(([key, value]) => String(value) === String(state[key]));
  if (isIdle) return state;
  if (state.stepsLeft === 0) return lose(state, { kind: "dark" });

  const after = { ...state, ...change, stepsLeft: state.stepsLeft === null ? null : state.stepsLeft - 1 };
  const trails = [after.left, after.here, after.right].map((hand) => follow(after.next, hand));
  if (trails.some(({ isLoop }) => isLoop)) return lose(after, { kind: "loop", statue: state.here });

  const held = new Set(trails.flatMap(({ path }) => path));
  const lost = after.next.map((_, i) => i).filter((i) => !held.has(i));
  if (lost.length > 0) return lose(after, { kind: name, statue: state.here, lost });
  return after;
}

/** Lets the statues speak, starting from the one in the left hand. */
export function speak(state) {
  if (state.phase !== "turning" || state.left === null) return state;
  const { path } = follow(state.next, state.left);
  const count = state.words.length;
  if (path.length < count) return lose(state, { kind: "early", heard: path.length });
  // They were strung from the last word to the first, so the last statue has to begin
  return path[0] === count - 1 ? { ...state, phase: "spoken" } : lose(state, { kind: "backwards" });
}

const statues = (count) => (count === 1 ? "One statue" : `${count} statues`);

export function explainMistake({ slip, words }) {
  const name = `statue ${(slip.statue ?? 0) + 1}`;
  switch (slip.kind) {
    case "turn":
      return `You cut the thread of ${name} while no one held the other end. ${statues(slip.lost.length)} can't be found now.`;
    case "left":
      return `Your left hand let go of what it was holding. ${statues(slip.lost.length)} rolled away.`;
    case "right":
      return `Your right hand let go of what it was holding, and nothing else led there. ${statues(slip.lost.length)} can't be found now.`;
    case "step":
      return `You walked away from ${name}, and neither hand was holding it. It took that personally.`;
    case "loop":
      return `At ${name}, the thread now runs in a circle. They will be whispering to each other forever.`;
    case "dark":
      return "The candle is out. Each statue needs four steps, and no more. Something was done twice.";
    case "backwards":
      return "Every one of them spoke. Backwards. That is how they were when you came. You have led a very fine tour of the problem.";
    default:
      return `Only ${slip.heard} of ${words.length} spoke. The rest are still strung the old way.`;
  }
}
