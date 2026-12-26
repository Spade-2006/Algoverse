/**
 * Rules for the Circling Hall (Temple of Echoes, Quest 7).
 *
 * A path of rooms that all look alike. It either ends at a wall, or its last
 * room leads back into an earlier one. The hero and the Echo start at the
 * entrance. The only news from the dark is whether they are in the same room.
 *
 * "decide": does the path end, or circle?  "find": where does the circle begin?
 * An answer counts only when the walk has proved it, so guessing never wins.
 */
import { neverTwice } from "./fresh.js";

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

function circlingPath() {
  for (;;) {
    const path = { tail: randomInt(3, 7), loop: randomInt(4, 8) };
    // Otherwise the first meeting would already be where the circle begins
    if (path.tail % path.loop !== 0) return path;
  }
}
const endingPath = () => ({ tail: randomInt(7, 12), loop: 0 });

const STAGES = [
  { goal: "decide", isLit: true, createPath: circlingPath },
  { goal: "decide", isLit: false, createPath: endingPath },
  { goal: "decide", isLit: false, createPath: () => (Math.random() < 0.5 ? circlingPath() : endingPath()) },
  { goal: "find", isLit: true, createPath: circlingPath },
  { goal: "find", isLit: false, createPath: circlingPath },
];
export const STAGE_COUNT = STAGES.length;
const SPARE_STEPS = 2;

/** Moves the method needs: walk until they meet, go back, walk until they meet. */
export function stepsNeeded({ tail, loop }) {
  return Math.ceil(tail / loop) * loop + 1 + tail;
}

export const createPathState = neverTwice((stage) => {
  const { goal, isLit, createPath } = STAGES[stage];
  const path = createPath();
  return {
    stage,
    goal,
    isLit,
    path,
    hero: 0,
    echo: 0,
    meetings: 0,           // times they parted, and then met again
    justMet: false,        // ...on the last move
    stepsLeft: goal === "find" && !isLit ? stepsNeeded(path) + SPARE_STEPS : null,
    phase: "walking",      // "walking" | "solved" | "lost"
    slip: null,
  };
});

/** The room after this one, or the same room if there is only a wall ahead. */
export function nextRoom({ tail, loop }, room) {
  if (room + 1 < tail + loop) return room + 1;
  return loop > 0 ? tail : room;
}

export const isTogether = ({ hero, echo }) => hero === echo;
export const isAtWall = ({ path, echo }) => nextRoom(path, echo) === echo;

const MOVES = {
  same: ({ path, hero, echo }) => ({ hero: nextRoom(path, hero), echo: nextRoom(path, echo) }),
  double: ({ path, hero, echo }) => ({ hero: nextRoom(path, hero), echo: nextRoom(path, nextRoom(path, echo)) }),
  back: ({ echo }) => ({ hero: 0, echo }),
};

const lose = (state, kind) => ({ ...state, phase: "lost", slip: kind });

/** Makes one move. A move that would change nothing is free. */
export function walk(state, name) {
  if (state.phase !== "walking" || (name === "back" && state.goal !== "find")) return state;
  const { hero, echo } = MOVES[name](state);
  if (hero === state.hero && echo === state.echo) return state;
  if (state.stepsLeft === 0) return lose(state, "dark");

  // Reaching the same wall proves nothing about circles
  const justMet = !isTogether(state) && hero === echo && state.path.loop > 0;
  return {
    ...state,
    hero,
    echo,
    justMet,
    meetings: state.meetings + (justMet ? 1 : 0),
    stepsLeft: state.stepsLeft === null ? null : state.stepsLeft - 1,
  };
}

/** answer: "circle" or "end" when deciding, "here" when finding. */
export function claim(state, answer) {
  if (state.phase !== "walking" || (answer === "here") !== (state.goal === "find")) return state;
  const solved = { ...state, phase: "solved" };

  if (answer === "here") {
    if (!state.justMet) return lose(state, "alone");
    // The first meeting proves a circle. Only a second one can prove where it begins
    if (state.meetings < 2) return lose(state, "met-once");
    return state.hero === state.path.tail ? solved : lose(state, "elsewhere");
  }
  if (state.meetings > 0) return answer === "circle" ? solved : lose(state, "it-circles");
  if (isAtWall(state)) return answer === "end" ? solved : lose(state, "it-ends");
  return lose(state, "unproven");
}

const MISTAKES = {
  "dark": "The lamp is out. Walk until you meet, go back once, and walk until you meet again. There is no oil for a second lap.",
  "alone": "You pointed at a room you had not just met in. In the dark, that is only a room.",
  "met-once": "You have met once. That proves there is a circle, and nothing about where it begins. Go back to the entrance.",
  "elsewhere": "You did meet here. But this is only somewhere on the circle. It begins in another room.",
  "it-circles": "You left the Echo, and then you caught up with it from behind. No straight path does that.",
  "it-ends": "The Echo has its face against a wall. Circles do not have those.",
  "unproven": "Perhaps. But no one has met anyone again, and no one has found a wall. That was a guess.",
};
export const explainMistake = ({ slip }) => MISTAKES[slip];
