/**
 * Rules for the Waiting Hall (Temple of Echoes, Quest 9).
 *
 * Spirits must be served in the order they came, but their tablets can only be
 * kept in two piles, and only the top of a pile can be reached. Pouring one pile
 * onto the other turns it upside down, which puts the oldest on top.
 *
 * Every tablet put down or poured is one lift. The method lifts each tablet
 * twice at most, and the last two lines allow no more than that.
 */
import { neverTwice } from "./fresh.js";

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

const STAGES = [
  // "a" is an arrival, "c" is a call for the next in line
  { pickFirst: () => 4, createEvents: () => everybodyFirst(randomInt(3, 7)) },
  { pickFirst: () => randomInt(21, 70), createEvents: () => mixedLine(5, 1) },
  { pickFirst: () => randomInt(104, 890), isLimited: true, createEvents: () => mixedLine(7, 2) },
  { pickFirst: () => 3999991, isLimited: true, isDark: true, createEvents: () => mixedLine(10, 2) },
];
export const STAGE_COUNT = STAGES.length;
const LIFTS_PER_TABLET = 2;
const OTHER = { left: "right", right: "left" };

/** What pouring only onto an empty pile runs into over a line of events. */
function countTraps(events) {
  let arriving = 0;
  let serving = 0;
  let traps = 0;
  for (const event of events) {
    if (event === "a") {
      arriving++;
      continue;
    }
    if (serving === 0) {
      serving = arriving;
      arriving = 0;
    } else if (arriving > 0) {
      traps++; // pouring before this call would bury the one who is next
    }
    serving--;
  }
  return traps;
}

/** Everybody arrives before the first call. */
const everybodyFirst = (count) => "a".repeat(count) + "c".repeat(count);

/** Arrivals and calls mixed, so that pouring at every call goes wrong. */
function mixedLine(count, traps) {
  for (;;) {
    let events = "aaa";
    let waiting = 3;
    let arrived = 3;
    while (arrived < count || waiting > 0) {
      const arrives = arrived < count && (waiting === 0 || Math.random() < 0.5);
      events += arrives ? "a" : "c";
      waiting += arrives ? 1 : -1;
      if (arrives) arrived++;
    }
    if (countTraps(events) >= traps) return events;
  }
}

export const createLine = neverTwice((stage) => {
  const { pickFirst, isLimited = false, isDark = false, createEvents } = STAGES[stage];
  const events = createEvents();
  const first = pickFirst();
  const count = events.replaceAll("c", "").length;
  return {
    stage,
    isDark,                // only the top tablet of each pile can be read
    events,
    index: 0,
    nextTicket: first,     // the next to arrive
    nextServed: first,     // the next to be served
    left: [],
    right: [],
    liftsLeft: isLimited ? count * LIFTS_PER_TABLET : null,
    phase: "waiting",      // "waiting" | "served" | "lost"
    slip: null,
  };
});

export const isArrival = ({ events, index }) => events[index] === "a";

const lose = (state, slip) => ({ ...state, phase: "lost", slip });

function lift(state, count) {
  if (state.liftsLeft === null) return state;
  return { ...state, liftsLeft: state.liftsLeft - count };
}
const canLift = ({ liftsLeft }, count) => liftsLeft === null || liftsLeft >= count;

/** Puts the tablet of whoever just arrived on a pile. */
export function place(state, side) {
  if (state.phase !== "waiting" || !isArrival(state)) return state;
  if (!canLift(state, 1)) return lose(state, { kind: "tired" });
  return {
    ...lift(state, 1),
    [side]: [...state[side], state.nextTicket],
    nextTicket: state.nextTicket + 1,
    index: state.index + 1,
  };
}

/** Serves whoever is on top of a pile. */
export function serve(state, side) {
  if (state.phase !== "waiting" || isArrival(state) || state[side].length === 0) return state;
  const ticket = state[side].at(-1);
  if (ticket !== state.nextServed) return lose(state, { kind: "out-of-turn", ticket });
  const index = state.index + 1;
  return {
    ...state,
    [side]: state[side].slice(0, -1),
    nextServed: ticket + 1,
    index,
    phase: index === state.events.length ? "served" : "waiting",
  };
}

/** Moves a whole pile onto the other, one tablet at a time from the top. */
export function pour(state, from) {
  const pile = state[from];
  if (state.phase !== "waiting" || pile.length === 0) return state;
  if (!canLift(state, pile.length)) return lose(state, { kind: "tired" });
  const to = OTHER[from];
  return { ...lift(state, pile.length), [from]: [], [to]: [...state[to], ...pile.toReversed()] };
}

export function explainMistake({ slip, nextServed }) {
  if (slip.kind === "tired") {
    return "Your arms have given out. Lift each tablet when it arrives, and once more when you pour. There is no strength for a third time.";
  }
  return `I called number ${nextServed}. You served number ${slip.ticket}. Number ${nextServed} has been waiting longer, and has noticed.`;
}
