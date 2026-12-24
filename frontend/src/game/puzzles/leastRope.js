/**
 * Rules for the Least Rope (the Paper Isles, Quest 20).
 *
 * Every island must be joined to the rest, and there is one roll of rope. It is exactly long
 * enough for the shortest way to do it, so one wrong rope is one too many.
 *
 * The method: take the shortest rope that is left. If its two ends are on different rafts, tie
 * it. If they have the same captain, it would only go round in a circle, so leave it. Any
 * other order is allowed too, as long as every rope that gets tied is really needed.
 */
import { growLake, nameIsles, pickOne, shuffle } from "./isles.js";
import { tieCaptains, wayUp } from "./looseIsles.js";

// `extra`: how many ropes could be left out. `traps`: at least so many of them look cheap.
const STAGES = [
  { count: 6, extra: 3, traps: 1 },
  { count: 8, extra: 4, traps: 2 },
  // From here on it is foggy, and only the two ends of one rope can be seen
  { count: 9, extra: 5, traps: 2, isFoggy: true },
  // The island with the cup. Only one rope reaches it, and it is the longest of all.
  { count: 12, extra: 5, traps: 2, isFoggy: true, hasCup: true },
];
export const STAGE_COUNT = STAGES.length;

/** Whether some of the ropes are enough to get from a to b. */
function canReach(ropes, a, b) {
  const seen = new Set([a]);
  for (const isle of seen) {
    for (const rope of ropes) {
      if (rope.a === isle) seen.add(rope.b);
      if (rope.b === isle) seen.add(rope.a);
    }
  }
  return seen.has(b);
}

const shorterThan = (ropes, limit) => ropes.filter(({ length }) => length < limit);

/** A rope is needed if nothing shorter leads from one of its ends to the other. */
export const isNeeded = (ropes, { a, b, length }) => !canReach(shorterThan(ropes, length), a, b);

/** If the two ends can be joined by shorter ropes: the length of the longest one that takes. */
function longestOnTheWayRound(ropes, { a, b, length }) {
  const shorter = shorterThan(ropes, length).map((rope) => rope.length).sort((x, y) => x - y);
  return shorter.find((most) => canReach(shorterThan(ropes, most + 1), a, b));
}

const sum = (ropes) => ropes.reduce((total, { length }) => total + length, 0);

/** Different lengths, in no order. The golden rope is much longer than the rest. */
function measure(bridges, golden) {
  const lengths = shuffle(Array.from({ length: bridges.length + 6 }, (_, i) => i + 2));
  const longest = bridges.length + 12;
  return bridges.map(([a, b], i) => ({ a, b, length: i === golden ? longest : lengths[i], isGolden: i === golden }));
}

/** Islands, and all the ropes that could be tied, so that the cheapest ropes are not simply the right ones. */
function layRopes({ count, extra, traps, hasCup }) {
  for (;;) {
    const { cells, bridges } = growLake([{ count, extra }]);
    const ends = bridges.map(([a, b]) => ({ a, b }));
    // Without its only rope, an island can't be reached. Without a rope on a circle, everybody still can.
    const isOnCircle = (i) => canReach(ends.filter((_, other) => other !== i), ends[i].a, ends[i].b);
    const reachesOne = (i) => bridges[i].some((isle) => bridges.filter((bridge) => bridge.includes(isle)).length === 1);
    const candidates = bridges.map((_, i) => i).filter(hasCup ? reachesOne : isOnCircle);
    if (candidates.length === 0) continue;

    const golden = pickOne(candidates);
    const ropes = shuffle(measure(bridges, golden));
    const plain = ropes.filter(({ isGolden }) => !isGolden);
    const longestNeeded = Math.max(...plain.filter((rope) => isNeeded(ropes, rope)).map(({ length }) => length));
    if (plain.filter((rope) => !isNeeded(ropes, rope) && rope.length < longestNeeded).length < traps) continue;
    const cup = hasCup ? bridges[golden].find((isle) => bridges.filter((bridge) => bridge.includes(isle)).length === 1) : null;
    return { cells, bridges, ropes, cup };
  }
}

export function createLake(stage = 0) {
  const { isFoggy = false } = STAGES[stage];
  const { cells, bridges, ropes, cup } = layRopes(STAGES[stage]);
  const isles = nameIsles({ cells, bridges });
  if (cup !== null) isles[cup].name = "Cup";
  return {
    stage,
    isFoggy,
    isles,
    cup,                              // the island with the cup, or null
    ropes,                            // every rope that could be tied: { a, b, length, isGolden }
    fates: ropes.map(() => null),     // null | "tied" | "left"
    current: 0,                       // the rope the hero looks at
    hasAsked: false,                  // whether the captains of its two ends are known
    above: isles.map(() => null),     // the rafts, as in the Loose Isles
    sizes: isles.map(() => 1),
    roll: sum(ropes.filter((rope) => isNeeded(ropes, rope))),
    phase: "choosing",                // "choosing" | "done" | "lost"
    slip: null,
  };
}

export const tiedCount = ({ fates }) => fates.filter((fate) => fate === "tied").length;

/** The captains of the two ends of a rope. */
export const captainsOf = ({ above, ropes, current }, rope = ropes[current]) => [rope.a, rope.b].map((isle) => wayUp(above, isle).at(-1));

/** The next rope that nobody has decided about, to the right (1) or to the left (-1). */
function nextRope({ fates, current }, step) {
  for (let i = 1; i <= fates.length; i++) {
    const next = (current + step * i + fates.length * i) % fates.length;
    if (fates[next] === null) return next;
  }
  return current;
}

export function look(state, step) {
  if (state.phase !== "choosing") return state;
  const current = nextRope(state, step);
  return current === state.current ? state : { ...state, current, hasAsked: false };
}

export function askCaptains(state) {
  return state.phase !== "choosing" || state.hasAsked ? state : { ...state, hasAsked: true };
}

const lose = (state, slip) => ({ ...state, phase: "lost", slip });

/** Writes down what becomes of this rope, and goes on to the next one. */
function decide(state, fate, change = {}) {
  const after = { ...state, ...change, fates: state.fates.map((old, i) => (i === state.current ? fate : old)), hasAsked: false };
  if (tiedCount(after) === after.isles.length - 1) return { ...after, phase: "done" };
  return { ...after, current: nextRope(after, 1) };
}

export function tie(state) {
  const { ropes, current, sizes, roll, phase } = state;
  if (phase !== "choosing") return state;
  const rope = ropes[current];
  const [first, second] = captainsOf(state);
  if (first === second) return lose(state, { reason: "circle" });
  if (!isNeeded(ropes, rope)) return lose(state, { reason: "too-long", enough: longestOnTheWayRound(ropes, rope) });
  const [under, over] = sizes[first] <= sizes[second] ? [first, second] : [second, first];
  return decide(state, "tied", { ...tieCaptains(state, under, over), roll: roll - rope.length });
}

/** Says that both ends are on one raft already, and puts the rope away. */
export function leave(state) {
  if (state.phase !== "choosing") return state;
  const [first, second] = captainsOf(state);
  return first === second ? decide(state, "left") : lose(state, { reason: "two-rafts", first, second });
}

/** The same lake with every rope tied that is needed. */
export function joinAll(state) {
  const { ropes } = state;
  return ropes.reduce((next, rope, current) => (isNeeded(ropes, rope) ? tie({ ...next, current }) : next), state);
}

export function explainMistake({ slip: { reason, enough, first, second }, isles, ropes, current }) {
  const { a, b, length } = ropes[current];
  const [from, to] = [isles[a].name, isles[b].name];
  switch (reason) {
    case "circle":
      return `${from} and ${to} are on one raft already. You have spent ${length} on a circle, and somebody else will have no rope at all.`;
    case "too-long":
      return `${from} and ${to} can be joined by shorter ropes, and none of those is longer than ${enough}. This one is ${length}. At the last island, the roll will be ${length - enough} too short.`;
    default:
      return `${from} belongs to ${isles[first].name}, and ${to} belongs to ${isles[second].name}. Two captains, two rafts. That rope is of some use.`;
  }
}
