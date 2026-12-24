/**
 * Rules for the Last Round (the Salt Roads, Quest 24).
 *
 * The hero takes the post along every road once, and along none of them twice. Whoever walks
 * through a town uses up two of its roads, so a town with an odd number of them can only be the
 * first or the last. With no odd town the round ends where it began, with two it leads from one
 * to the other, and with more there is no such round.
 *
 * From the right town, the walk itself can't go wrong. When the hero is stuck and there are still
 * roads left, they go back along their string to the last town with one, and take it as a detour.
 * Every town they leave backwards is written down, and that list, read from its end, is the round.
 *
 * The towns are the `isles` of isles.js, with the same grid.
 */
import { growLake, nameIsles, nextNeighbour, pickOne } from "./isles.js";

const NAMES = ["Stamp", "Glue", "Parcel", "String", "Ink", "Wax", "Satchel", "Boots", "Bell", "Twine", "Ledger", "Quill"];
export const NO_NAME = "?";

const STAGES = [
  { count: 7, roads: 9, odd: 0 },
  { count: 7, roads: 10, odd: 2 },
  { count: 5, roads: 7, odd: 4 }, // the town that has argued about its seven bridges for years
  { count: 9, roads: 13, odd: 2, isFoggy: true, hasLastDoor: true },
];
export const STAGE_COUNT = STAGES.length;

const isOn = ([a, b], town) => a === town || b === town;

/** How many roads a town has. */
export const roadsAt = ({ roads }, town) => roads.filter((road) => isOn(road, town)).length;

export const oddTowns = (state) => state.isles.map((_, i) => i).filter((town) => roadsAt(state, town) % 2 === 1);

/** The towns that can be reached from here by a road that has not been walked, from left to right. */
export const waysOn = ({ isles, roads, walked }, town) =>
  isles[town].neighbours.filter((other) => roads.some((road, i) => !walked[i] && isOn(road, town) && isOn(road, other)));

export const roadsLeft = ({ walked }) => walked.filter((isWalked) => !isWalked).length;

function begin(plan, stage, { isles, roads }) {
  const state = {
    stage,
    isFoggy: !!plan.isFoggy, // a sandstorm: only one town and its roads can be seen
    isles, roads,
    walked: roads.map(() => false),
    string: [],              // the towns behind the hero, up to the one they are in
    round: [],               // the towns they left backwards: the end of the round, from its last town
    at: 0,
    picked: plan.isFoggy ? 0 : null, // the town the hero is looking at
    lastDoor: null,          // the town where this round has to end
    phase: "choosing",       // "choosing" the first town | "walking" | "done" | "lost"
    isImpossible: false,     // the hero said so, and was right
    slip: null,
  };
  return { ...state, lastDoor: plan.hasLastDoor ? oddTowns(state)[1] : null };
}

/** How often somebody who takes any open road gets stuck before they have walked them all. */
function shareOfStuckWalks(state, tries = 40) {
  let stuck = 0;
  for (let run = 0; run < tries; run++) {
    let walk = start({ ...state, picked: pickOne(firstTowns(state)) });
    for (;;) {
      const ways = waysOn(walk, walk.at);
      if (ways.length === 0) break;
      walk = goOn({ ...walk, picked: pickOne(ways) });
    }
    if (walk.phase !== "done") stuck++;
  }
  return stuck / tries;
}

export function createRounds(stage = 0) {
  const plan = STAGES[stage];
  for (;;) {
    const { cells, bridges } = growLake([{ count: plan.count, extra: plan.roads - plan.count + 1 }]);
    if (bridges.length !== plan.roads) continue;
    const isles = nameIsles({ cells, bridges }, NAMES);
    let state = begin(plan, stage, { isles, roads: bridges });
    if (oddTowns(state).length !== plan.odd) continue;
    if (plan.hasLastDoor) state = { ...state, isles: isles.map((town, i) => (i === state.lastDoor ? { ...town, name: NO_NAME } : town)) };
    if (plan.odd > 2 || shareOfStuckWalks(state) >= 0.4) return state;
  }
}

/** The towns where a round can begin. */
export function firstTowns(state) {
  const odd = oddTowns(state);
  if (odd.length === 0) return state.isles.map((_, i) => i);
  return odd.length === 2 ? odd.filter((town) => town !== state.lastDoor) : [];
}

// ─── Moves ─────────────────────────────────────────────────────────────────
const lose = (state, reason, town = null) => ({ ...state, phase: "lost", slip: { reason, town } });

/** Looks at the next town, or down the next road: -1 for left, 1 for right. */
export function look(state, step) {
  const { phase, isles, at, picked } = state;
  if (phase === "choosing") return { ...state, picked: ((picked ?? (step > 0 ? -1 : 0)) + step + isles.length) % isles.length };
  if (phase !== "walking") return state;
  const ways = waysOn(state, at);
  return ways.length === 0 ? state : { ...state, picked: nextNeighbour({ neighbours: ways }, picked, step) };
}

/** Begins the round in the town in view. */
export function start(state) {
  const { phase, picked, lastDoor } = state;
  if (phase !== "choosing" || picked === null) return state;
  if (!firstTowns(state).includes(picked)) {
    if (oddTowns(state).length > 2) return lose(state, "nobody-can", picked);
    return lose(state, picked === lastDoor ? "last-door-first" : "even-start", picked);
  }
  return { ...state, phase: "walking", at: picked, string: [picked], picked: null };
}

/** Says that nobody can walk every road here once. */
export function giveUp(state) {
  if (state.phase !== "choosing") return state;
  if (oddTowns(state).length <= 2) return lose(state, "somebody-can");
  return { ...state, phase: "done", isImpossible: true };
}

/** Walks to the town in view. That road is used up. */
export function goOn(state) {
  const { phase, at, picked, roads, walked, string } = state;
  if (phase !== "walking" || picked === null) return state;
  const road = roads.findIndex((other, i) => !walked[i] && isOn(other, at) && isOn(other, picked));
  if (road < 0) return state;
  const next = { ...state, walked: walked.with(road, true), at: picked, picked: null, string: [...string, picked] };
  if (roadsLeft(next) > 0) return next;
  // Nothing is left, so the rest of the string is the beginning of the round
  return { ...next, phase: "done", round: [...next.round, ...next.string.toReversed()] };
}

/** Goes back along the string, and writes down the town that is left. */
export function goBack(state) {
  const { phase, at, string, round } = state;
  if (phase !== "walking") return state;
  if (waysOn(state, at).length > 0) return lose(state, "road-left", at);
  const shorter = string.slice(0, -1);
  return { ...state, round: [...round, at], string: shorter, at: shorter.at(-1), picked: null };
}

/** The whole round, in the order in which it is walked. */
export const wholeRound = ({ round }) => round.toReversed();

export function explainMistake(state) {
  const { slip: { reason, town }, isles } = state;
  const name = town === null ? null : isles[town].name;
  const odd = oddTowns(state).map((i) => (isles[i].name === NO_NAME ? "the one without a name" : isles[i].name));

  switch (reason) {
    case "nobody-can":
      return `Count the roads at each town. ${odd.length} of them have an odd number: ${odd.join(", ")}. Each of those has to be the first town or the last. That is a great many firsts and lasts.`;
    case "even-start":
      return `${name} has ${roadsAt(state, town)} roads. Out, in, out, in: you would end up back there, with the door shut behind you. Two towns have an odd number. It begins at one of them, and ends at the other.`;
    case "last-door-first":
      return "That one has an odd number of roads, so it can be the first or the last. It is the last door. That is what people call it.";
    case "somebody-can":
      return odd.length === 0
        ? "Every town here has an even number of roads. For each way in, there is a way out. It can be walked from anywhere."
        : `Only two towns have an odd number of roads: ${odd.join(" and ")}. One for the beginning, one for the end. That is exactly enough.`;
    default:
      return `From ${name === NO_NAME ? "here" : name}, a road still leads to ${isles[waysOn(state, town)[0]].name === NO_NAME ? "the last door" : isles[waysOn(state, town)[0]].name}, and you have not walked it. Go back only when there is none left.`;
  }
}
