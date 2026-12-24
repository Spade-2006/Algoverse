/**
 * Rules for the Loose Isles (the Paper Isles, Quest 19).
 *
 * The islands drift. Islands that are tied together are one raft, and every raft has one
 * captain: the only one there who is tied to nobody else. Each errand is about two islands.
 * The hero asks upwards from both of them, rope by rope, until there is no rope left to
 * follow. The same captain means the same raft.
 *
 * A new rope joins two rafts, captain to captain, the smaller raft under the larger. So no way
 * up gets long. In the last lake the hero also ties everybody they asked straight to the
 * captain, and nobody has to be asked twice.
 */
import { NAMES, pickOne, shuffle } from "./isles.js";

// "join": a rope for two rafts. "loop": a rope whose ends are on one raft. "letter": only a question.
// `tied` is how many ropes are there at the start.
const STAGES = [
  { count: 6, tied: 0, errands: () => ["join", "join", "join", "loop", "join", "join"] },
  { count: 8, tied: 2, errands: () => shuffle(["join", "join", "join", "join", "join", "loop", "loop"]) },
  // From here on it is foggy, and only those who have been asked can be seen
  { count: 9, tied: 5, errands: () => shuffle(["join", "join", "loop", "letter", "letter", "letter"]), isFoggy: true },
  { count: 12, tied: 9, errands: () => shuffle(["join", "join", "loop", "letter", "letter", "letter", "letter"]), isFoggy: true, canWind: true },
];
export const STAGE_COUNT = STAGES.length;

/** Everybody from an island up to its captain. */
export function wayUp(above, isle) {
  const way = [isle];
  while (above[way.at(-1)] !== null) way.push(above[way.at(-1)]);
  return way;
}

const ropesUp = (above, isle) => wayUp(above, isle).length - 1;
const allIsles = ({ above }) => above.map((_, i) => i);

/** The islands of every raft, captain by captain. */
function listRafts({ above }) {
  const rafts = above.map(() => []);
  above.forEach((_, i) => rafts[wayUp(above, i).at(-1)].push(i));
  return rafts.filter((raft) => raft.length > 0);
}

/** One captain goes under another. */
export function tieCaptains({ above, sizes }, under, over) {
  return {
    above: above.map((old, i) => (i === under ? over : old)),
    sizes: sizes.map((old, i) => (i === over ? old + sizes[under] : old)),
  };
}

/** Ties the smallest rafts together first, which makes the longest ways up that the rule allows. */
function tieSome(forest, times) {
  let next = forest;
  for (let i = 0; i < times; i++) {
    const bySize = shuffle(listRafts(next)).sort((x, y) => x.length - y.length);
    const [a, b] = bySize.map(([isle]) => wayUp(next.above, isle).at(-1));
    next = tieCaptains(next, a, b);
  }
  return next;
}

/** Two islands for an errand. The first one has the longest way up on its raft. */
function pickPair(state, kind) {
  const rafts = shuffle(listRafts(state));
  const isOneRaft = rafts.length < 2 || kind === "loop" || (kind === "letter" && Math.random() < 0.5);
  const farthest = (raft) => {
    const most = Math.max(...raft.map((i) => ropesUp(state.above, i)));
    return pickOne(raft.filter((i) => ropesUp(state.above, i) === most));
  };
  const raft = isOneRaft ? rafts.find(({ length }) => length > 1) : rafts[0];
  const first = farthest(raft);
  return [first, pickOne((isOneRaft ? raft : rafts[1]).filter((i) => i !== first))];
}

function startErrand(state, number) {
  if (number === state.errands.length) return { ...state, trails: [], phase: "done", longest: Math.max(...allIsles(state).map((i) => ropesUp(state.above, i))) };
  const pair = pickPair(state, state.errands[number]);
  return { ...state, errand: number, pair, trails: pair.map((isle) => [isle]) };
}

export function createIsles(stage = 0) {
  const { count, tied, errands, isFoggy = false, canWind = false } = STAGES[stage];
  const names = shuffle(NAMES).slice(0, count);
  const forest = tieSome({ above: names.map(() => null), sizes: names.map(() => 1) }, tied);
  return startErrand({
    stage,
    isFoggy,
    canWind,             // whether everybody who was asked can be tied straight to the captain
    isles: names.map((name) => ({ name })),
    ...forest,           // above: whom each island is tied to, or null. sizes: right for captains only
    errands: errands(),
    errand: 0,
    pair: [],            // the two islands of this errand
    trails: [],          // everybody who was asked, from each of the two
    longest: null,       // at the end: the most ropes that anybody has up to their captain
    phase: "asking",     // "asking" | "done" | "lost"
    slip: null,
  }, 0);
}

export const isLetter = ({ errands, errand }) => errands[errand] === "letter";

const lose = (state, reason, isle, other = null) => ({ ...state, phase: "lost", slip: { reason, isle, other } });
const tops = ({ trails }) => trails.map((trail) => trail.at(-1));
const isCaptain = ({ above }, isle) => above[isle] === null;

/** Asks the first (0) or the second (1) of the two whom they are tied to, and goes there. */
export function ask(state, side) {
  const { above, trails, phase } = state;
  if (phase !== "asking") return state;
  const next = above[trails[side].at(-1)];
  return next === null ? state : { ...state, trails: trails.map((trail, i) => (i === side ? [...trail, next] : trail)) };
}

/** Those who were asked on the way to a captain, and still have somebody in between. */
const hanging = (state) => state.trails.flatMap((trail) => (isCaptain(state, trail.at(-1)) ? trail.slice(0, -2) : []));

/** Ties everybody who was asked straight to their captain. */
export function windUp(state) {
  const { above, trails, phase, canWind } = state;
  if (phase !== "asking" || !canWind || hanging(state).length === 0) return state;
  const after = [...above];
  for (const trail of trails) if (isCaptain(state, trail.at(-1))) for (const isle of trail.slice(0, -1)) after[isle] = trail.at(-1);
  // Whoever is now right below the captain has nobody left in between
  return { ...state, above: after, trails: trails.map((trail) => (isCaptain(state, trail.at(-1)) && trail.length > 2 ? [trail[0], trail.at(-1)] : trail)) };
}

/** Ends an errand, unless somebody was left hanging. */
function finishErrand(state, forest = {}) {
  const [left] = state.canWind ? hanging(state) : [];
  if (left !== undefined) return lose(state, "left-hanging", left, wayUp(state.above, left).at(-1));
  return startErrand({ ...state, ...forest }, state.errand + 1);
}

/** Ties one of the two (0 or 1) under the other. */
export function tieUnder(state, side) {
  const { sizes, phase, above } = state;
  if (phase !== "asking" || isLetter(state)) return state;
  const [under, over] = side === 0 ? tops(state) : tops(state).reverse();
  if (under === over) return lose(state, "one-raft", under);
  const notCaptain = [under, over].find((isle) => !isCaptain(state, isle));
  if (notCaptain !== undefined) return lose(state, "not-captain", notCaptain, above[notCaptain]);
  if (sizes[under] > sizes[over]) return lose(state, "larger-under", under, over);
  return finishErrand(state, tieCaptains(state, under, over));
}

/** Says that both are on the same raft. */
export function sayOneRaft(state) {
  if (state.phase !== "asking") return state;
  const [a, b] = tops(state);
  if (a === b) return finishErrand(state);
  const notCaptain = [a, b].find((isle) => !isCaptain(state, isle));
  return notCaptain === undefined ? lose(state, "two-captains", a, b) : lose(state, "not-asked", notCaptain, state.above[notCaptain]);
}

/** Says that a letter can't be carried there on foot. */
export function sayTwoRafts(state) {
  if (state.phase !== "asking" || !isLetter(state)) return state;
  const [a, b] = tops(state);
  if (a === b) return lose(state, "one-raft", a);
  const notCaptain = [a, b].find((isle) => !isCaptain(state, isle));
  return notCaptain === undefined ? finishErrand(state) : lose(state, "not-asked", notCaptain, state.above[notCaptain]);
}

/**
 * Where to draw everybody: each captain in the top row, and whoever is tied to someone right
 * below them. Gives { places: [{ column, row }], columns }.
 */
export function arrange({ above }) {
  const places = above.map(() => null);
  let columns = 0;
  const place = (isle, row) => {
    const below = above.flatMap((over, i) => (over === isle ? [i] : []));
    const spots = below.map((i) => place(i, row + 1));
    const column = below.length > 0 ? (spots[0] + spots.at(-1)) / 2 : columns++;
    places[isle] = { column, row };
    return column;
  };
  above.forEach((over, i) => over === null && place(i, 0));
  return { places, columns };
}

const count = (n) => (n === 1 ? "one island" : `${n} islands`);

export function explainMistake({ slip: { reason, isle, other }, isles, sizes, above, pair }) {
  const { name } = isles[isle];
  const otherName = isles[other]?.name;
  switch (reason) {
    case "not-captain":
      return `${name} is not a captain. They are tied to ${otherName}. Tie captain to captain, or you pull one island out of a raft.`;
    case "larger-under":
      return `${name} has ${count(sizes[isle])}, and ${otherName} has ${count(sizes[other])}. Now ${sizes[isle]} of them have one more to ask, and it could have been ${sizes[other]}.`;
    case "one-raft":
      return `${isles[pair[0]].name} and ${isles[pair[1]].name} both lead up to ${name}. That is one raft already, however far apart they look.`;
    case "two-captains":
      return `${name} and ${otherName} are both captains. Two captains, two rafts. They would never share one.`;
    case "left-hanging":
      return `You asked ${name} on the way up, and left them tied to ${isles[above[isle]].name}. Whoever asks them next must climb all the way to ${otherName} again.`;
    default:
      return `${name} is tied to ${otherName}, so there is somebody above them. You can't be sure until there is no rope left to follow.`;
  }
}
