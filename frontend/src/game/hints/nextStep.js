import { keysIn } from "../controls.js";
import { currentStrike } from "../puzzles/artilleryField.js";
import { isAtWall } from "../puzzles/circlingHall.js";
import { waysOut } from "../puzzles/lastLetters.js";
import { currentWord } from "../puzzles/lastWords.js";
import { isLastStretch, stretchTotal } from "../puzzles/mistCorridor.js";
import { cupOf, knownRange } from "../puzzles/siegeWall.js";
import { whatItHears } from "../puzzles/twoPaths.js";
import { isArrival } from "../puzzles/waitingHall.js";

/** The key that goes one step nearer to `to`, along the branches of a tree. */
function wayInTree(nests, from, to) {
  const chain = [];
  for (let at = to; at !== null; at = nests[at].parent) chain.push(at);
  const i = chain.indexOf(from);
  if (i <= 0) return "W";
  return nests[from].left === chain[i - 1] ? "A" : "D";
}

/** For each quest that has rules of its own: the right next key, or words where a key isn't enough. */
const STEPS = {
  "sliding-window": (state) => {
    if (state.phase === "leaving") return `The number that left was ${state.mist[state.start - 1]}.`;
    if (state.total < stretchTotal(state.mist, state.lantern)) return "F";
    return isLastStretch(state) ? "ENTER" : "D";
  },
  "prefix-sum": (state) => {
    if (state.phase === "carve") return "W";
    const { from, to } = currentStrike(state);
    const stump = state.looks.includes(from - 1) ? to : from - 1;
    return stump === 0 ? "Touch the very first stump, the one with the zero." : `Touch the stump just after crater ${stump}.`;
  },
  "answer-search": (state) => {
    if (state.phase === "load") {
      const { carried, next } = cupOf(state);
      return carried + state.stones[next] <= state.loading ? "D" : "F";
    }
    const { weak, enough } = knownRange(state);
    return enough - weak === 1 ? `Aim at ${enough}, and fire for real.` : `Aim at ${(weak + enough) >> 1}, and test it.`;
  },
  "kadane": (state) => {
    if (state.phase === "choose") return state.line > 0 ? "K" : "N";
    return state.line > (state.banner?.strength ?? -Infinity) ? "B" : "ENTER";
  },
  "linked-list": ({ here, left, right, next }) => {
    if (here === null) return "ENTER";
    if (left === here) return "S";
    if (next[here] === left) return "L";
    if (right !== next[here]) return "R";
    return "T";
  },
  "fast-slow": (state) => {
    if (state.goal === "decide") {
      if (state.meetings > 0) return "C";
      return isAtWall(state) ? "X" : "2";
    }
    if (state.meetings === 0) return "2";
    if (state.meetings > 1 && state.justMet) return "ENTER";
    return state.justMet ? "B" : "1";
  },
  "stack": (state) => {
    const word = currentWord(state);
    const top = state.pile.at(-1);
    if (!word) return top === undefined ? "ENTER" : "X";
    if (!word.isAnswer) return "P";
    return word.kind === top ? "T" : "X";
  },
  "queue": (state) => {
    if (isArrival(state)) return "1";
    return state.right.length === 0 ? "P" : "2";
  },
  "monotonic-stack": ({ pile, heights, index }) => (pile.length > 0 && heights[pile.at(-1)] < heights[index] ? "1" : "2"),
  "depth-first": ({ knots, at, cameFrom, litCount }) => {
    const { left, right } = knots[at];
    if (cameFrom === "above" && left !== null) return "A";
    if (cameFrom === "right") return "W";
    if (at >= litCount) return "L";
    return right === null ? "W" : "D";
  },
  "breadth-first": ({ held, lanterns, at, hasTicket }) => {
    if (held) return "S";
    const here = lanterns[at];
    if (here && here.left !== null && !hasTicket[here.left]) return "A";
    if (here && here.right !== null && !hasTicket[here.right]) return "D";
    return "L";
  },
  "search-tree": ({ kind, nests, birds, homeCount, at, stranger }) => {
    if (kind === "lead") return nests[birds[homeCount]].number < nests[at].number ? "A" : "D";
    return at === stranger ? "F" : wayInTree(nests, at, stranger);
  },
  "common-ancestor": (state) => {
    if (state.phase === "asking") return ["W", "A", "D", "S"][whatItHears(state, state.at)];
    const { left, right } = state.places[state.at];
    if (left !== null && state.answers[left] === 3) return "A";
    if (right !== null && state.answers[right] === 3) return "D";
    return "F";
  },
  "heap": (state) => {
    const { letters, loose, isSinking } = state;
    const better = Object.entries(waysOut(state)).filter(([, place]) => (isSinking ? letters[place] > letters[loose] : letters[place] < letters[loose]));
    const best = better.sort((a, b) => letters[b[1]] - letters[a[1]])[0]?.[0] ?? "stay";
    return { left: "A", right: "D", up: "W", stay: "S" }[best];
  },
  "knapsack": (state) => (state.phase === "packing" ? packingStep(state) : null),
  "common-subsequence": (state) => (state.phase === "tying" ? threadStep(state) : null),
};

/** What changes in a state when the hero only looks somewhere else. */
const LOOKING = new Set(["picked", "eye", "row", "column", "at", "current", "hasAsked", "trouble"]);
const isOnlyLooking = (before, after) => Object.keys(after).every((field) => after[field] === before[field] || LOOKING.has(field));

/** Keys that can be right by luck, but only teach the wrong thing. */
const MISLEADING = { "graph-breadth-first": ["l"] };
const MOST_STATES = 2500;
const MOST_DEEDS = 4000;

/** The states that one key leads to, without those that lose. */
const movesFrom = (play, state, keys) => keys.flatMap((key) => {
  const after = play(state, key)?.after;
  return after && after !== state && after.phase !== "lost" ? [{ key, after }] : [];
});

/** The shortest way that ends well, if it isn't too far away. */
function shortestWay(play, start, keys) {
  const seen = new Set([JSON.stringify(start)]);
  let row = [{ state: start, way: [] }];
  while (row.length > 0 && seen.size < MOST_STATES) {
    const next = [];
    for (const { state, way } of row) {
      for (const { key, after } of movesFrom(play, state, keys)) {
        const signature = JSON.stringify(after);
        if (seen.has(signature)) continue;
        seen.add(signature);
        const longer = [...way, key];
        if (after.phase === "done") return longer;
        next.push({ state: after, way: longer });
      }
    }
    row = next;
  }
  return null;
}

/** Everything that can be done from here after looking around, the nearest first. */
function deedsFrom(play, start, keys) {
  const seen = new Set([JSON.stringify(start)]);
  const deeds = [];
  const row = [{ state: start, way: [] }];
  for (const { state, way } of row) {
    for (const { key, after } of movesFrom(play, state, keys)) {
      if (!isOnlyLooking(state, after)) {
        deeds.push({ state: after, way: [...way, key] });
        continue;
      }
      const signature = JSON.stringify(after);
      if (seen.has(signature)) continue;
      seen.add(signature);
      row.push({ state: after, way: [...way, key] });
    }
  }
  return deeds;
}

/** For long rounds: one deed after another, and back again where that leads nowhere. */
function someWay(play, start, keys) {
  const seen = new Set([JSON.stringify(start)]);
  const open = deedsFrom(play, start, keys).reverse().map((deed) => ({ ...deed, first: deed.way }));
  for (let i = 0; i < MOST_DEEDS && open.length > 0; i++) {
    const { state, first } = open.pop();
    if (state.phase === "done") return first;
    const signature = JSON.stringify(state);
    if (seen.has(signature)) continue;
    seen.add(signature);
    open.push(...deedsFrom(play, state, keys).reverse().map((deed) => ({ ...deed, first })));
  }
  return null;
}

/**
 * For the quests with `play(state, key)`: looks ahead until the round is won. A wrong move
 * loses at once or at the end, so whatever arrives at "done" was right all along.
 */
export const wayToWin = (play, start, keys) => shortestWay(play, start, keys) ?? someWay(play, start, keys);

/** As far as the first key that does more than look around. */
function firstDeed(play, start, way) {
  let state = start;
  for (const [i, key] of way.entries()) {
    const { after } = play(state, key);
    if (!isOnlyLooking(state, after)) return way.slice(0, i + 1);
    state = after;
  }
  return way;
}

/** Filling in a table: the source that gives the best value. */
function bestSource(options, { state, plan }) {
  const best = (state.isMost ? Math.max : Math.min)(...options.map(({ value }) => value));
  return plan.keys[options.find(({ value }) => value === best).key];
}

/** By hand, the best pack: what has to go comes before what has to come. */
function packingStep({ things, limit, best, chosen }) {
  const sum = (pack, field) => things.reduce((total, thing, i) => total + (pack[i] ? thing[field] : 0), 0);
  for (let choice = 0; choice < 2 ** things.length; choice++) {
    const pack = things.map((_, i) => ((choice >> i) & 1) === 1);
    if (sum(pack, "weight") > limit || sum(pack, "worth") !== best) continue;
    const out = chosen.findIndex((isIn, i) => isIn && !pack[i]);
    const next = out >= 0 ? out : pack.findIndex((isIn, i) => isIn && !chosen[i]);
    return next < 0 ? "C" : `${next + 1}`;
  }
  return null;
}

/** The threads of a best solution, as pairs of days. It keeps as many of `kept` as it can. */
function bestThreads(a, b, kept) {
  const isKept = (i, j) => kept.some(([first, second]) => first === i && second === j);
  const best = Array.from({ length: a.length + 1 }, () => Array.from({ length: b.length + 1 }, () => ({ score: 0, threads: [] })));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const options = [best[i + 1][j], best[i][j + 1]];
      if (a[i] === b[j]) {
        const rest = best[i + 1][j + 1];
        options.push({ score: rest.score + 1 + (isKept(i, j) ? 0.01 : 0), threads: [[i, j], ...rest.threads] });
      }
      best[i][j] = options.reduce((one, other) => (other.score > one.score ? other : one));
    }
  }
  return best[0][0].threads;
}

function threadStep({ a, b, threads }) {
  const goal = bestThreads(a, b, threads);
  const has = (list, [i, j]) => list.some(([first, second]) => first === i && second === j);
  const wrong = threads.find((thread) => !has(goal, thread));
  if (wrong) return `Untie the thread on day ${wrong[0] + 1} of the upper diary. It takes the room of others.`;
  const next = goal.find((thread) => !has(threads, thread));
  return next ? `Tie day ${next[0] + 1} of the upper diary to day ${next[1] + 1} of the lower one.` : "F";
}

/** "[D] [D] [T] Take or tie", with the words that the panel has for the last key. */
function sayKeys(keys, help) {
  const known = keysIn(help);
  const at = known.findIndex(({ key }) => key === keys.at(-1).toUpperCase());
  // Two keys can share their words: "[1] [2] Put on a pile"
  const label = at < 0 ? "" : (known[at].label || known[at + 1]?.label) ?? "";
  return `Press ${keys.map((key) => `[${key.toUpperCase().replace("ARROW", "")}]`).join(" ")}${label ? `: ${label.replace(/[:,].*$/, "")}` : ""}`;
}

/** The next right step of an open puzzle, in words. Null if there is none to tell. */
export function nextStep(quest) {
  const { challengeId, state } = quest;
  const help = quest.panelHelp.text;
  const step = STEPS[challengeId]?.(state);
  if (step) return step.includes(" ") ? step : sayKeys([step], help);
  if (!quest.play) return null;
  if (state.values) return state.phase === "filling" ? sayKeys([bestSource(quest.choices(), quest)], help) : null;
  const play = (from, key) => quest.play(from, key);
  const way = wayToWin(play, state, KEYS.filter((key) => !MISLEADING[challengeId]?.includes(key)));
  return way?.length ? sayKeys(firstDeed(play, state, way), help) : null;
}

const KEYS = [..."abcdefgijklmnoprstuvwxyz0123456789"];

/** The dungeon's stones: the middle of what is still possible. */
export const nextStone = ({ low, high }) => `Read stone ${((low + high) >> 1) + 1}.`;

/** The runes of the two pillars. */
export const nextRune = (sum, target) => (sum === target ? "Press [ENTER]: they fit" : sum < target ? "Press [A]: they are too quiet" : "Press [D]: they are too loud");
