/**
 * Rules for the After-Yous (the Paper Isles, Quest 18).
 *
 * Every clerk waits until certain others have gone in. A ribbon runs from each clerk to
 * whoever is waiting for them. The hero writes down how many each clerk is waiting for, and
 * calls one with a zero. Everyone who was waiting for that clerk is told once, and their
 * number goes down by one. That is where the next zero comes from.
 *
 * If nobody has a zero and somebody is still outside, the rest wait in a circle, or behind
 * one, and nobody can ever go in.
 */
import { neverTwice } from "./fresh.js";
import { growLake, nameIsles, nextNeighbour } from "./isles.js";

const STAGES = [
  {
    cells: [[0, 1], [1, 0], [1, 2], [2, 1], [3, 0], [3, 2]],
    ribbons: [[1, 0], [0, 2], [1, 3], [3, 2], [4, 3], [3, 5]],
  },
  { count: 8, extra: 3, hasCircle: () => false },
  // From here on it is foggy, and the clerks have counted for themselves
  { count: 9, extra: 3, hasCircle: () => Math.random() < 0.5, isFoggy: true },
  { count: 12, extra: 3, hasCircle: () => true, isFoggy: true },
];
export const STAGE_COUNT = STAGES.length;

const NAMES = ["Ash", "Bea", "Cole", "Dot", "Eli", "Fay", "Gus", "Ida", "Jem", "Kit", "Lou", "May", "Ned", "Ott"];

/** Everybody who can go in, in one order that works. A ribbon [a, b] says that b waits for a. */
export function findOrder(count, ribbons) {
  const order = [];
  for (let isChanged = true; isChanged;) {
    isChanged = false;
    for (let i = 0; i < count; i++) {
      if (order.includes(i) || ribbons.some(([a, b]) => b === i && !order.includes(a))) continue;
      order.push(i);
      isChanged = true;
    }
  }
  return order;
}

/** The most clerks that wait one behind the other. Only for ribbons without a circle. */
function longestWait(count, ribbons) {
  const length = new Array(count).fill(1);
  for (const i of findOrder(count, ribbons)) for (const [a, b] of ribbons) if (a === i) length[b] = Math.max(length[b], length[i] + 1);
  return Math.max(...length);
}

function growShift({ count, extra, hasCircle }) {
  const isStuck = hasCircle();
  for (;;) {
    const { cells, bridges } = growLake([{ count, extra }]);
    // Ribbons that follow a hidden order never make a circle. Any others may.
    const place = cells.map(() => Math.random());
    const ribbons = bridges.map(([a, b]) => ((isStuck ? Math.random() < 0.5 : place[a] < place[b]) ? [a, b] : [b, a]));
    const outside = count - findOrder(count, ribbons).length;
    if (isStuck ? outside >= 3 && outside <= count / 2 : longestWait(count, ribbons) >= 4) return { cells, ribbons };
  }
}

export const createShift = neverTwice((stage) => {
  const plan = STAGES[stage];
  const { cells, ribbons } = plan.cells ? plan : growShift(plan);
  const isFoggy = !!plan.isFoggy;
  const isles = nameIsles({ cells, bridges: ribbons }, NAMES).map((isle, i) => ({
    ...isle,
    waitsFor: isle.neighbours.filter((j) => ribbons.some(([a, b]) => a === j && b === i)),
    lets: isle.neighbours.filter((j) => ribbons.some(([a, b]) => a === i && b === j)), // these wait for this clerk
  }));
  return {
    stage,
    isFoggy,                     // only this clerk, and those tied to them, can be seen
    isles,                       // one for each clerk
    bridges: ribbons,
    numbers: isles.map(({ waitsFor }) => (isFoggy ? waitsFor.length : null)),
    order: [],                   // the clerks who have gone in
    at: 0,                       // the clerk the hero is looking at, or the one who has just gone in
    picked: null,                // somebody who was waiting for that one
    told: [],
    circle: [],                  // once the hero has said so: those who wait for each other
    phase: isFoggy ? "calling" : "counting", // "counting" | "calling" | "telling" | "done" | "lost"
    slip: null,
  };
});

const lose = (state, reason, isle, other = null) => ({ ...state, phase: "lost", slip: { reason, isle, other } });

/** The next clerk on that side who passes the test, starting beside `from`, or null. */
function nextClerk({ isles }, from, step, test) {
  for (let i = 1; i <= isles.length; i++) {
    const clerk = (from + step * i + isles.length * i) % isles.length;
    if (test(clerk)) return clerk;
  }
  return null;
}

/** Looks at another clerk: -1 for the one before, 1 for the one after. While telling, only those who were waiting. */
export function look(state, step) {
  const { isles, at, picked, told, order, phase } = state;
  if (phase === "telling") return { ...state, picked: nextNeighbour({ neighbours: isles[at].lets }, picked ?? told.at(-1), step) };
  if (phase !== "counting" && phase !== "calling") return state;
  return { ...state, at: nextClerk(state, at, step, (i) => !order.includes(i)) };
}

/** Writes down how many this clerk is waiting for, and looks at the next one without a number. */
export function write(state, number) {
  const { isles, at, numbers, phase } = state;
  if (phase !== "counting" || numbers[at] !== null) return state;
  if (number !== isles[at].waitsFor.length) return lose(state, "wrong-number", at);
  const after = { ...state, numbers: numbers.map((old, i) => (i === at ? number : old)) };
  const next = nextClerk(after, at, 1, (i) => after.numbers[i] === null);
  return next === null ? { ...after, at: 0, phase: "calling" } : { ...after, at: next };
}

/** Back to calling, or home if everybody has gone in. */
function goOn(state) {
  const next = nextClerk(state, state.at, 1, (i) => !state.order.includes(i));
  return { ...state, at: next ?? state.at, picked: null, told: [], phase: next === null ? "done" : "calling" };
}

/** Calls this clerk in. */
export function call(state) {
  const { isles, at, numbers, order, phase } = state;
  if (phase !== "calling") return state;
  if (numbers[at] > 0) return lose(state, "still-waiting", at, isles[at].waitsFor.find((i) => !order.includes(i)));
  const after = { ...state, order: [...order, at] };
  return isles[at].lets.length > 0 ? { ...after, phase: "telling" } : goOn(after);
}

/** Tells the clerk in view that somebody they were waiting for has gone in. */
export function tell(state) {
  const { picked, told, numbers, phase } = state;
  if (phase !== "telling" || picked === null) return state;
  if (told.includes(picked)) return lose(state, "told-twice", picked);
  return { ...state, numbers: numbers.map((old, i) => (i === picked ? old - 1 : old)), told: [...told, picked], picked: null };
}

/** Says that everybody who was waiting for this clerk knows. */
export function finishTelling(state) {
  const { isles, at, told, phase } = state;
  if (phase !== "telling") return state;
  const untold = isles[at].lets.find((i) => !told.includes(i));
  return untold === undefined ? goOn(state) : lose(state, "not-told", untold);
}

/** Whoever is left and waits for somebody in the circle, and also has somebody there waiting for them. */
function findCircle({ isles, order }) {
  let left = isles.map((_, i) => i).filter((i) => !order.includes(i));
  for (;;) {
    const inside = left.filter((i) => isles[i].lets.some((j) => left.includes(j)));
    if (inside.length === left.length) return left;
    left = inside;
  }
}

/** Says that everybody who is left waits in a circle. */
export function sayCircle(state) {
  const { isles, numbers, order, phase } = state;
  if (phase !== "calling") return state;
  const free = isles.findIndex((_, i) => numbers[i] === 0 && !order.includes(i));
  return free < 0 ? { ...state, phase: "done", circle: findCircle(state) } : lose(state, "not-a-circle", free);
}

export function explainMistake({ slip: { reason, isle, other }, isles, at }) {
  const { name, waitsFor } = isles[isle];
  switch (reason) {
    case "wrong-number":
      if (waitsFor.length === 0) return `No ribbon arrives at ${name}. They are waiting for nobody, and that is a zero.`;
      return `Count the ribbons that ARRIVE at ${name}. ${waitsFor.length === 1 ? "There is one" : `There are ${waitsFor.length}`}. The others lead away.`;
    case "still-waiting":
      return `${name} was still waiting for ${isles[other].name}. Now they are both bowing, and neither of them will stop first.`;
    case "told-twice":
      return `You told ${name} twice. Now they believe that two people have gone in, and it was only ${isles[at].name}.`;
    case "not-told":
      return `${isles[at].name} went in, and nobody told ${name}. They would have waited until the lake dried up.`;
    default:
      return `${name} is waiting for nobody at all. While there is a zero, it is not a circle.`;
  }
}
