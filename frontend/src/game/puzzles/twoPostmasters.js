/**
 * Rules for the Two Postmasters (the Paper Isles, Quest 17).
 *
 * Red post and blue post each want one end of every bridge, so two islands joined by a
 * bridge can't fly the same flag. The hero gives the first island any flag, and every
 * neighbour the other one, always going on as far as one bridge leads. A string leads back.
 *
 * Only the first flag is a choice. So if a bridge has two ends of one colour, no other
 * choice would have helped, and that bridge is the proof. A lake can be in two pieces, and
 * then the second needs a first flag of its own.
 */
import { growLake, nameIsles, nextNeighbour } from "./isles.js";

const STAGES = [
  {
    cells: [[0, 1], [1, 0], [1, 2], [2, 1], [3, 0], [3, 2], [4, 1]],
    bridges: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]],
  },
  { pieces: [{ count: 9, extra: 3 }], canShare: () => false },
  { pieces: [{ count: 10, extra: 3 }], canShare: () => Math.random() < 0.5, isFoggy: true },
  { pieces: [{ count: 6, extra: 2 }, { count: 4, extra: 1 }], canShare: () => Math.random() < 0.5, isFoggy: true },
];
export const STAGE_COUNT = STAGES.length;

const other = (colour) => (colour === "red" ? "blue" : "red");

/** The first bridge with two ends of one colour, or null if the islands can be shared. Goes piece by piece. */
export function findBadBridge(isles) {
  const colours = isles.map(() => null);
  for (let start = 0; start < isles.length; start++) {
    if (colours[start]) continue;
    colours[start] = "red";
    const line = [start];
    for (const at of line) {
      for (const i of isles[at].neighbours) {
        if (colours[i] === colours[at]) return [at, i];
        if (colours[i]) continue;
        colours[i] = other(colours[at]);
        line.push(i);
      }
    }
  }
  return null;
}

/** Random islands that can be shared, or can't, as asked. */
function growIsles({ pieces, canShare }) {
  const isShared = canShare();
  for (;;) {
    // If there is trouble, it is in the last piece
    const isles = nameIsles(growLake(pieces.map((piece, i) => ({ ...piece, isEven: isShared || i < pieces.length - 1 }))));
    if ((findBadBridge(isles) === null) !== isShared) continue;
    const isInTriangle = isles[0].neighbours.some((i) => isles[i].neighbours.some((j) => isles[0].neighbours.includes(j)));
    if (!isInTriangle) return isles; // trouble at the first island would need no method
  }
}

export function createLake(stage = 0) {
  const plan = STAGES[stage];
  const isles = plan.cells ? nameIsles(plan) : growIsles(plan);
  return {
    stage,
    isFoggy: !!plan.isFoggy,     // only this island and its neighbours can be seen
    isles,
    bridges: isles.flatMap(({ neighbours }, i) => neighbours.filter((j) => i < j).map((j) => [i, j])),
    flags: isles.map(() => null),
    at: 0,
    string: [0],                 // the islands from the start of this piece to here
    picked: null,                // the neighbour the hero is looking at
    left: null,                  // the island the hero came back from: looking goes on from there
    badBridge: null,
    phase: "flagging",           // "flagging" | "done" | "lost"
    slip: null,
  };
}

const lose = (state, reason, isle) => ({ ...state, phase: "lost", slip: { reason, isle } });

/** Looks at the next neighbour on that side: -1 for left, 1 for right. */
export function look(state, step) {
  const { isles, at, picked, left, flags, phase } = state;
  if (phase !== "flagging" || flags[at] === null || isles[at].neighbours.length === 0) return state;
  return { ...state, picked: nextNeighbour(isles[at], picked ?? left, step) };
}

/** Raises a flag on the neighbour in view and goes there. The first island of a piece gets its flag where it is. */
export function raiseFlag(state, colour) {
  const { at, picked, flags, string, phase } = state;
  if (phase !== "flagging") return state;
  const isFirst = flags[at] === null;
  const isle = isFirst ? at : picked;
  if (isle === null) return state;
  if (flags[isle] !== null) return lose(state, "flagged-twice", isle);
  if (!isFirst && colour === flags[at]) return lose(state, "same-colour", isle);
  return {
    ...state,
    flags: flags.map((old, i) => (i === isle ? colour : old)),
    at: isle,
    string: isFirst ? string : [...string, isle],
    picked: null,
    left: null,
  };
}

/** Says that the bridge to the neighbour in view can't be right. */
export function accuse(state) {
  const { at, picked, flags, phase } = state;
  if (phase !== "flagging" || picked === null || flags[picked] === null) return state;
  if (flags[picked] !== flags[at]) return lose(state, "good-bridge", picked);
  return { ...state, phase: "done", badBridge: [at, picked] };
}

/** What was missed on this island, or null when it can be left. */
function findMissed(state) {
  const { isles, at, flags } = state;
  const { neighbours } = isles[at];
  const bare = neighbours.find((i) => flags[i] === null);
  if (bare !== undefined) return lose(state, "forgotten", bare);
  const same = neighbours.find((i) => flags[i] === flags[at]);
  return same === undefined ? null : lose(state, "overlooked", same);
}

/** Follows the string back by one island. */
export function goBack(state) {
  const { at, string, phase } = state;
  if (phase !== "flagging" || string.length < 2) return state;
  return findMissed(state) ?? { ...state, at: string.at(-2), string: string.slice(0, -1), picked: null, left: at };
}

const isWoundUp = ({ phase, string, flags, at }) => phase === "flagging" && string.length === 1 && flags[at] !== null;

/** Goes on to the first island on the list without a flag. Only possible when the string is wound up. */
export function startNext(state) {
  if (!isWoundUp(state)) return state;
  const missed = findMissed(state);
  if (missed) return missed;
  const next = state.flags.indexOf(null);
  return next < 0 ? state : { ...state, at: next, string: [next], picked: null, left: null };
}

/** Says that every bridge is right. Only possible when the string is wound up. */
export function declarePeace(state) {
  if (!isWoundUp(state)) return state;
  const missed = findMissed(state);
  if (missed) return missed;
  const bare = state.flags.indexOf(null);
  return bare < 0 ? { ...state, phase: "done" } : lose(state, "not-asked", bare);
}

export function explainMistake({ slip: { reason, isle }, isles, at, flags }) {
  const { name } = isles[isle];
  const here = isles[at].name;
  switch (reason) {
    case "same-colour":
      return `${name} is next to ${here}, and ${here} is ${flags[at]}. Now the ${other(flags[at])} post has no end of that bridge at all.`;
    case "flagged-twice":
      return `There was a flag on ${name} already. We do not change flags. If one of them looks wrong, then it is the bridge that is wrong.`;
    case "good-bridge":
      return `${here} is ${flags[at]}, and ${name} is ${flags[isle]}. That is the only bridge nobody has complained about.`;
    case "forgotten":
      return `Nobody gave ${name} a flag, and we were standing next to it. Follow the string back only when there is nobody new.`;
    case "overlooked":
      return `${here} and ${name} are both ${flags[at]}, and there is a bridge between them. We walked past it.`;
    default:
      return `Everybody is content, you said. Nobody has asked ${name}.`;
  }
}
