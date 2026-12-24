/**
 * Rules for the Last Letters (Verdant Arbor, Quest 15).
 *
 * Every letter has a number for how much it matters. They hang in rows, filled from the
 * left, and no letter may hang below one that matters less. So the most urgent is always
 * on top, and nothing else about their order is known.
 *
 * Sending the top one leaves a gap. The last letter takes its place, and sinks: it changes
 * places with the more urgent of the two below it, until neither is more urgent. A new
 * letter lands in the first free place at the bottom, and rises past every less urgent one.
 *
 * One letter is loose at a time, and only it can be moved. The first wrong move ends the
 * attempt. Below place i hang 2i + 1 and 2i + 2. No two letters have the same number.
 */

const SEND = "send";
const ARRIVE = "arrive";

const STAGES = [
  { count: 8, events: [SEND, SEND, SEND, SEND] },
  { count: 12, events: [SEND, SEND, SEND, SEND, SEND] },
  { count: 7, events: [ARRIVE, SEND, ARRIVE, SEND, ARRIVE, SEND], isDark: true },
  { count: 10, events: [ARRIVE, SEND, ARRIVE, SEND, SEND, ARRIVE, SEND, SEND], isDark: true, hasLastLetter: true },
];
export const STAGE_COUNT = STAGES.length;
export const LEAST_URGENT = 1; // the letter at the very bottom of the last tree

function shuffled(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const parentOf = (i) => (i === 0 ? null : (i - 1) >> 1);

/** Hangs letters so that none is below a less urgent one. */
function hang(numbers) {
  const letters = [];
  for (const number of numbers) {
    let i = letters.push(number) - 1;
    while (i > 0 && letters[parentOf(i)] < number) {
      letters[i] = letters[parentOf(i)];
      i = parentOf(i);
    }
    letters[i] = number;
  }
  return letters;
}

/** The places the loose letter could go to: { left, right } while sinking, { up } while rising. */
export function waysOut({ letters, loose, isSinking }) {
  if (loose === null) return {};
  if (!isSinking) return loose === 0 ? {} : { up: parentOf(loose) };
  const [left, right] = [loose * 2 + 1, loose * 2 + 2];
  return { ...(left < letters.length && { left }), ...(right < letters.length && { right }) };
}

/** What the loose letter should do: one of the ways out, or "stay". */
function rightMove(state) {
  const { letters, loose, isSinking } = state;
  const ways = Object.entries(waysOut(state));
  if (!isSinking) return letters[ways[0][1]] < letters[loose] ? "up" : "stay";
  const [way, place] = ways.reduce((a, b) => (letters[b[1]] > letters[a[1]] ? b : a));
  return letters[place] > letters[loose] ? way : "stay";
}

/** Whether a tree asks for everything: both sides, stopping in time, and rising all the way or not at all. */
function isWorthPlaying(start) {
  const seen = new Set();
  let state = start;
  while (state.phase !== "done") {
    if (state.phase === "ready") {
      state = takeNext(state);
      if (state.phase !== "moving") return false; // nothing to decide
      if (state.isSinking && rightMove(state) === "stay") return false;
      if (!state.isSinking && rightMove(state) === "stay") seen.add("stays at the bottom");
    } else {
      const way = rightMove(state);
      seen.add(way === "stay" && state.isSinking ? "stops in time" : way);
      state = way === "stay" ? stay(state) : swap(state, way);
      if (way === "up" && state.loose === null && state.settledAt === 0) seen.add("rises to the top");
    }
  }
  const needed = ["left", "right", "stops in time"];
  if (start.events.some(({ type }) => type === ARRIVE)) needed.push("stays at the bottom", "rises to the top");
  return needed.every((move) => seen.has(move));
}

function createRandomTree(stage) {
  const { count, events, isDark = false, hasLastLetter = false } = STAGES[stage];
  const numbers = shuffled(Array.from({ length: 90 }, (_, i) => i + 10));
  const hung = numbers.splice(0, count);
  if (hasLastLetter) hung[0] = LEAST_URGENT;
  return {
    stage,
    isDark,          // only the loose letter, and those it could change places with
    letters: hang(shuffled(hung)),
    events: events.map((type) => (type === ARRIVE ? { type, number: numbers.pop() } : { type })),
    step: 0,         // events that are over
    sent: [],
    loose: null,     // the place of the letter that may move
    isSinking: false,
    settledAt: null, // where the last loose letter ended up
    phase: "ready",  // "ready" | "moving" | "done" | "lost"
    slip: null,
  };
}

export function createLetters(stage = 0) {
  let state = createRandomTree(stage);
  while (!isWorthPlaying(state)) state = createRandomTree(stage);
  return state;
}

/** The loose letter stops here. The next event waits until takeNext. */
function settle(state) {
  const step = state.step + 1;
  return { ...state, step, loose: null, settledAt: state.loose, phase: step === state.events.length ? "done" : "ready" };
}

/** A letter with nowhere left to go has settled by itself. */
const settleIfStuck = (state) => (Object.keys(waysOut(state)).length === 0 ? settle(state) : state);

/** Sends the top letter, or lets a new one fall in. */
export function takeNext(state) {
  if (state.phase !== "ready") return state;
  const { type, number } = state.events[state.step];
  if (type === ARRIVE) {
    const letters = [...state.letters, number];
    return settleIfStuck({ ...state, letters, loose: letters.length - 1, isSinking: false, phase: "moving" });
  }
  const letters = [...state.letters];
  const sent = [...state.sent, letters[0]];
  letters[0] = letters.at(-1);
  letters.pop();
  return settleIfStuck({ ...state, letters, sent, loose: 0, isSinking: true, phase: "moving" });
}

/** Changes places with a neighbour: "left", "right" or "up". */
export function swap(state, way) {
  const { letters, loose, phase, isSinking } = state;
  const ways = waysOut(state);
  const place = ways[way];
  if (phase !== "moving" || place === undefined) return state;

  const [letter, other] = [letters[loose], letters[place]];
  const moved = [...letters];
  moved[loose] = other;
  moved[place] = letter;
  const next = { ...state, letters: moved, loose: place };
  const lose = (reason, third) => ({ ...next, phase: "lost", slip: { reason, letter, other, third } });

  if (!isSinking) return other > letter ? lose("rose-too-far") : settleIfStuck(next);
  if (other < letter) return lose("sank-too-far");
  const beside = letters[ways[way === "left" ? "right" : "left"]];
  return beside > other ? lose("wrong-side", beside) : settleIfStuck(next);
}

/** Leaves the loose letter where it is. */
export function stay(state) {
  const { letters, loose, phase, isSinking } = state;
  if (phase !== "moving") return state;
  const near = Object.values(waysOut(state)).map((place) => letters[place]);
  const wrong = isSinking ? near.find((number) => number > letters[loose]) : near.find((number) => number < letters[loose]);
  if (wrong === undefined) return settle(state);
  return { ...state, phase: "lost", slip: { reason: isSinking ? "stopped-high" : "stopped-low", letter: letters[loose], other: wrong } };
}

export function explainMistake({ slip: { reason, letter, other, third } }) {
  switch (reason) {
    case "wrong-side": return `Now ${other} hangs above ${third}, and ${third} matters more. When both are waiting below, the more urgent one goes up.`;
    case "sank-too-far": return `${letter} matters more than ${other}, and now it hangs below it. It should have stopped where it was.`;
    case "stopped-high": return `${other} is still waiting under ${letter}, and it matters more. Nobody would ever have got to it.`;
    case "rose-too-far": return `${other} matters more than ${letter}. A new letter may push past the small ones. It may not push past that one.`;
    default: return `${other} hangs above ${letter}, and matters less. A new letter does not know that it is important. You have to tell it.`;
  }
}
