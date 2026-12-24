/**
 * Rules for One Word (the Long Water, Quest 29).
 *
 * One word is turned into another with as few changes as possible: put in a letter, cross one out,
 * or turn one into another. The table has a row for each letter of the first word and a column
 * for each letter of the second. Every place holds the fewest changes from the beginning of the one
 * to the beginning of the other. It comes from above (cross out), from the left (put in), or from both
 * (turn one letter into the other, or keep it if it is the same).
 */
import { pickOne } from "./isles.js";
import { beginTable, wayBack } from "./table.js";

const STAGES = [
  { words: [["SOON", "NOW"], ["LATE", "TEA"], ["SORT", "ROT"]] },
  { words: [["LATER", "ALTER"], ["NEVER", "EVER"], ["WAITS", "WALTZ"]] },
  { words: [["COLD", "OLDER"], ["WATER", "EATEN"], ["ALONE", "LANES"]], isFoggy: true },
  { words: [["DEAR", "HERE"]], isFoggy: true },
];
export const STAGE_COUNT = STAGES.length;

export const nameOf = (row, column) => `${row},${column}`;
export const placeOf = (name) => name.split(",").map(Number);

function optionsOf({ from, to, values }, place) {
  const [row, column] = placeOf(place);
  const [above, left, before] = [nameOf(row - 1, column), nameOf(row, column - 1), nameOf(row - 1, column - 1)];
  const isSame = from[row - 1] === to[column - 1];
  return [
    { key: "above", from: above, value: values[above] + 1 },
    { key: "left", from: left, value: values[left] + 1 },
    { key: "both", from: before, value: values[before] + (isSame ? 0 : 1) },
  ];
}

export function createWords(stage = 0) {
  const { words, isFoggy = false } = STAGES[stage];
  const [from, to] = pickOne(words);
  const given = Object.fromEntries([
    ...Array.from({ length: to.length + 1 }, (_, column) => [nameOf(0, column), column]), // put in everything
    ...Array.from({ length: from.length }, (_, row) => [nameOf(row + 1, 0), row + 1]),    // cross out everything
  ]);
  const places = [...from].flatMap((_, i) => [...to].map((__, j) => nameOf(i + 1, j + 1)));
  return beginTable({ places, optionsOf }, { stage, isFoggy, from, to, given });
}

export const isSameLetter = ({ from, to }, place) => {
  const [row, column] = placeOf(place);
  return from[row - 1] === to[column - 1];
};

export const fewestChanges = ({ from, to, values }) => values[nameOf(from.length, to.length)];

/** The changes in order: { kind: "keep" | "turn" | "cross" | "put", letter, into }. */
export function changesOf(state) {
  const { from, to, origins } = state;
  const way = wayBack(state, nameOf(from.length, to.length));
  const changes = way.filter((place) => origins[place]).map((place) => {
    const [row, column] = placeOf(place);
    const { key } = origins[place];
    if (key === "above") return { kind: "cross", letter: from[row - 1] };
    if (key === "left") return { kind: "put", letter: to[column - 1] };
    return { kind: isSameLetter(state, place) ? "keep" : "turn", letter: from[row - 1], into: to[column - 1] };
  }).reverse();
  // What is left at the edge of the table: only letters to put in, or only letters to cross out
  const [row, column] = placeOf(way.at(-1));
  return [
    ...[...from.slice(0, row)].map((letter) => ({ kind: "cross", letter })),
    ...[...to.slice(0, column)].map((letter) => ({ kind: "put", letter })),
    ...changes,
  ];
}

/** What a choice means for two letters, in words. */
export function meaningOf(state, key, place) {
  const [row, column] = placeOf(place);
  const [letter, into] = [state.from[row - 1], state.to[column - 1]];
  if (key === "above") return `cross out ${letter}`;
  if (key === "left") return `put in ${into}`;
  return letter === into ? `keep ${letter}` : `turn ${letter} into ${into}`;
}

export function explainMistake(state) {
  const { slip: { chosen, best, place }, values } = state;
  const say = ({ key, from, value }) => `${meaningOf(state, key, place)}: ${values[from]}${value === values[from] ? ", and nothing on top" : " and one more"}, which makes ${value}`;
  const [first, second] = [say(chosen), say(best)];
  return `You said ${first}. There is something better: ${second}.`;
}

