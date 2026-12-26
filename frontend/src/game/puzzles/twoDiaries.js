/**
 * Rules for the Two Diaries (the Long Water, Quest 28).
 *
 * Two people walked the same road and kept a diary each, and both forgot some days. Days that are
 * the same are tied together with threads, and no two threads may cross.
 *
 * Twice the hero ties the threads by hand. Then comes a table: a row for each day of one diary, a
 * column for each day of the other, and in every place the most threads for the days so far. If the
 * two days are the same, they can be tied, and one thread is added to what was there before both.
 * If not, one of them is not needed.
 */
import { neverTwice } from "./fresh.js";
import { random } from "./isles.js";
import { beginTable, solveTable, wayBack } from "./table.js";

/** What can happen on a day. The number is also its picture. */
export const DAYS = ["Rain", "Sun", "Duck", "Tea", "Snow"];
const STAGES = [
  { a: 6, b: 6, most: 4 },
  { a: 8, b: 7, most: 5 },
  { a: 3, b: 4, isTable: true },
  { a: 4, b: 5, isTable: true, isFoggy: true },
];
export const STAGE_COUNT = STAGES.length;

export const nameOf = (row, column) => `${row},${column}`;
export const placeOf = (name) => name.split(",").map(Number);

function optionsOf({ a, b, values }, place) {
  const [row, column] = placeOf(place);
  const [above, left, before] = [nameOf(row - 1, column), nameOf(row, column - 1), nameOf(row - 1, column - 1)];
  return [
    { key: "above", from: above, value: values[above] },
    { key: "left", from: left, value: values[left] },
    ...(a[row - 1] === b[column - 1] ? [{ key: "both", from: before, value: values[before] + 1 }] : []),
  ];
}

/** The most threads, found by leaving out days in every way. */
export function mostThreads(a, b) {
  if (a.length === 0 || b.length === 0) return 0;
  const [shorterA, shorterB] = [a.slice(1), b.slice(1)];
  if (a[0] === b[0]) return 1 + mostThreads(shorterA, shorterB);
  return Math.max(mostThreads(shorterA, b), mostThreads(a, shorterB));
}

/** How many threads somebody gets who ties each day to the first one that fits. */
export function threadsInHaste(a, b) {
  let [next, count] = [0, 0];
  for (const day of a) {
    const place = b.indexOf(day, next);
    if (place < 0) continue;
    next = place + 1;
    count++;
  }
  return count;
}

export const createDiaries = neverTwice((stage) => {
  const { a: lengthA, b: lengthB, most: wanted, isTable = false, isFoggy = false } = STAGES[stage];
  for (;;) {
    const [a, b] = [lengthA, lengthB].map((length) => Array.from({ length }, () => random(DAYS.length)));
    const most = mostThreads(a, b);
    if (threadsInHaste(a, b) >= most || threadsInHaste(b, a) >= most) continue;
    if (!isTable) {
      if (most === wanted) return { stage, isFoggy, isTable, a, b, most, threads: [], picked: null, eye: { side: "a", i: 0 }, trouble: null, phase: "tying", slip: null };
      continue;
    }
    const given = Object.fromEntries([...Array.from({ length: lengthB + 1 }, (_, j) => [nameOf(0, j), 0]), ...a.map((_, i) => [nameOf(i + 1, 0), 0])]);
    const places = a.flatMap((_, i) => b.map((__, j) => nameOf(i + 1, j + 1)));
    const start = beginTable({ places, optionsOf, isMost: true }, { stage, isFoggy, isTable, a, b, most, given });
    if (solveTable(start).values[nameOf(lengthA, lengthB)] === most) return start;
  }
});

/** Looks at the next day of the same diary, or at the other diary. This is for the keyboard. */
export function look(state, step) {
  if (state.phase !== "tying") return state;
  const { side, i } = state.eye;
  const { length } = state[side];
  return { ...state, eye: { side, i: (i + step + length) % length } };
}
export function lookAcross(state) {
  if (state.phase !== "tying") return state;
  const side = state.eye.side === "a" ? "b" : "a";
  return { ...state, eye: { side, i: Math.min(state.eye.i, state[side].length - 1) } };
}

/** Whether a new thread would cross one that is there. */
const isCrossing = ({ threads }, i, j) => threads.some(([a, b]) => (a - i) * (b - j) < 0);

/**
 * Touches a day: `side` is "a" for the upper diary and "b" for the lower one. The first touch takes
 * a day in the hand, the second ties it. Touching a day that is tied already takes its thread away.
 */
export function touch(state, side, i) {
  const { phase, threads, picked, a, b } = state;
  if (phase !== "tying") return state;
  const at = side === "a" ? 0 : 1;
  if (threads.some((thread) => thread[at] === i)) return { ...state, threads: threads.filter((thread) => thread[at] !== i), picked: null, trouble: null };
  if (!picked || picked.side === side) return { ...state, picked: { side, i }, trouble: null };
  const [first, second] = side === "b" ? [picked.i, i] : [i, picked.i];
  if (a[first] !== b[second]) return { ...state, picked: null, trouble: "different" };
  if (isCrossing(state, first, second)) return { ...state, picked: null, trouble: "crossing" };
  return { ...state, threads: [...threads, [first, second]], picked: null, trouble: null };
}

/** Says that no more threads are possible. */
export function finish(state) {
  if (state.phase !== "tying") return state;
  if (state.threads.length === state.most) return { ...state, phase: "done", picked: null };
  return { ...state, phase: "lost", slip: { reason: "more-threads", count: state.threads.length } };
}

/** The days that belong together, as pairs. */
export function pairsOf(state) {
  if (!state.isTable) return state.threads;
  return wayBack(state, nameOf(state.a.length, state.b.length))
    .filter((place) => state.origins[place]?.key === "both")
    .map((place) => placeOf(place).map((n) => n - 1));
}

export function explainMistake({ slip, a, b, values, most }) {
  if (slip.reason === "more-threads") {
    return `You have tied ${slip.count}, and ${most} are possible. A thread that is tied too far along leaves no room for the others. Take one away and look again.`;
  }
  const [row, column] = placeOf(slip.place);
  const [day, other] = [DAYS[a[row - 1]], DAYS[b[column - 1]]];
  if (slip.best.key === "both") return `Both days say ${day}. Tie them together: that is one thread more than the ${values[slip.best.from]} from before both of them.`;
  return `${day} is not ${other}, so one of the two days is not needed. Without the one there are ${values[slip.best.from]} threads, without the other ${values[slip.chosen.from]}. Keep the ${slip.best.value}.`;
}
