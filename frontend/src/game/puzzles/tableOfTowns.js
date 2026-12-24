/**
 * Rules for the Table of Towns (the Salt Roads, Quest 23).
 *
 * The wall has a row and a column for every town, and says what it costs from each one to each
 * other one. The towns are opened in turn. While a town is open, the hero looks for every pair
 * that gets cheaper through it: the price to the open town plus the price from there. When there
 * is none left, the next town is opened, and no town is ever opened twice.
 *
 * On the last wall one town has no name. Somebody has already written down the lowest price from
 * every town to it, and no way leads out of it again.
 */
import { random, shuffle } from "./isles.js";

const NAMES = ["Penny", "Ledger", "Ink", "Quill", "Carry", "Minus", "Sum", "Stamp", "Half", "Dozen", "Blot"];
export const NO_NAME = "____";
const HIGHEST = 9;
const LARGEST_GIFT = 3;

// `news`: how many prices have to be written down at least, `better`: how many of them replace an old one
const STAGES = [
  { count: 4, roads: 6, gifts: 0, news: 5, better: 1 },
  { count: 5, roads: 9, gifts: 1, news: 8, better: 2 },
  { count: 5, roads: 9, gifts: 1, news: 8, better: 2, isFoggy: true },
  { count: 5, roads: 6, gifts: 1, news: 5, better: 1, isFoggy: true, hasNoName: true },
];
export const STAGE_COUNT = STAGES.length;

/** The two prices of the way through the open town, or null if one of them is missing. */
export function partsOf({ table, at }, row, column) {
  const [there, onward] = [table[row][at], table[at][column]];
  return there === null || onward === null ? null : [there, onward];
}

/** Whether it is cheaper from one town to another through the open one. */
export function isCheaper(state, row = state.row, column = state.column) {
  const parts = partsOf(state, row, column);
  const known = state.table[row][column];
  return parts !== null && (known === null || parts[0] + parts[1] < known);
}

const pairsOf = ({ table }) => table.flatMap((line, row) => line.map((_, column) => [row, column]));

/** Everything that is still cheaper through the open town. */
export const cheaperPairs = (state) => pairsOf(state).filter(([row, column]) => isCheaper(state, row, column));

function begin(plan, stage, table, names) {
  return {
    stage,
    isFoggy: !!plan.isFoggy, // by candle: only the row and the column of the open town, and one price
    hasNoName: !!plan.hasNoName,
    isles: names.map((name) => ({ name })),
    table,                   // table[from][to], or null as long as nobody knows a way
    at: 0,                   // the open town
    row: 0, column: 1,       // the price the hero looks at
    written: [],             // the pairs that got cheaper through the open town
    phase: "looking",        // or "done" or "lost"
    slip: null,
  };
}

// ─── Moves ─────────────────────────────────────────────────────────────────
const lose = (state, reason, row = state.row, column = state.column) => ({ ...state, row, column, phase: "lost", slip: { reason } });

/** Looks at another price. At the edge of the wall it goes on at the other side. */
export function look(state, down, right) {
  if (state.phase !== "looking") return state;
  const count = state.isles.length;
  return { ...state, row: (state.row + down + count) % count, column: (state.column + right + count) % count };
}

/** Writes down the price through the open town. */
export function write(state) {
  const { phase, row, column, table, written } = state;
  if (phase !== "looking") return state;
  if (written.some(([a, b]) => a === row && b === column)) return state; // it is there already
  if (!isCheaper(state)) return lose(state, "not-cheaper");
  const [there, onward] = partsOf(state, row, column);
  return {
    ...state,
    table: table.map((line, i) => (i === row ? line.map((old, j) => (j === column ? there + onward : old)) : line)),
    written: [...written, [row, column]],
  };
}

/** Closes the open town, and opens the next one. */
export function openNext(state) {
  if (state.phase !== "looking") return state;
  const [forgotten] = cheaperPairs(state);
  if (forgotten) return lose(state, "forgotten", ...forgotten);
  if (state.at === state.isles.length - 1) return { ...state, phase: "done" };
  return { ...state, at: state.at + 1, written: [] };
}

// ─── Walls on which only the method works ──────────────────────────────────
/** Plays a wall without a mistake, and counts what there was to do. */
export function playThrough(start) {
  let state = start;
  const counts = { news: 0, better: 0, traps: 0 };
  while (state.phase !== "done") {
    for (const [row, column] of pairsOf(state)) {
      if (row === column || row === state.at || column === state.at || !partsOf(state, row, column)) continue;
      if (!isCheaper(state, row, column)) {
        counts.traps++;
        continue;
      }
      counts.news++;
      if (state.table[row][column] !== null) counts.better++;
      state = write({ ...state, row, column });
    }
    if (state.table[state.at][state.at] < 0) return null; // a circle that pays for ever
    state = openNext(state);
    if (state.phase === "lost") return null;
  }
  return { table: state.table, ...counts };
}

/** The same wall when everything has been written down, for somebody who comes back later. */
export const finished = (start) => ({ ...start, table: playThrough(start).table, at: start.isles.length - 1, written: [], phase: "done" });

function drawTable({ count, roads, gifts, hasNoName }) {
  const named = hasNoName ? count - 1 : count;
  const table = Array.from({ length: count }, (_, i) => Array.from({ length: count }, (_, j) => (i === j ? 0 : null)));
  const pairs = shuffle(pairsOf({ table }).filter(([a, b]) => a !== b && a < named && b < named)).slice(0, roads);
  pairs.forEach(([a, b], i) => { table[a][b] = i < gifts ? -1 - random(LARGEST_GIFT) : 1 + random(HIGHEST); });
  if (!hasNoName) return table;

  // Two roads lead to the town without a name. From everywhere else, somebody has worked it out.
  for (const town of shuffle(Array.from({ length: named }, (_, i) => i)).slice(0, 2)) table[town][named] = 1 + random(HIGHEST);
  const end = playThrough(begin({}, 0, table, table.map(String)));
  if (end) table.forEach((line, i) => { line[named] = end.table[i][named]; });
  return table;
}

export function createTable(stage = 0) {
  const plan = STAGES[stage];
  for (;;) {
    const names = shuffle(NAMES).slice(0, plan.count);
    if (plan.hasNoName) names[plan.count - 1] = NO_NAME;
    const state = begin(plan, stage, drawTable(plan), names);
    const end = playThrough(state);
    if (!end || end.news < plan.news || end.better < plan.better || end.traps < 3) continue;
    // In the end there is a way from everywhere to everywhere, except out of the town without a name
    if (end.table.every((line, i) => (names[i] === NO_NAME ? line.every((price, j) => i === j || price === null) : !line.includes(null)))) return state;
  }
}

// ─── What went wrong ───────────────────────────────────────────────────────
export const sumOf = ([there, onward]) => (onward < 0 ? `${there} - ${-onward}` : `${there} + ${onward}`);

export function explainMistake(state) {
  const { slip: { reason }, isles, at, row, column, table } = state;
  const nameOf = (town) => (isles[town].name === NO_NAME ? "the town without a name" : isles[town].name);
  const [from, to, open] = [row, column, at].map(nameOf);
  const parts = partsOf(state, row, column);
  const known = table[row][column];
  if (reason === "forgotten") {
    const before = known === null ? "The wall says nothing there" : `The wall says ${known}`;
    return `From ${from} to ${to} it is ${sumOf(parts)} through ${open}, which is ${parts[0] + parts[1]}. ${before}. That was left behind, and ${open} is never opened again.`;
  }
  if (row === column) return `From ${from} to ${to} is no way at all. It costs nothing, and it can't get cheaper than that.`;
  if (row === at) return `That way begins in ${open}. Going through ${open} first changes nothing.`;
  if (column === at) return `That way ends in ${open}. Going through ${open} on the way there changes nothing.`;
  if (table[row][at] === null) return `Nobody knows a way from ${from} to ${open} yet, so there is no way through it.`;
  if (table[at][column] === null) return `Nobody knows a way from ${open} to ${to} yet, so there is no way through it.`;
  const offer = parts[0] + parts[1];
  if (offer === known) return `Through ${open} it is ${sumOf(parts)}, and the wall says ${known} already. The same is not cheaper.`;
  return `Through ${open} it is ${sumOf(parts)}, which is ${offer}. The wall says ${known}. That was the better price.`;
}
