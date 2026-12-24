/**
 * Rules for the Exact Jar (the Long Water, Quest 26).
 *
 * A jar has to be filled to the brim with as few buckets as possible, and a bucket is always
 * poured out whole. The hero fills every smaller jar first. For each of them one question is
 * enough: which bucket was the last one? What was in the jar before it is a smaller jar, and
 * its number is known.
 */
import { pickOne } from "./isles.js";
import { beginTable, solveTable, wayBack } from "./table.js";

const KEYS = ["a", "s", "d"];
const STAGES = [
  { jar: 8, sizes: [[1, 4, 5], [1, 3, 4], [1, 4, 6]] },
  { jar: 10, sizes: [[1, 5, 8], [1, 5, 7], [1, 4, 6]] },
  { jar: 11, sizes: [[2, 5, 9], [3, 4, 9], [2, 5, 6]], isFoggy: true },
  { jar: 13, sizes: [[3, 5, 11], [3, 5, 12], [4, 5, 9], [3, 5, 9]], isFoggy: true },
];
export const STAGE_COUNT = STAGES.length;

/** Written on a jar that can't be filled. More than any jar takes, and less than a mistake. */
const NEVER = 1000;
export const canBeFilled = ({ values }, amount) => values[amount] < NEVER;

/** Any bucket that fits may be named, also one that comes after a jar nobody can fill. */
const optionsOf = (state, amount) => [
  ...state.sizes.flatMap((size, i) => (size <= amount
    ? [{ key: KEYS[i], from: amount - size, value: canBeFilled(state, amount - size) ? state.values[amount - size] + 1 : Infinity, size }]
    : [])),
  { key: "none", from: null, value: NEVER },
];

/** How many buckets the largest one first takes, or Infinity if it does not come out. */
export function largestFirst(sizes, jar) {
  let [left, count] = [jar, 0];
  for (const size of [...sizes].sort((a, b) => b - a)) {
    count += Math.floor(left / size);
    left %= size;
  }
  return left === 0 ? count : Infinity;
}

export function createJar(stage = 0) {
  const { jar, sizes, isFoggy = false } = STAGES[stage];
  const places = Array.from({ length: jar }, (_, i) => i + 1);
  for (;;) {
    const start = beginTable({ places, optionsOf }, { stage, isFoggy, jar, sizes: pickOne(sizes), given: { 0: 0 } });
    if (largestFirst(start.sizes, jar) > solveTable(start).values[jar]) return start;
  }
}

/** The buckets that fill the jar, as sizes. */
export function bucketsUsed(state) {
  const way = wayBack(state, state.jar);
  return way.slice(1).map((amount, i) => way[i] - amount);
}

/** Which key pours which bucket. */
export const keyOf = (i) => KEYS[i];

export function explainMistake({ slip: { chosen, best, place }, values }) {
  const buckets = (count) => `${count} bucket${count === 1 ? "" : "s"}`;
  if (chosen.value === Infinity) {
    return `Before the bucket of ${chosen.size} there would be ${chosen.from} in the jar, and nobody can fill ${chosen.from}. ${best.size ? `Try the bucket of ${best.size}.` : "It is the same with every other bucket, so this jar can't be filled."}`;
  }
  if (chosen.key === "none") {
    return `It can be done. There is a way to have ${best.from} in the jar, and then the bucket of ${best.size} makes ${place}.`;
  }
  return `Before the bucket of ${chosen.size} there were ${chosen.from} in the jar, and that takes ${buckets(values[chosen.from])}. Before the bucket of ${best.size} there were ${best.from}, and that takes ${buckets(values[best.from])}. The fewer the better.`;
}
