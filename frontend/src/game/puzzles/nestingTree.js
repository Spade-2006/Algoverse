import { growRandomRoots, growRoots } from "./rootMaze.js";

/**
 * Rules for the Nesting Tree (Verdant Arbor, Quest 13).
 *
 * Birds nest by number: at every nest, smaller numbers belong on its left side and
 * larger ones on its right side. That holds for everything on a side, not only for
 * the nest right below.
 *
 * Trees 1 and 2: lead lost birds home. A nest shows its number only when the hero has
 * reached it, and there is no way back up, so every number must decide the way.
 *
 * Trees 3 and 4: one nest holds something that is not a bird. Its number agrees with
 * the nest right above it, and is still wrong because of one much higher up. The hero
 * may walk freely, and may accuse once.
 *
 * Nests are numbered from left to right, so real numbers grow with the index.
 */

const STAGES = [
  { kind: "lead", count: 7, tops: [3, 1, 0, 2, 5, 4, 6], minDepth: 2 },
  { kind: "lead", count: 12, minDepth: 3 },
  { kind: "accuse", count: 9, minReach: 2 },
  { kind: "accuse", count: 12, minReach: 3, isDark: true },
];
export const STAGE_COUNT = STAGES.length;
export const BIRD_COUNT = 3;

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const shuffle = (list) => list.map((value) => [Math.random(), value]).sort(([a], [b]) => a - b).map(([, value]) => value);

/** Growing numbers with gaps, so that a stranger's number can lie between two of them. */
function numberNests(nests) {
  let number = randomInt(4, 9);
  return nests.map((nest) => {
    const numbered = { ...nest, number };
    number += randomInt(3, 7);
    return numbered;
  });
}

/**
 * What may nest at a place, going by every nest above it: { above, below }, the two
 * numbers it must lie between (null: no limit), and how far up each of them is.
 */
export function limitsAt(nests, place) {
  const limits = { above: null, below: null, aboveReach: 0, belowReach: 0 };
  let reach = 1;
  for (let i = place; nests[i].parent !== null; i = nests[i].parent, reach++) {
    const { number, left } = nests[nests[i].parent];
    if (left === i && (limits.below === null || number < limits.below)) Object.assign(limits, { below: number, belowReach: reach });
    if (left !== i && (limits.above === null || number > limits.above)) Object.assign(limits, { above: number, aboveReach: reach });
  }
  return limits;
}

export function fits(nests, place) {
  const { above, below } = limitsAt(nests, place);
  const { number } = nests[place];
  return (above === null || number > above) && (below === null || number < below);
}

/** Puts a stranger in one of the lowest nests, or returns null if no nest suits it. */
function hideStranger(nests, minReach) {
  const taken = new Set(nests.map(({ number }) => number));
  const choices = [];
  nests.forEach(({ parent, left, right }, i) => {
    if (left !== null || right !== null) return;
    const { above, below, aboveReach, belowReach } = limitsAt(nests, i);
    // Agrees with the nest right above, and breaks the limit that comes from higher up
    const isLeft = nests[parent].left === i;
    if ((isLeft ? aboveReach : belowReach) < minReach) return;
    for (let step = 1; step <= 6; step++) {
      const number = isLeft ? above - step : below + step;
      if (number > 0 && !taken.has(number)) choices.push([i, number]);
    }
  });
  if (choices.length === 0) return null;
  const [stranger, number] = choices[randomInt(0, choices.length - 1)];
  return { stranger, nests: nests.map((nest, i) => (i === stranger ? { ...nest, number } : nest)) };
}

function growTree({ kind, count, tops, minDepth, minReach }) {
  for (;;) {
    const left = tops && [...tops];
    const nests = numberNests(left ? growRoots(count, () => left.shift()) : growRandomRoots(count));
    if (kind === "accuse") {
      const hidden = hideStranger(nests, minReach);
      if (hidden) return { ...hidden, birds: [] };
      continue;
    }
    const deep = nests.map((_, i) => i).filter((i) => nests[i].depth >= minDepth);
    if (deep.length >= BIRD_COUNT) return { nests, stranger: null, birds: shuffle(deep).slice(0, BIRD_COUNT) };
  }
}

const trunkOf = (nests) => nests.findIndex(({ parent }) => parent === null);

export function createNests(stage = 0) {
  const { kind, isDark = false } = STAGES[stage];
  const { nests, stranger, birds } = growTree(STAGES[stage]);
  const at = trunkOf(nests);
  return {
    stage,
    kind,                                   // "lead" | "accuse"
    isDark,                                 // only the nest the hero stands at can be seen
    nests,                                  // each { parent, depth, left, right, number }
    stranger,                               // the nest that is not a bird's
    birds,                                  // the nests that the lost birds belong to
    homeCount: 0,                           // birds 0 to homeCount - 1 are home
    at,
    seen: nests.map((_, i) => kind === "accuse" || i === at), // nests whose number is known
    phase: "walking",                       // "walking" | "done" | "lost"
    slip: null,                             // { reason, ... } after a mistake
  };
}

/** Goes down to one side: "left" or "right". Leading a bird, a wrong side shows only at its end. */
export function goDown(state, side) {
  const { nests, at, kind, phase, birds, homeCount, seen } = state;
  const next = nests[at][side];
  if (phase !== "walking") return state;
  if (kind === "accuse") return next === null ? state : { ...state, at: next };

  const bird = birds[homeCount];
  const moved = next === null ? state : { ...state, at: next, seen: seen.map((was, i) => was || i === next) };
  if (next === bird) {
    const isLast = homeCount + 1 === birds.length;
    return { ...moved, homeCount: homeCount + 1, at: isLast ? next : trunkOf(nests), phase: isLast ? "done" : "walking" };
  }
  const isDeadEnd = next === null || (nests[next].left === null && nests[next].right === null);
  return isDeadEnd ? { ...moved, phase: "lost", slip: findWrongTurn(nests, bird, next ?? at, next === null ? side : null) } : moved;
}

/** The first nest where the hero turned away from the bird's home. */
function findWrongTurn(nests, bird, end, lastSide) {
  const path = [];
  for (let i = end; i !== null; i = nests[i].parent) path.unshift(i);
  for (let k = 0; k < path.length; k++) {
    const place = path[k];
    const took = k + 1 < path.length ? (nests[place].left === path[k + 1] ? "left" : "right") : lastSide;
    const right = bird < place ? "left" : "right";
    if (took !== right) return { reason: "wrong-turn", bird: nests[bird].number, nest: nests[place].number, side: right };
  }
  return null;
}

/** Goes back up. Only while looking for the stranger. */
export function goUp(state) {
  const { nests, at, kind, phase } = state;
  if (phase !== "walking" || kind !== "accuse" || nests[at].parent === null) return state;
  return { ...state, at: nests[at].parent };
}

/** Says that the nest the hero stands at is not a bird's. */
export function accuse(state) {
  const { at, nests, stranger, kind, phase } = state;
  if (phase !== "walking" || kind !== "accuse") return state;
  if (at === stranger) return { ...state, phase: "done" };
  return { ...state, phase: "lost", slip: { reason: "innocent", nest: nests[at].number } };
}

export function explainMistake({ slip }) {
  if (slip.reason === "innocent") return `Number ${slip.nest} is a bird, and is now upset. Every nest above it has a say in what may live there, not only the nearest.`;
  const size = slip.side === "left" ? "smaller" : "larger";
  return `At nest ${slip.nest}, the way was ${slip.side}. Your bird is number ${slip.bird}, which is ${size}. Nothing further down could put that right.`;
}
