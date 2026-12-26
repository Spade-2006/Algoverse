/**
 * Rules for the Generous Road (the Salt Roads, Quest 22).
 *
 * Every road goes one way, and some of them pay the traveller. So a town that looked settled
 * can still get cheaper, and the goat's list from the Toll Gates gives wrong prices. Instead
 * the hero goes through all the roads in the order of their tickets, and asks of each: is the
 * town at its end cheaper this way? If anything fell in a round, there is another round.
 *
 * The cheapest way to a town has at most one road less than there are towns, so that many
 * rounds are always enough. If a price falls after that, there is a circle that pays more than
 * it takes, and no price is ever the last one.
 *
 * Town 0 is the gate. The towns are the `isles` of isles.js, with the same grid.
 */
import { growLake, nameIsles, random, shuffle } from "./isles.js";

const NAMES = ["Plum", "Honey", "Loaf", "Cake", "Jam", "Quilt", "Pie", "Bun", "Cream", "Fudge", "Toast"];
const HIGHEST = 9;
const LARGEST_GIFT = 6;
export const CIRCLE_PAYS = 2; // what is left over after one time round. The dialogue relies on it

const STAGES = [
  { count: 5, extra: 2, rounds: 3 },
  { count: 6, extra: 2, rounds: 3 },
  { count: 6, extra: 2, rounds: 4, isFoggy: true },
  { count: 5, extra: 2, rounds: 5, isFoggy: true, hasCircle: true },
];
export const STAGE_COUNT = STAGES.length;

/** What the town at the end of the road would cost this way, or null if nobody has got to its beginning yet. */
export function offerOf({ roads, turn, prices }) {
  const { from, price } = roads[turn];
  return prices[from] === null ? null : prices[from] + price;
}

/** Whether the road whose turn it is makes the town at its end cheaper. */
export function isCheaper(state) {
  const offer = offerOf(state);
  const known = state.prices[state.roads[state.turn].to];
  return offer !== null && (known === null || offer < known);
}

/** The towns of a circle that leads into itself, in the order one walks it, or null. Such a circle always pays. */
export function circleIn(cameFrom) {
  for (let start = 0; start < cameFrom.length; start++) {
    const walked = [];
    let town = start;
    while (town !== null && !walked.includes(town)) {
      walked.push(town);
      town = cameFrom[town];
    }
    if (town !== null) return walked.slice(walked.indexOf(town)).reverse();
  }
  return null;
}

/** The hero stands at the beginning of the road and looks at its end. */
const turnTo = (state, turn) => (turn < state.roads.length
  ? { ...state, turn, phase: "asking", at: state.roads[turn].from, picked: state.roads[turn].to }
  : { ...state, turn, phase: "between", picked: null });

function begin(plan, stage, { isles, roads }) {
  return turnTo({
    stage,
    isFoggy: !!plan.isFoggy,     // a sandstorm: only one road and its two towns can be seen
    isles, roads,
    prices: isles.map((_, i) => (i === 0 ? 0 : null)), // the board: the lowest price known for each town
    cameFrom: isles.map(() => null),                   // the town before it on that way
    round: 1,
    fell: [],                    // the roads that made something cheaper in this round
    circle: null,                // the towns of the circle that pays, once the hero has said so
    way: [],                     // roads to show in gold at the end
    slip: null,
  }, 0);
}

// ─── Moves ─────────────────────────────────────────────────────────────────
const lose = (state, reason) => ({ ...state, phase: "lost", slip: { reason } });

/** Writes down that the town at the end of the road is cheaper this way. */
export function write(state) {
  const { phase, roads, turn, prices, cameFrom, fell } = state;
  if (phase !== "asking") return state;
  if (!isCheaper(state)) return lose(state, "not-cheaper");
  const { from, to } = roads[turn];
  return turnTo({
    ...state,
    prices: prices.map((old, i) => (i === to ? offerOf(state) : old)),
    cameFrom: cameFrom.map((old, i) => (i === to ? from : old)),
    fell: [...fell, turn],
  }, turn + 1);
}

/** Leaves the price as it is. */
export function leave(state) {
  if (state.phase !== "asking") return state;
  return isCheaper(state) ? lose(state, "missed") : turnTo(state, state.turn + 1);
}

const isCircleProven = ({ round, isles, fell }) => fell.length > 0 && round >= isles.length;

/** After a round: something fell, so all the roads are asked once more. */
export function goRound(state) {
  if (state.phase !== "between") return state;
  if (state.fell.length === 0) return lose(state, "quiet");
  if (isCircleProven(state)) return lose(state, "for-ever");
  return turnTo({ ...state, round: state.round + 1, fell: [] }, 0);
}

/** After a round: nothing fell, so every price is right. */
export function finish(state) {
  const { phase, fell, cameFrom } = state;
  if (phase !== "between") return state;
  if (fell.length > 0) return lose(state, isCircleProven(state) ? "for-ever" : "not-finished");
  return { ...state, phase: "done", way: cameFrom.flatMap((from, to) => (from === null ? [] : [[from, to]])) };
}

/** After a round: there is a circle that pays for ever. It counts as soon as the prices prove it. */
export function callCircle(state) {
  const { phase, cameFrom } = state;
  if (phase !== "between") return state;
  const circle = circleIn(cameFrom);
  if (!circle) return lose(state, "no-circle");
  return { ...state, phase: "done", circle, way: circle.map((town, i) => [town, circle[(i + 1) % circle.length]]) };
}

// ─── Maps on which only the method works ───────────────────────────────────
const walkFrom = (roads, seen) => {
  for (const town of seen) for (const { from, to } of roads) if (from === town) seen.add(to);
  return seen;
};

/** The prices from the goat's list: each town is settled once, and never looked at again. */
export function pricesOfTheGoat({ isles, roads }) {
  const prices = isles.map((_, i) => (i === 0 ? 0 : Infinity));
  const open = new Set(prices.keys());
  while (open.size > 0) {
    const town = [...open].reduce((best, other) => (prices[other] < prices[best] ? other : best));
    open.delete(town);
    for (const { from, to, price } of roads) if (from === town && open.has(to)) prices[to] = Math.min(prices[to], prices[from] + price);
  }
  return prices;
}

/** Whether one can walk in a circle here at all. */
const hasLoop = ({ roads }) => roads.some(({ from, to }) => walkFrom(roads, new Set([to])).has(from));

/** What each circle pays that pays anything at all. A circle is counted once, from its lowest town. */
export function circlesThatPay({ roads }) {
  const paid = [];
  const walk = (first, at, seen, gained) => {
    for (const { from, to, price } of roads) {
      if (from !== at) continue;
      if (to === first && gained - price > 0) paid.push(gained - price);
      if (to > first && !seen.includes(to)) walk(first, to, [...seen, to], gained - price);
    }
  };
  roads.forEach(({ from }, i) => {
    if (roads.findIndex((road) => road.from === from) === i) walk(from, from, [from], 0);
  });
  return paid;
}

/** Plays a map without a mistake, and gives up once it is longer than it should be. */
function playWithoutMistake(start, longest) {
  let state = start;
  let provenIn = null; // the first round after which the circle can be called
  while (state.phase !== "done") {
    if (state.phase === "asking") {
      state = isCheaper(state) ? write(state) : leave(state);
      continue;
    }
    if (circleIn(state.cameFrom)) provenIn ??= state.round;
    if (state.fell.length === 0) state = finish(state);
    else if (isCircleProven(state)) state = callCircle(state);
    else if (state.round >= longest) return null;
    else state = goRound(state);
  }
  return { ...state, provenIn };
}

function isTricky(plan, start) {
  const end = playWithoutMistake(start, plan.rounds);
  if (!end || end.round !== plan.rounds || !!end.circle !== !!plan.hasCircle) return false;
  if (plan.hasCircle) {
    const paid = end.way.reduce((sum, [a, b]) => sum - start.roads.find(({ from, to }) => from === a && to === b).price, 0);
    // There may be other circles, but none that pays something else: the hero could find that one first
    return paid === CIRCLE_PAYS && circlesThatPay(start).every((pays) => pays === CIRCLE_PAYS) && !end.circle.includes(0) && end.provenIn >= 3;
  }
  // The goat is wrong here, and in the storm there is a circle that does not pay
  return pricesOfTheGoat(start).some((price, i) => price !== end.prices[i]) && (!plan.isFoggy || hasLoop(start));
}

export function createRoads(stage = 0) {
  const plan = STAGES[stage];
  for (;;) {
    const lake = growLake([plan]);
    const isles = nameIsles(lake, NAMES).map((town, i) => (i === 0 ? { ...town, name: "Gate" } : town));
    for (let tries = 0; tries < 30; tries++) {
      const ways = lake.bridges.map(([a, b]) => (a !== 0 && (b === 0 || random(2)) ? { from: b, to: a } : { from: a, to: b }));
      if (walkFrom(ways, new Set([0])).size < isles.length) continue;
      const gifts = shuffle(ways.keys()).slice(0, 2);
      const roads = shuffle(ways.map((way, i) => ({ ...way, price: gifts.includes(i) ? -1 - random(LARGEST_GIFT) : 1 + random(HIGHEST) })));
      const state = begin(plan, stage, { isles, roads });
      if (isTricky(plan, state)) return state;
    }
  }
}

// ─── What went wrong ───────────────────────────────────────────────────────
const sum = (from, price) => (price < 0 ? `${from} - ${-price}` : `${from} + ${price}`);
/** What the way over this road costs, as a sum: "5 - 3". */
export const sumOf = ({ roads, turn, prices }) => sum(prices[roads[turn].from], roads[turn].price);

export function explainMistake(state) {
  const { slip: { reason }, isles, roads, turn, prices, round, fell } = state;
  const nameOf = (town) => isles[town].name;
  const most = isles.length - 1;
  if (reason === "not-cheaper") {
    const { from, to } = roads[turn];
    if (prices[from] === null) return `Nobody has got to ${nameOf(from)} yet. One can't leave from a place that nobody has reached.`;
    const offer = offerOf(state);
    if (offer === prices[to]) return `From ${nameOf(from)} it is ${sumOf(state)}, and ${nameOf(to)} stands at ${prices[to]} already. The same is not cheaper.`;
    return `From ${nameOf(from)} it is ${sumOf(state)}, which is ${offer}. ${nameOf(to)} stands at ${prices[to]}. That was the better price.`;
  }
  if (reason === "missed") {
    const { from, to } = roads[turn];
    const known = prices[to] === null ? "had no price at all" : `stood at ${prices[to]}`;
    return `From ${nameOf(from)} it is ${sumOf(state)}, which is ${offerOf(state)}. ${nameOf(to)} ${known}, so it should have been written down.`;
  }
  if (reason === "quiet") return "Nothing fell in that whole round. The next one would be exactly the same, and so would the one after it.";
  if (reason === "not-finished") {
    const { to } = roads[fell.at(-1)];
    return `${nameOf(to)} got cheaper in that round. That may make another town cheaper, and nobody has asked yet.`;
  }
  if (reason === "for-ever") {
    return `There are ${isles.length} towns, so no cheapest way has more than ${most} roads. That was round ${round}, and something still fell. It will never stop.`;
  }
  return fell.length === 0
    ? "Nothing fell in that whole round. A circle that pays is never quiet."
    : `Nobody can say that yet. With ${isles.length} towns, prices may honestly fall for ${most} rounds. That was round ${round}.`;
}
