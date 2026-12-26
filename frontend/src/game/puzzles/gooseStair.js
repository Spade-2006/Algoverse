/**
 * Rules for the Goose Stair (the Long Water, Quest 25).
 *
 * There are geese asleep on every step. The hero climbs one step or two at a time, and wants to
 * wake as few as possible. On each step stands a sign with the fewest geese that wake on the way
 * there. It comes from one of the two steps below, so nobody has to try whole ways up.
 *
 * Step 0 is the ground, and the one after the last is the landing. Neither has geese.
 */
import { neverTwice } from "./fresh.js";
import { random } from "./isles.js";
import { beginTable, solveTable, wayBack } from "./table.js";

const STAGES = [{ steps: 6 }, { steps: 8 }, { steps: 9, isFoggy: true }, { steps: 11, isFoggy: true }];
export const STAGE_COUNT = STAGES.length;
const MOST_GEESE = 7;

const landingOf = ({ geese }) => geese.length - 1;

/** A step can be reached from the one below, and from the one below that. */
const optionsOf = ({ geese, values }, step) => [
  { key: "one", from: step - 1, value: values[step - 1] + geese[step] },
  ...(step > 1 ? [{ key: "two", from: step - 2, value: values[step - 2] + geese[step] }] : []),
];

/** What it costs to always go to the quieter of the next two steps. */
function costOfQuietestNext(geese) {
  let [at, total] = [0, 0];
  while (at < geese.length - 1) {
    at += geese[at + 1] <= (geese[at + 2] ?? Infinity) ? 1 : 2;
    total += geese[at];
  }
  return total;
}

const everySecond = (geese, first) => geese.reduce((sum, count, step) => (step >= first && (step - first) % 2 === 0 ? sum + count : sum), 0);

export const createStair = neverTwice((stage) => {
  const { steps, isFoggy = false } = STAGES[stage];
  for (;;) {
    const geese = [0, ...Array.from({ length: steps }, () => 1 + random(MOST_GEESE)), 0];
    const places = Array.from({ length: steps + 1 }, (_, i) => i + 1);
    const start = beginTable({ places, optionsOf }, { stage, isFoggy, geese, given: { 0: 0 } });
    const end = solveTable(start);
    const fewest = end.values[steps + 1];
    const strides = wayBack(end, steps + 1).map((step, i, way) => step - (way[i + 1] ?? step));
    const isTricky = costOfQuietestNext(geese) > fewest && Math.min(everySecond(geese, 1), everySecond(geese, 2)) > fewest
      && strides.includes(1) && places.every((step) => step === 1 || end.values[step - 1] !== end.values[step - 2]);
    if (isTricky) return start;
  }
});

/** The steps the hero treads on, from the landing down to the ground. */
export const wayUp = (state) => wayBack(state, landingOf(state));

export const fewestGeese = (state) => state.values[landingOf(state)];

export function explainMistake({ slip: { chosen, best, place }, values, geese }) {
  const name = (step) => (step === 0 ? "the ground" : `step ${step}`);
  const here = place === geese.length - 1 ? "the landing" : name(place);
  return `To ${name(chosen.from)}, ${values[chosen.from]} geese wake up. To ${name(best.from)}, only ${values[best.from]}. Both are one stride away from ${here}. Come from the quieter one.`;
}
