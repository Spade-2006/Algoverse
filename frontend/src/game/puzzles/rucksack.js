/**
 * Rules for the Rucksack (the Long Water, Quest 27).
 *
 * The mule carries things up to a limit. The first pack is made by hand. After that the hero
 * fills in a table with a row for each thing and a column for each limit: the best pack that uses
 * only the things so far. For each place there are two ways: leave the new thing, and the pack
 * stays as it is in the row above, or take it, and add its worth to the best pack for what room is left.
 */
import { neverTwice } from "./fresh.js";
import { random, shuffle } from "./isles.js";
import { beginTable, solveTable, wayBack } from "./table.js";

const NAMES = ["Kettle", "Blanket", "Tea", "Duck", "Biscuits", "Lamp", "Soap", "Cheese", "Socks", "Umbrella"];
// `traps` is how many of the SHORTCUTS must fail. With few things not all of them can
const STAGES = [
  { things: 5, limit: 10, heaviest: 7, traps: 3, isByHand: true },
  { things: 3, limit: 5, heaviest: 4, traps: 1 },
  { things: 4, limit: 6, heaviest: 5, traps: 2 },
  { things: 4, limit: 7, heaviest: 5, traps: 2, isFoggy: true },
];
export const STAGE_COUNT = STAGES.length;

export const nameOf = (row, room) => `${row},${room}`;
export const placeOf = (name) => name.split(",").map(Number);

function optionsOf({ things, values }, place) {
  const [row, room] = placeOf(place);
  const { weight, worth } = things[row - 1];
  const above = nameOf(row - 1, room);
  const smaller = nameOf(row - 1, room - weight);
  return [
    { key: "leave", from: above, value: values[above] },
    ...(weight <= room ? [{ key: "take", from: smaller, value: values[smaller] + worth }] : []),
  ];
}

const sum = (things, part) => things.reduce((total, thing) => total + thing[part], 0);

/** The best pack, found by trying all of them. */
export function bestWorth(things, limit) {
  let best = 0;
  for (let chosen = 0; chosen < 2 ** things.length; chosen++) {
    const pack = things.filter((_, i) => (chosen >> i) & 1);
    if (sum(pack, "weight") <= limit) best = Math.max(best, sum(pack, "worth"));
  }
  return best;
}

/** What somebody gets who packs in some order whatever still fits. */
function worthInOrder(things, limit, order) {
  let [room, worth] = [limit, 0];
  for (const thing of [...things].sort(order)) {
    if (thing.weight > room) continue;
    room -= thing.weight;
    worth += thing.worth;
  }
  return worth;
}
export const SHORTCUTS = [
  (a, b) => b.worth - a.worth,
  (a, b) => a.weight - b.weight,
  (a, b) => b.worth / b.weight - a.worth / a.weight,
];

export const createPack = neverTwice((stage) => {
  const { things: count, limit, heaviest, traps, isFoggy = false, isByHand = false } = STAGES[stage];
  for (;;) {
    const names = shuffle(NAMES);
    const things = Array.from({ length: count }, (_, i) => ({ name: names[i], weight: 1 + random(heaviest), worth: 1 + random(9) }));
    const best = bestWorth(things, limit);
    if (SHORTCUTS.slice(0, traps).some((order) => worthInOrder(things, limit, order) === best)) continue;
    if (isByHand) return { stage, isFoggy, isByHand, things, limit, best, chosen: things.map(() => false), phase: "packing", slip: null };

    const given = Object.fromEntries([
      ...Array.from({ length: limit + 1 }, (_, room) => [nameOf(0, room), 0]),
      ...things.map((_, i) => [nameOf(i + 1, 0), 0]),
    ]);
    const places = things.flatMap((_, i) => Array.from({ length: limit }, (__, room) => nameOf(i + 1, room + 1)));
    const start = beginTable({ places, optionsOf, isMost: true }, { stage, isFoggy, isByHand, things, limit, best, given });
    if (solveTable(start).values[nameOf(count, limit)] === best) return start;
  }
});

export const packed = ({ things, chosen }) => things.filter((_, i) => chosen[i]);
export const weightOf = (state) => sum(packed(state), "weight");
export const worthOf = (state) => sum(packed(state), "worth");

/** Puts a thing in, or takes it out again. The mule does not let anybody put in too much. */
export function toggle(state, i) {
  const { phase, things, chosen, limit } = state;
  if (phase !== "packing" || !things[i]) return state;
  if (!chosen[i] && weightOf(state) + things[i].weight > limit) return state;
  return { ...state, chosen: chosen.with(i, !chosen[i]) };
}

/** Says that there is no better pack. */
export function closePack(state) {
  if (state.phase !== "packing") return state;
  if (worthOf(state) === state.best) return { ...state, phase: "done" };
  return { ...state, phase: "lost", slip: { reason: "could-be-better", worth: worthOf(state) } };
}

/** Which things are in the best pack, read from a full table. */
export function bestPackOf(state) {
  const { things, limit, origins, isByHand } = state;
  if (isByHand) return packed(state);
  const way = wayBack(state, nameOf(things.length, limit));
  return things.filter((_, i) => way.some((place) => placeOf(place)[0] === i + 1 && origins[place]?.key === "take"));
}

export function explainMistake({ slip, things, values, best }) {
  if (slip.reason === "could-be-better") {
    return `That pack is worth ${slip.worth}. There is one that is worth ${best}. The dearest thing need not be in it, and it need not be full.`;
  }
  const [row, room] = placeOf(slip.place);
  const { name, weight, worth } = things[row - 1];
  const without = values[nameOf(row - 1, room)];
  const rest = values[nameOf(row - 1, room - weight)];
  return `With a limit of ${room}: without the ${name} the pack is worth ${without}. With it, there is room for ${room - weight} more, so it is ${rest} and ${worth}, which makes ${rest + worth}. ${rest + worth > without ? "Take it." : "Leave it."}`;
}
