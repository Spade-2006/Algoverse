/**
 * Rules for the First Round (the Paper Isles, Quest 16).
 *
 * One letter, one address, and nobody who knows the way: each Signpost knows only the
 * islands next to its own. So the hero asks ring by ring. Every island that is found
 * gets a stamp with its number of bridges from the office, and joins a line of islands
 * still to be asked. When the address has a stamp, the stamps lead back.
 *
 * In the Lantern Tree nothing could be found twice. Here the bridges run in circles,
 * so an island that already has a stamp must be left alone.
 *
 * Island 0 is the office. Neighbours are kept from left to right.
 */

import { growLake, nameIsles, nextNeighbour, pickOne, random } from "./isles.js";

const STAGES = [
  {
    cells: [[0, 1], [1, 0], [1, 2], [2, 1], [3, 0], [3, 2], [4, 1]],
    bridges: [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 5], [4, 6], [2, 5]],
    address: 6,
  },
  { count: 9, extra: 3 },
  { count: 10, extra: 3, isFoggy: true },
  { count: 8, extra: 2, cutOff: 3, isFoggy: true },
];
export const STAGE_COUNT = STAGES.length;

/** The number of bridges from the office to each island, or null if there is no way. */
export function countBridges(isles) {
  const counts = isles.map((_, i) => (i === 0 ? 0 : null));
  let ring = [0];
  for (let count = 1; ring.length > 0; count++) {
    ring = [...new Set(ring.flatMap((i) => isles[i].neighbours))].filter((i) => counts[i] === null);
    ring.forEach((i) => { counts[i] = count; });
  }
  return counts;
}

/** Random isles with a far address, or one that no bridge leads to. */
function growRandomIsles({ count, extra, cutOff = 0 }) {
  for (;;) {
    const { cells, bridges } = growLake([{ count, extra }, ...(cutOff ? [{ count: cutOff, extra: 0 }] : [])]);
    const counts = countBridges(nameIsles({ cells, bridges }));
    const furthest = Math.max(...counts);
    if (furthest < 3) continue; // too close to need a method
    const address = cutOff ? count + random(cutOff) : pickOne(counts.flatMap((n, i) => (n === furthest ? [i] : [])));
    return { cells, bridges, address };
  }
}

export function createRound(stage = 0) {
  const plan = STAGES[stage];
  const { cells, bridges, address } = plan.cells ? plan : growRandomIsles(plan);
  return {
    stage,
    isFoggy: !!plan.isFoggy,     // only this island and its neighbours can be seen
    isles: nameIsles({ cells, bridges }).map((isle, i) => (i === 0 ? { ...isle, name: "Office" } : isle)),
    bridges,
    address,                     // the island the letter is for
    stamps: cells.map((_, i) => (i === 0 ? 0 : null)),
    line: [],                    // islands with a stamp whose Signpost has not been asked
    at: 0,
    picked: null,                // the neighbour the hero is looking at
    stamped: null,               // the neighbour that was stamped last: looking goes on from there
    way: [],                     // from the address back to the office
    phase: "asking",             // "asking" | "returning" | "done" | "lost"
    slip: null,
  };
}

const lose = (state, reason, isle = null) => ({ ...state, phase: "lost", slip: { reason, isle } });

/** Looks at the next neighbour on that side: -1 for left, 1 for right. */
export function look(state, step) {
  const { isles, at, picked, stamped, phase } = state;
  if (phase !== "asking" && phase !== "returning") return state;
  return { ...state, picked: nextNeighbour(isles[at], picked ?? stamped, step) };
}

/** Stamps the neighbour in view with a number, and sends it to the back of the line. */
export function stamp(state, number) {
  const { at, picked, stamps, line, phase } = state;
  if (phase !== "asking" || picked === null) return state;
  if (stamps[picked] !== null) return lose(state, "stamped-twice", picked);
  if (number !== stamps[at] + 1) return lose(state, "wrong-number", picked);
  return {
    ...state,
    stamps: stamps.map((old, i) => (i === picked ? number : old)),
    line: [...line, picked],
    picked: null,
    stamped: picked,
  };
}

/** Goes on to ask the "first" or the "last" island in line. */
export function askNext(state, end) {
  const { isles, at, stamps, line, phase } = state;
  if (phase !== "asking" || line.length === 0) return state;
  const forgotten = isles[at].neighbours.find((i) => stamps[i] === null);
  if (forgotten !== undefined) return lose(state, "forgotten", forgotten);
  const next = end === "first" ? line[0] : line.at(-1);
  if (stamps[next] > stamps[line[0]]) return lose(state, "too-far", next);
  return { ...state, at: next, picked: null, stamped: null, line: line.filter((i) => i !== next) };
}

/** Starts at the address, to follow the stamps back. */
export function turnBack(state) {
  const { address, stamps, phase } = state;
  if (phase !== "asking" || stamps[address] === null) return state;
  return { ...state, phase: "returning", at: address, picked: null, stamped: null, way: [address] };
}

/** Steps back over a bridge, to the neighbour in view. */
export function stepBack(state) {
  const { at, picked, stamps, way, phase } = state;
  if (phase !== "returning" || picked === null) return state;
  if (stamps[picked] !== stamps[at] - 1) return lose(state, "long-way", picked);
  return { ...state, at: picked, picked: null, way: [...way, picked], phase: picked === 0 ? "done" : "returning" };
}

/** Says that no bridge leads to the address. Only possible when nobody is left in line. */
export function sayNoWay(state) {
  const { isles, at, address, stamps, line, phase } = state;
  if (phase !== "asking" || line.length > 0) return state;
  if (stamps[address] !== null) return lose(state, "there-is-a-way", address);
  const forgotten = isles[at].neighbours.find((i) => stamps[i] === null);
  if (forgotten !== undefined) return lose(state, "forgotten", forgotten);
  return { ...state, phase: "done" };
}

export function explainMistake({ slip: { reason, isle }, isles, at, stamps, line }) {
  const nameOf = (i) => (i === 0 ? "the office" : isles[i].name);
  const name = nameOf(isle);
  const here = nameOf(at);
  switch (reason) {
    case "stamped-twice":
      return `There was a stamp on ${name} already. Now it has two, and two postmen will come. An island with a stamp has been found already, and by a shorter way.`;
    case "wrong-number":
      return `This is ${here}, and its stamp says ${stamps[at]}. ${name} is one bridge further. That is all there is to count.`;
    case "forgotten":
      return `Nobody stamped ${name}, and we were standing next to it. Ask about every neighbour before you move on.`;
    case "too-far":
      return `${name} is ${stamps[isle]} bridges out, and ${isles[line[0]].name} is only ${stamps[line[0]]}. Whoever has waited longest is the nearest. Take them first.`;
    case "there-is-a-way":
      return `${name} has a stamp on it. Somebody must have been there.`;
    default:
      return `Every step back must be one bridge less. This is ${stamps[at]}, and ${name} is ${stamps[isle] ?? "not even stamped"}.`;
  }
}
