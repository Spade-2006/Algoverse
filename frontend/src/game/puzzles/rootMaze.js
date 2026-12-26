/**
 * Rules for the Root Maze (Verdant Arbor, Quest 11).
 *
 * Roots fork downwards from a trunk and never join again. Every knot where a root
 * forks or ends needs a light, and the lights must be lit from left to right. The
 * lamp lasts for one way in and one way out of each root.
 *
 * Everything left of a knot hangs from its left side, so the only way is: finish
 * the left side, light this knot, finish the right side, go back up. To know what
 * comes next it is enough to remember which side one came back from.
 *
 * Knots are numbered from left to right, so knot i is the one to light after i - 1.
 */
import { neverTwice } from "./fresh.js";

const STAGES = [
  { grow: () => growFullRoots(Math.random() < 0.3 ? 5 : 7) },
  { grow: () => growRandomRoots(8) },
  { grow: () => growRandomRoots(9), isDark: true },
  { grow: () => growRandomRoots(12), isDark: true },
];
export const STAGE_COUNT = STAGES.length;
const MAX_DEPTH = 4; // as many forks below the trunk as fit on the screen

/** Builds roots, with chooseTop(first, last) saying which of the knots first..last is on top. */
function growRoots(count, chooseTop) {
  const knots = [];
  const grow = (first, last, parent, depth) => {
    if (first > last) return null;
    const top = chooseTop(first, last);
    knots[top] = { parent, depth };
    knots[top].left = grow(first, top - 1, top, depth + 1);
    knots[top].right = grow(top + 1, last, top, depth + 1);
    return top;
  };
  grow(0, count - 1, null, 0);
  return knots;
}

/** Random roots where every knot forks, or ends. This takes an odd number of knots. */
export const growFullRoots = (count) => growRoots(count, (first, last) => (
  first === last ? first : first + 1 + 2 * Math.floor(Math.random() * ((last - first) / 2))
));

/** Random roots where some knots fork, and others go on to one side only. */
export function growRandomRoots(count) {
  for (;;) {
    const knots = growRoots(count, (first, last) => first + Math.floor(Math.random() * (last - first + 1)));
    const having = (test) => knots.filter(test).length;
    const forks = having(({ left, right }) => left !== null && right !== null);
    const onlyLeft = having(({ left, right }) => left !== null && right === null);
    const onlyRight = having(({ left, right }) => left === null && right !== null);
    const trunk = knots.find(({ parent }) => parent === null);
    const isDeep = knots.some(({ depth }) => depth > MAX_DEPTH);
    if (!isDeep && forks >= 2 && onlyLeft >= 1 && onlyRight >= 1 && trunk.left !== null && trunk.right !== null) return knots;
  }
}

export const createMaze = neverTwice((stage) => {
  const { grow, isDark = false } = STAGES[stage];
  const knots = grow();
  return {
    stage,
    isDark,                                        // only the knot the hero stands at can be seen
    knots,                                         // each { parent, depth, left, right }
    at: knots.findIndex(({ parent }) => parent === null),
    cameFrom: "above",                             // "above" | "left" | "right"
    entered: knots.map(({ parent }) => parent === null),
    litCount: 0,                                   // knots 0 to litCount - 1 are lit
    phase: "walking",                              // "walking" | "done" | "lost"
    slip: null,
  };
});

const lose = (state, slip) => ({ ...state, phase: "lost", slip });

/** Goes down the root on one side: "left" or "right". */
export function goDown(state, side) {
  const { knots, at, entered, phase } = state;
  const next = knots[at][side];
  if (phase !== "walking" || next === null) return state;
  if (entered[next]) return lose(state, "again");
  return { ...state, at: next, cameFrom: "above", entered: entered.map((was, i) => was || i === next) };
}

export function goUp(state) {
  const { knots, at, phase } = state;
  if (phase !== "walking") return state;
  const { parent } = knots[at];
  if (parent === null) return lose(state, "left-early");
  return { ...state, at: parent, cameFrom: knots[parent].left === at ? "left" : "right" };
}

/** Leaves a light at the knot the hero stands at. */
export function light(state) {
  const { at, knots, litCount, phase } = state;
  if (phase !== "walking" || at < litCount) return state;
  if (at > litCount) return lose(state, "out-of-order");
  return { ...state, litCount: litCount + 1, phase: litCount + 1 === knots.length ? "done" : "walking" };
}

export function explainMistake({ slip }) {
  if (slip === "again") return "You have been down that root before. The lamp lasts for one way in and one way out. Finish a side before you leave it.";
  if (slip === "left-early") return "That is the way out, and there are knots still dark behind you. They have noticed.";
  return "Something further to the left is still dark. Everything on a knot's left side comes before the knot.";
}
