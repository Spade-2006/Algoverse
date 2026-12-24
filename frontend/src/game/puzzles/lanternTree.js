import { growRandomRoots, growRoots } from "./rootMaze.js";

/**
 * Rules for the Lantern Tree (Verdant Arbor, Quest 12).
 *
 * Lanterns hang in rows, up to two below each one. They must be lit row by row from
 * the top, and each row from left to right. Only a lantern that is already lit shows
 * what hangs below it, so the hero keeps the lanterns still to light in a line.
 *
 * Whatever hangs below the lantern just lit belongs behind everyone already in line,
 * left one first. A mistake shows only when the lantern's turn comes.
 *
 * Lanterns are numbered row by row, so lantern i is the one to light after i - 1.
 */

const STAGES = [
  { count: 5, tops: [3, 1, 0, 2, 4] },
  { count: 8 },
  { count: 9, isDark: true },
  { count: 12, isDark: true },
];
export const STAGE_COUNT = STAGES.length;

/** Numbers a tree row by row. `column` keeps each lantern's place from left to right. */
function hangLanterns(knots) {
  const order = [knots.findIndex(({ parent }) => parent === null)];
  for (const knot of order) for (const side of [knots[knot].left, knots[knot].right]) if (side !== null) order.push(side);
  const numberOf = (knot) => (knot === null ? null : order.indexOf(knot));
  return order.map((knot) => ({
    column: knot,
    row: knots[knot].depth,
    left: numberOf(knots[knot].left),
    right: numberOf(knots[knot].right),
  }));
}

/** Random lanterns where the second one has something below it, so that going deep first is wrong. */
function hangRandomLanterns(count) {
  for (;;) {
    const lanterns = hangLanterns(growRandomRoots(count));
    if (lanterns[1].left !== null || lanterns[1].right !== null) return lanterns;
  }
}

/** Different numbers, in no order: how bright each lantern says it is. */
function pickBrightness(count) {
  const picked = new Set();
  while (picked.size < count) picked.add(10 + Math.floor(Math.random() * 90));
  return [...picked];
}

export function createLanterns(stage = 0) {
  const { count, tops, isDark = false } = STAGES[stage];
  const left = tops && [...tops];
  const lanterns = left ? hangLanterns(growRoots(count, () => left.shift())) : hangRandomLanterns(count);
  const brightness = pickBrightness(count);
  return {
    stage,
    isDark,                      // only the lantern lit last, and what hangs below it, can be seen
    lanterns: lanterns.map((lantern, i) => ({ ...lantern, brightness: brightness[i] })),
    line: [0],                   // lanterns still to light, the front first
    hasTicket: lanterns.map((_, i) => i === 0), // who has ever been put in line
    held: null,                  // "left" | "right": the one the hero is about to put in line
    at: null,                    // the lantern lit last
    litCount: 0,                 // lanterns 0 to litCount - 1 are lit
    phase: "lighting",           // "lighting" | "done" | "lost"
    slip: null,
  };
}

/** Picks one of the two lanterns below the one lit last: "left" or "right". */
export function pick(state, side) {
  const { lanterns, at, held, hasTicket, phase } = state;
  const lantern = lanterns[at]?.[side] ?? null;
  if (phase !== "lighting" || lantern === null || hasTicket[lantern] || held === side) return state;
  return { ...state, held: side };
}

/** Puts the picked lantern at one end of the line: "front" or "back". */
export function putInLine(state, end) {
  const { lanterns, at, held, line, hasTicket, phase } = state;
  if (phase !== "lighting" || held === null) return state;
  const lantern = lanterns[at][held];
  return {
    ...state,
    line: end === "front" ? [lantern, ...line] : [...line, lantern],
    hasTicket: hasTicket.map((had, i) => had || i === lantern),
    held: null,
  };
}

/** Lights the lantern at the front of the line. */
export function lightNext(state) {
  const { lanterns, line, held, litCount, hasTicket, phase } = state;
  if (phase !== "lighting" || held !== null) return state;
  const [next, ...rest] = line;
  if (next !== litCount) {
    let slip = "wrong-side-first";
    if (!hasTicket[litCount]) slip = "forgotten";
    else if (lanterns[next].row > lanterns[litCount].row) slip = "too-deep";
    return { ...state, phase: "lost", slip };
  }
  return {
    ...state,
    at: next,
    line: rest,
    litCount: litCount + 1,
    phase: litCount + 1 === lanterns.length ? "done" : "lighting",
  };
}

export function explainMistake({ slip }) {
  if (slip === "forgotten") return "Somebody was never given a place in line. Before you light the next one, look at what hangs below this one. Both sides.";
  if (slip === "too-deep") return "That one hangs lower than a lantern still waiting. It pushed in, and it knows it. New arrivals go behind everyone already in line.";
  return "Right row, wrong order. The left one joins the line before the right one, or their whole row comes out crooked.";
}
