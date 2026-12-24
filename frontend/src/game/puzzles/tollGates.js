/**
 * Rules for the Toll Gates (the Salt Roads, Quest 21).
 *
 * Every road between two towns has a price, and a parcel must get to one of them as cheaply
 * as possible. The hero keeps a list of towns with the best price known for each. The goat
 * always goes on to the cheapest one, whose price is settled from then on, and the hero looks
 * along its roads: does the way through here make a neighbour cheaper?
 *
 * In the First Round every bridge counted the same, so whoever was found first was nearest.
 * Here a price on the list can still fall, until its town is the cheapest one there.
 *
 * Town 0 is the toll house. The towns are the `isles` of isles.js, with the same grid.
 */
import { growLake, nameIsles, nextNeighbour, pickOne, random } from "./isles.js";

const NAMES = ["Brine", "Dust", "Kiln", "Crow", "Flint", "Thorn", "Bone", "Oven", "Anvil", "Sack", "Cairn", "Husk", "Clay", "Ember"];
const HIGHEST = 9;

const STAGES = [
  { count: 6, extra: 3 },
  { count: 8, extra: 4 },
  { count: 9, extra: 5, isFoggy: true },
  { count: 11, extra: 6, isFoggy: true, hasFreeRoad: true },
];
export const STAGE_COUNT = STAGES.length;

export const priceOf = ({ roads }, a, b) => roads.find((road) => (road.a === a && road.b === b) || (road.a === b && road.b === a))?.price;

/** What a neighbour would cost, coming through the town the goat is in. */
export const offerFor = (state, town) => state.prices[state.at] + priceOf(state, state.at, town);

/** The town on the list with the lowest price. */
export const cheapestOf = ({ list, prices }) => list.reduce((best, town) => (prices[town] < prices[best] ? town : best), list[0]);

const isCheaper = (state, town) => state.prices[town] === null || offerFor(state, town) < state.prices[town];

function begin(plan, stage, { isles, roads, goal }) {
  return {
    stage,
    isFoggy: !!plan.isFoggy,     // a sandstorm: only this town and its neighbours can be seen
    isles, roads, goal,
    prices: isles.map((_, i) => (i === 0 ? 0 : null)), // the best price known for each town
    cameFrom: isles.map(() => null),                   // the town before it on that way
    settled: isles.map((_, i) => i === 0),             // where the goat has been
    list: [],                    // towns with a price that is not settled, in the order they were found
    at: 0,
    picked: null,                // the town the hero is looking at
    way: [],                     // from the goal back to the toll house
    phase: "looking",            // "looking" along the roads | "choosing" from the list | "done" | "lost"
    slip: null,
  };
}

// ─── Maps on which only the method works ───────────────────────────────────
/** The lowest price among the ways with the fewest gates. */
function priceWithFewestGates({ isles, roads, goal }) {
  let ring = new Map([[0, 0]]);
  const seen = new Set([0]);
  while (!ring.has(goal)) {
    const next = new Map();
    for (const [town, price] of ring) {
      for (const other of isles[town].neighbours) {
        if (!seen.has(other)) next.set(other, Math.min(next.get(other) ?? Infinity, price + priceOf({ roads }, town, other)));
      }
    }
    ring = next;
    for (const town of ring.keys()) seen.add(town);
  }
  return ring.get(goal);
}

/** What it costs to go through the cheapest gate every time. Infinity if that ends nowhere. */
function priceOfCheapestNextGate({ isles, roads, goal }) {
  const seen = new Set([0]);
  let [town, total] = [0, 0];
  while (town !== goal) {
    const open = isles[town].neighbours.filter((other) => !seen.has(other));
    if (open.length === 0) return Infinity;
    const next = open.reduce((best, other) => (priceOf({ roads }, town, other) < priceOf({ roads }, town, best) ? other : best));
    total += priceOf({ roads }, town, next);
    seen.add(next);
    town = next;
  }
  return total;
}

/**
 * Plays a map without a mistake. Returns null if two prices are ever equal where the hero has
 * to choose, so that every map has exactly one right move at each step.
 */
function playWithoutMistake(start) {
  let state = start;
  let [lowered, dearer, goalPrices] = [0, 0, 0]; // prices that fell, offers that were no use, and prices of the goal
  while (state.phase !== "done") {
    for (const town of state.isles[state.at].neighbours) {
      if (state.settled[town]) continue;
      const known = state.prices[town];
      const offer = offerFor(state, town);
      if (offer === known) return null;
      if (known !== null) offer < known ? lowered++ : dearer++;
      if (known !== null && offer > known) continue;
      if (town === state.goal) goalPrices++;
      state = write({ ...state, picked: town });
    }
    state = closeTown(state);
    const best = cheapestOf(state);
    if (state.list.some((town) => town !== best && state.prices[town] === state.prices[best])) return null;
    state = goTo({ ...state, picked: best });
  }
  return { price: state.prices[state.goal], gates: state.way.length - 1, lowered, dearer, goalPrices };
}

/** A map on which the fewest gates, the cheapest next gate and the first price of the goal are all too dear. */
function isTricky(map, round) {
  return round !== null && round.gates >= 3 && round.lowered >= 2 && round.dearer >= 1 && round.goalPrices >= 2
    && priceWithFewestGates(map) > round.price && priceOfCheapestNextGate(map) > round.price;
}

export function createRoads(stage = 0) {
  const plan = STAGES[stage];
  for (;;) {
    const { cells, bridges } = growLake([plan]);
    const roads = bridges.map(([a, b]) => ({ a, b, price: 1 + random(HIGHEST) }));
    if (plan.hasFreeRoad) pickOne(roads.filter(({ a, b }) => a !== 0 && b !== 0)).price = 0;
    const isles = nameIsles({ cells, bridges }, NAMES).map((town, i) => (i === 0 ? { ...town, name: "Gate" } : town));
    const goal = 1 + random(isles.length - 1);
    const state = begin(plan, stage, { isles, roads, goal });
    if (isTricky(state, playWithoutMistake(state))) return state;
  }
}

// ─── Moves ─────────────────────────────────────────────────────────────────
const lose = (state, reason, town) => ({ ...state, phase: "lost", slip: { reason, town } });

/** Looks at the next road, or at the next town on the list: -1 for left, 1 for right. */
export function look(state, step) {
  const { isles, at, picked, list, phase } = state;
  if (phase === "looking") return { ...state, picked: nextNeighbour(isles[at], picked, step) };
  if (phase === "choosing") return { ...state, picked: nextNeighbour({ neighbours: list }, picked, step) };
  return state;
}

/** Writes down that the town in view is cheaper through here. */
export function write(state) {
  const { at, picked, prices, cameFrom, list, phase } = state;
  if (phase !== "looking" || picked === null) return state;
  if (cameFrom[picked] === at) return state; // that is what the list says already
  if (!isCheaper(state, picked)) return lose(state, "not-cheaper", picked);
  const price = offerFor(state, picked);
  return {
    ...state,
    prices: prices.map((old, i) => (i === picked ? price : old)),
    cameFrom: cameFrom.map((old, i) => (i === picked ? at : old)),
    list: list.includes(picked) ? list : [...list, picked],
  };
}

/** Says that nothing more can be written down here, and turns to the list. */
export function closeTown(state) {
  const { isles, at, phase } = state;
  if (phase !== "looking") return state;
  const forgotten = isles[at].neighbours.find((town) => isCheaper(state, town));
  if (forgotten !== undefined) return lose(state, "forgotten", forgotten);
  return { ...state, phase: "choosing", picked: null };
}

/** Sends the goat to the town in view. If that is where the parcel goes, its price is the lowest there is. */
export function goTo(state) {
  const { picked, prices, cameFrom, settled, list, goal, phase } = state;
  if (phase !== "choosing" || picked === null) return state;
  if (prices[picked] > prices[cheapestOf(state)]) return lose(state, "too-early", picked);
  const way = [];
  if (picked === goal) for (let town = goal; town !== null; town = cameFrom[town]) way.push(town);
  return {
    ...state,
    at: picked,
    picked: null,
    settled: settled.map((old, i) => old || i === picked),
    list: list.filter((town) => town !== picked),
    way,
    phase: picked === goal ? "done" : "looking",
  };
}

export function explainMistake(state) {
  const { slip: { reason, town }, isles, prices, settled, goal } = state;
  const { name } = isles[town];
  const price = prices[town];
  if (reason === "forgotten") {
    return `Nobody wrote down the road to ${name}. From here it is ${offerFor(state, town)}, and the list says ${price ?? "nothing at all"}.`;
  }
  if (reason === "not-cheaper") {
    const offer = offerFor(state, town);
    return settled[town]
      ? `The goat has been to ${name}. Its price was settled at ${price}, and from here it would be ${offer}. Whatever comes later is never cheaper.`
      : `${name} is on the list for ${price} already, and from here it would be ${offer}. One does not cross that out for something dearer.`;
  }
  const best = cheapestOf(state);
  const lead = town === goal ? `That is where the parcel goes, and ${price} is what it costs so far.` : `${name} costs ${price} so far.`;
  return `${lead} But ${isles[best].name} is only ${prices[best]}, and nobody has looked behind it. Only the cheapest price on the list can't fall any more.`;
}
