import { neverTwice } from "./fresh.js";
import { growFullRoots, growRandomRoots } from "./rootMaze.js";

/**
 * Rules for the Two Paths (Verdant Arbor, Quest 14).
 *
 * A trail forks downhill and never joins again. One traveller stopped somewhere with a
 * bucket, another with a lantern. The question is where their two ways part: the lowest
 * fork that lies above both.
 *
 * Every place says one thing to the fork above it: who is there, or anywhere below it.
 * It needs only what its two sides said, and who stopped right there. So the places are
 * asked from the bottom up, and a wrong answer travels all the way to the top.
 *
 * Every fork above the meeting place also says "both". The meeting place is the lowest
 * one, so with the answers written down the hero walks down again, and may point once.
 *
 * Places are numbered from left to right.
 */

export const NOBODY = 0;
export const BUCKET = 1;
export const LANTERN = 2;
export const BOTH = BUCKET | LANTERN;

const STAGES = [
  { grow: () => growFullRoots(7), isOnTheWay: false },
  { grow: () => growRandomRoots(9), isOnTheWay: false },
  { grow: () => growRandomRoots(9), isOnTheWay: true, isDark: true }, // one traveller stands on the other one's path
  { grow: () => growRandomRoots(12), isDark: true },
];
export const STAGE_COUNT = STAGES.length;

const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

/** Left side, right side, and then the fork itself. */
function askingOrder(places) {
  const order = [];
  const visit = (i) => {
    if (i === null) return;
    visit(places[i].left);
    visit(places[i].right);
    order.push(i);
  };
  visit(topOf(places));
  return order;
}

const topOf = (places) => places.findIndex(({ parent }) => parent === null);

function wayUp(places, i) {
  const way = [];
  for (let place = i; place !== null; place = places[place].parent) way.push(place);
  return way;
}

/** The lowest place that lies above both, or is one of them. */
export function meetingPlace(places, a, b) {
  const above = wayUp(places, a);
  return wayUp(places, b).find((place) => above.includes(place));
}

/** Picks where the two stopped, so that they meet below the top. */
function placeTravellers(places, isOnTheWay) {
  const pairs = [];
  places.forEach((_, a) => places.forEach((__, b) => {
    if (a === b) return;
    const meet = meetingPlace(places, a, b);
    if (places[meet].depth === 0) return;
    if (isOnTheWay !== undefined && isOnTheWay !== (meet === a || meet === b)) return;
    pairs.push({ bucket: a, lantern: b, meet });
  }));
  return pairs.length > 0 ? pickOne(pairs) : null;
}

export const createPaths = neverTwice((stage) => {
  const { grow, isOnTheWay, isDark = false } = STAGES[stage];
  let places;
  let travellers = null;
  while (!travellers) {
    places = grow();
    travellers = placeTravellers(places, isOnTheWay);
  }
  const order = askingOrder(places);
  return {
    stage,
    isDark,                          // only the place the hero stands at, and what its sides said
    places,                          // each { parent, depth, left, right }
    ...travellers,                   // bucket, lantern, meet: places
    order,                           // the order the places are asked in
    answers: places.map(() => null), // what the hero wrote at each
    at: order[0],
    phase: "asking",                 // "asking" | "pointing" | "done" | "lost"
    slip: null,
  };
});

/** Who stopped at this very place. */
export function whoIsHere({ bucket, lantern }, place) {
  return (place === bucket ? BUCKET : NOBODY) | (place === lantern ? LANTERN : NOBODY);
}

/** What a place should say, going only by what was written below it. */
export function whatItHears(state, place) {
  const { left, right } = state.places[place];
  const said = (side) => (side === null ? NOBODY : state.answers[side] ?? NOBODY);
  return said(left) | said(right) | whoIsHere(state, place);
}

/** Writes what this place says to the fork above it. Mistakes show only at the top. */
export function answer(state, found) {
  const { at, order, phase } = state;
  if (phase !== "asking") return state;
  const next = { ...state, answers: state.answers.map((was, i) => (i === at ? found : was)) };
  const place = order[order.indexOf(at) + 1];
  if (place !== undefined) return { ...next, at: place };

  const wrong = order.find((i) => next.answers[i] !== whatItHears(next, i));
  if (wrong === undefined) return { ...next, phase: "pointing" };
  return { ...next, at: wrong, phase: "lost", slip: { reason: "misheard", said: next.answers[wrong], heard: whatItHears(next, wrong) } };
}

/** Walks along the trail once every place has answered: "left", "right" or "up". */
export function walk(state, way) {
  const { places, at, phase } = state;
  const next = places[at][way === "up" ? "parent" : way];
  return phase !== "pointing" || next === null ? state : { ...state, at: next };
}

/** Says that the two ways part here. */
export function point(state) {
  const { at, meet, answers, phase } = state;
  if (phase !== "pointing") return state;
  if (at === meet) return { ...state, phase: "done" };
  return { ...state, phase: "lost", slip: { reason: answers[at] === BOTH ? "too-high" : "too-low" } };
}

const NAMES = { [NOBODY]: "nobody", [BUCKET]: "the bucket", [LANTERN]: "the lantern", [BOTH]: "both" };

export function explainMistake({ slip }) {
  if (slip.reason === "misheard") {
    return `This is where it went wrong. It should have said ${NAMES[slip.heard]}, and it said ${NAMES[slip.said]}. Everyone further up believed it.`;
  }
  if (slip.reason === "too-high") return "Both came through here, yes. And both went on down the same side. They had not parted yet.";
  return "Only one of them can be found from here. You have walked past the place.";
}
