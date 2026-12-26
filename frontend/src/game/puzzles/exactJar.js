/**
 * Rules for the Exact Jar (the Long Water, Quest 26).
 *
 * A jar has to be filled to the brim with as few buckets as possible, and a bucket is always
 * poured out whole. The hero fills every smaller jar first. For each of them one question is
 * enough: which bucket was the last one? What was in the jar before it is a smaller jar, and
 * its number is known.
 */
import { neverTwice } from "./fresh.js";
import { pickOne } from "./isles.js";
import { beginTable, wayBack } from "./table.js";

const KEYS = ["a", "s", "d"];
const STAGES = [
  { jars: [8, 9, 10], canAlwaysBeFilled: true },
  { jars: [11, 12], canAlwaysBeFilled: true },
  { jars: [11, 12], isFoggy: true },
  { jars: [13], isFoggy: true },
];
const IMPOSSIBLE = { least: 3, most: 6 }; // jars that can't be filled, if there are any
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

/** The fewest buckets for every jar up to this one. */
function fewestBuckets(sizes, jar) {
  const counts = [0];
  for (let amount = 1; amount <= jar; amount++) {
    counts[amount] = Math.min(Infinity, ...sizes.filter((size) => size <= amount).map((size) => counts[amount - size] + 1));
  }
  return counts;
}

/** How many buckets the largest one first takes, or Infinity if it does not come out. */
export function largestFirst(sizes, jar) {
  let [left, count] = [jar, 0];
  for (const size of [...sizes].sort((a, b) => b - a)) {
    count += Math.floor(left / size);
    left %= size;
  }
  return left === 0 ? count : Infinity;
}

/** Every three buckets that make a good question for a jar: the largest first is not good enough. */
const BUCKETS = STAGES.map(({ jars, canAlwaysBeFilled }) => jars.flatMap((jar) => {
  const good = [];
  for (let a = 1; a < jar; a++) for (let b = a + 1; b < jar; b++) for (let c = b + 1; c < jar; c++) {
    const sizes = [a, b, c];
    const counts = fewestBuckets(sizes, jar);
    const impossible = counts.filter((count) => count === Infinity).length;
    const isRight = canAlwaysBeFilled ? impossible === 0 : impossible >= IMPOSSIBLE.least && impossible <= IMPOSSIBLE.most;
    if (isRight && counts[jar] < largestFirst(sizes, jar)) good.push({ jar, sizes });
  }
  return good;
}));

export const createJar = neverTwice((stage) => {
  const { jar, sizes } = pickOne(BUCKETS[stage]);
  const places = Array.from({ length: jar }, (_, i) => i + 1);
  return beginTable({ places, optionsOf }, { stage, isFoggy: !!STAGES[stage].isFoggy, jar, sizes, given: { 0: 0 } });
});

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
