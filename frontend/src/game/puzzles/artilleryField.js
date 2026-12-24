/**
 * Rules for the Artillery Strike Zones (Plains of Origins, Quest 3).
 *
 * Eight craters in a row, with nine stumps before, between and after them. The
 * player walks the row once, sees each crater's damage as they pass it, and
 * chooses what to carve on each stump. Smoke then hides the craters. Every
 * strike names a range of craters, and the player touches two stumps: the shield
 * is as strong as the difference between them.
 *
 * Carving the running total answers every strike: the stump after the range
 * minus the stump before it.
 */

export const CRATER_COUNT = 8;
export const PASS_COUNT = 2;
export const SHIELD_STRENGTH = 2; // wrong shields it takes to break it
export const LOOKS = 2;
export const MAX_NUMBER = 99;
export const DUCK = 2; // it looks like a 2

const STRIKES_PER_PASS = [3, 4];

const sizeOf = ({ from, to }) => to - from + 1;

/**
 * Two looks can't cover five or seven craters by adding up blocks of 1 to 4, or
 * by packing two craters into two digits. Every pass has one of these.
 */
const isDemanding = (strike) => strike.from > 1 && [5, 7].includes(sizeOf(strike));

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/** Craters are numbered from 1, so totals[n] is the damage of craters 1 to n. */
export function runningTotals(damage) {
  const totals = [0];
  damage.forEach((value) => totals.push(totals.at(-1) + value));
  return totals;
}

export function strikeTotal(damage, { from, to }) {
  return damage.slice(from - 1, to).reduce((sum, value) => sum + value, 0);
}

function createDamage(pass) {
  for (;;) {
    const damage = Array.from({ length: CRATER_COUNT }, () => randomInt(pass === 0 ? 1 : -6, 9));
    const healing = damage.filter((value) => value < 0).length;
    const isMixed = pass === 0 || (healing >= 2 && healing <= 3);
    const totals = runningTotals(damage).slice(1);
    if (isMixed && !damage.includes(0) && totals.every((total) => total > 0)) return damage;
  }
}

function createStrikes(damage, pass) {
  const ranges = [];
  for (let from = 1; from <= CRATER_COUNT; from++) {
    for (let to = from + 2; to <= CRATER_COUNT; to++) {
      if (strikeTotal(damage, { from, to }) > 0) ranges.push({ from, to });
    }
  }
  const pick = (options) => options[randomInt(0, options.length - 1)];

  for (;;) {
    // The very first strike starts at crater 1 and needs only one stump
    const strikes = pass === 0 ? [pick(ranges.filter((r) => r.from === 1 && r.to < CRATER_COUNT))] : [];
    while (strikes.length < STRIKES_PER_PASS[pass]) strikes.push(pick(ranges.filter((r) => r.from > 1)));

    const isUnique = new Set(strikes.map((r) => `${r.from}-${r.to}`)).size === strikes.length;
    const isVaried = new Set(strikes.map(sizeOf)).size >= 3;
    if (isUnique && isVaried && strikes.some(isDemanding)) return strikes;
  }
}

/** Some fields with healing ground have too few usable ranges, so those are redrawn. */
function hasEnoughRanges(damage) {
  const sizes = new Set();
  let hasDemanding = false;
  for (let from = 2; from <= CRATER_COUNT; from++) {
    for (let to = from + 2; to <= CRATER_COUNT; to++) {
      if (strikeTotal(damage, { from, to }) <= 0) continue;
      sizes.add(sizeOf({ from, to }));
      hasDemanding ||= isDemanding({ from, to });
    }
  }
  return hasDemanding && sizes.size >= 4;
}

export function createField(pass = 0) {
  let damage;
  do {
    damage = createDamage(pass);
  } while (!hasEnoughRanges(damage));

  return {
    pass,
    damage,
    strikes: createStrikes(damage, pass),
    strike: 0,        // which strike is being answered
    stumps: Array(CRATER_COUNT + 1).fill(null).with(0, 0), // nothing has happened before the first crater
    position: 1,      // the stump the hero stands at
    looks: [],        // stumps touched during this strike
    shield: SHIELD_STRENGTH,
    phase: "carve",   // "carve" | "strike" | "held" | "broken"
    mistake: null,
  };
}

export const currentStrike = (state) => state.strikes[state.strike];

/** What can be carved here: the last stump and this crater, this crater only, or a duck. */
export function carvings({ stumps, damage, position }) {
  const cost = damage[position - 1];
  return { together: stumps[position - 1] + cost, alone: cost, duck: DUCK };
}

/** Carves a number and walks on. After the last stump the smoke comes down. */
export function carve(state, number) {
  if (state.phase !== "carve") return state;
  const stumps = state.stumps.with(state.position, number);
  const isLast = state.position === CRATER_COUNT;
  return { ...state, stumps, position: isLast ? state.position : state.position + 1, phase: isLast ? "strike" : "carve" };
}

export function walk(state, step) {
  const position = state.position + step;
  if (state.phase !== "strike" || position < 0 || position > CRATER_COUNT) return state;
  return { ...state, position };
}

export function look(state) {
  const { phase, looks, position } = state;
  if (phase !== "strike" || looks.length === LOOKS || looks.includes(position)) return state;
  return { ...state, looks: [...looks, position] };
}

/** Works out whether the carvings or the two stumps were wrong. */
function diagnose({ damage, stumps, strikes, strike }, before, after) {
  const { from, to } = strikes[strike];
  const wrongSteps = damage.filter((value, i) => stumps[i + 1] - stumps[i] !== value).length;

  if (stumps.slice(1).every((number) => number === DUCK)) return "ducks";
  if (damage.every((value, i) => stumps[i + 1] === value)) return "single-values";
  if (wrongSteps > 2) return "no-system";
  if (wrongSteps > 0) return "carving";
  if (before === from && after === to) return "first-crater-lost";
  if (before === from - 1 && after === to - 1) return "last-crater-lost";
  if (before === 0 && after === to) return "from-the-beginning";
  return "other-ground";
}

/** Raises the shield between the two stumps that were touched. */
export function raiseShield(state) {
  const { phase, looks, stumps, damage, strike, strikes } = state;
  if (phase !== "strike" || looks.length < LOOKS) return state;
  const [before, after] = looks.toSorted((a, b) => a - b);

  if (stumps[after] - stumps[before] === strikeTotal(damage, currentStrike(state))) {
    if (strike === strikes.length - 1) return { ...state, phase: "held", mistake: null };
    return { ...state, strike: strike + 1, looks: [], mistake: null };
  }

  const shield = state.shield - 1;
  return { ...state, shield, looks: [], mistake: diagnose(state, before, after), phase: shield === 0 ? "broken" : "strike" };
}

export function explainMistake({ mistake, damage, stumps, strikes, strike }) {
  const { from, to } = strikes[strike];

  switch (mistake) {
    case "ducks":
      return "You carved a duck on every stump. The shield is as strong as the difference between two ducks. It is a peaceful shield.";
    case "single-values":
      return `You carved what each crater cost. The strike covers ${to - from + 1} of them. You have two stumps.`;
    case "no-system":
      return "Choose any two stumps. What do they tell you about the ground between them? If the answer is nothing, carve something else.";
    case "carving": {
      const crater = damage.findIndex((value, i) => stumps[i + 1] - stumps[i] !== value) + 1;
      return `Your method is sound. Your knife slipped, beside crater ${crater}.`;
    }
    case "first-crater-lost":
      return `Crater ${from} was inside the strike. You left it out. Touch the stump before it, not after.`;
    case "last-crater-lost":
      return `Crater ${to} was inside the strike. You stopped one short.`;
    case "from-the-beginning":
      return `That is everything since the first stump. The strike began at crater ${from}.`;
    default:
      return `You have shielded some very nice ground. Nobody was shooting at it. The strike goes from crater ${from} to crater ${to}.`;
  }
}
