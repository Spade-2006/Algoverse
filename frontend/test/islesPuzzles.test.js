import { test } from "node:test";
import assert from "node:assert/strict";
import {
  STAGE_COUNT as ROUND_STAGES, askNext, countBridges, createRound, explainMistake as explainRound, look as lookAround, sayNoWay, stamp, stepBack, turnBack,
} from "../src/game/puzzles/firstRound.js";
import {
  STAGE_COUNT as LAKE_STAGES, accuse as accuseBridge, createLake, declarePeace, explainMistake as explainLake, goBack, look as lookAcross, raiseFlag, startNext,
} from "../src/game/puzzles/twoPostmasters.js";
import {
  STAGE_COUNT as SHIFTS, call as callIn, createShift, explainMistake as explainShift, finishTelling, look as lookAlong, sayCircle, tell, write as writeNumber,
} from "../src/game/puzzles/afterYous.js";
import {
  STAGE_COUNT as LAKES_OF_RAFTS, arrange, ask as askUp, createIsles, explainMistake as explainRafts, isLetter, sayOneRaft, sayTwoRafts, tieUnder, wayUp, windUp,
} from "../src/game/puzzles/looseIsles.js";
import {
  STAGE_COUNT as ROPE_LAKES, askCaptains, captainsOf, createLake as createRopeLake, explainMistake as explainRope, isNeeded, joinAll, leave as leaveRope, look as lookAtRope, tie as tieRope,
} from "../src/game/puzzles/leastRope.js";
import { playRound } from "./helpers.js";

// ─── The First Round ─────────────────────────────────────────────────────────

const EVERY_MOVE = [
  (s) => lookAround(s, 1), (s) => lookAround(s, -1), (s) => stamp(s, s.stamps[s.at] + 1), (s) => stamp(s, s.stamps[s.at]),
  (s) => askNext(s, "first"), (s) => askNext(s, "last"), turnBack, stepBack, sayNoWay,
];
const lookAt = (state, isle) => {
  let next = state;
  while (next.picked !== isle) next = lookAround(next, 1);
  return next;
};

/** Breadth first: every neighbour without a stamp, then whoever has waited longest. */
function askInRings(state) {
  const { isles, at, stamps, address, line, phase } = state;
  if (phase === "returning") return stepBack(lookAt(state, isles[at].neighbours.find((i) => stamps[i] === stamps[at] - 1)));
  const found = isles[at].neighbours.find((i) => stamps[i] === null);
  if (found !== undefined) return stamp(lookAt(state, found), stamps[at] + 1);
  if (stamps[address] !== null) return turnBack(state);
  return line.length > 0 ? askNext(state, "first") : sayNoWay(state);
}

test("asking ring by ring always finds the shortest way, or proves that there is none", () => {
  for (let run = 0; run < 2000; run++) {
    const start = createRound(run % ROUND_STAGES);
    const counts = countBridges(start.isles);
    const end = playRound(start, askInRings);
    assert.equal(end.phase, "done");
    end.stamps.forEach((number, i) => assert.ok(number === null || number === counts[i]));
    if (counts[start.address] === null) assert.deepEqual(end.way, []);
    else assert.equal(end.way.length, counts[start.address] + 1);
  }
});

test("only the last isles have an address that no bridge leads to", () => {
  for (let run = 0; run < 400; run++) {
    const { stage, isles, address, bridges } = createRound(run % ROUND_STAGES);
    assert.equal(countBridges(isles)[address] === null, stage === ROUND_STAGES - 1);
    assert.equal(new Set(isles.map(({ column, row }) => `${column},${row}`)).size, isles.length);
    assert.ok(bridges.length >= countBridges(isles).filter((count) => count !== null).length, "the bridges must run in circles");
    assert.equal(new Set(isles.map(({ name }) => name)).size, isles.length);
  }
});

test("asking the newest island first goes wrong", () => {
  const newestFirst = (state) => (state.phase === "asking" && askInRings(state).at !== state.at && state.line.length > 0 && state.stamps[state.address] === null
    ? askNext(state, "last") : askInRings(state));
  let lost = 0;
  for (let run = 0; run < 400; run++) if (playRound(createRound(run % ROUND_STAGES), newestFirst).slip?.reason === "too-far") lost++;
  assert.ok(lost > 380, `${lost} of 400`);
});

test("every mistake on a round is explained by name", () => {
  const seen = new Set();
  for (let run = 0; run < 6000; run++) {
    const end = playRound(createRound(run % ROUND_STAGES), (state) => (Math.random() < 0.75 ? askInRings(state) : EVERY_MOVE[Math.floor(Math.random() * EVERY_MOVE.length)](state)));
    if (end.phase !== "lost") continue;
    seen.add(end.slip.reason);
    assert.ok(explainRound(end).includes(end.slip.isle === 0 ? "the office" : end.isles[end.slip.isle].name));
    assert.doesNotMatch(explainRound(end), /undefined|null/);
  }
  seen.delete("there-is-a-way"); // rare by chance, so it has a test of its own
  assert.deepEqual([...seen].sort(), ["forgotten", "long-way", "stamped-twice", "too-far", "wrong-number"]);
});

test("a stamped address is not out of reach, even when everybody has been asked", () => {
  let round = createRound(0);
  for (let isDone = false; !isDone;) {
    const { isles, at, stamps, line } = round;
    const isNew = isles[at].neighbours.some((i) => stamps[i] === null);
    isDone = !isNew && line.length === 0;
    if (isNew) {
      while (round.picked === null || stamps[round.picked] !== null) round = lookAround(round, 1);
      round = stamp(round, stamps[at] + 1);
    } else if (!isDone) round = askNext(round, "first");
  }
  const end = sayNoWay(round);
  assert.equal(end.slip.reason, "there-is-a-way");
  assert.ok(explainRound(end).startsWith(end.isles[end.address].name));
});

test("guessing does not find the way", () => {
  let wins = 0;
  for (let run = 0; run < 20000; run++) if (playRound(createRound(0), (state) => EVERY_MOVE[Math.floor(Math.random() * EVERY_MOVE.length)](state)).phase === "done") wins++;
  assert.equal(wins, 0);
});

test("nothing happens where nothing can", () => {
  const start = createRound(0);
  assert.equal(stamp(start, 1), start, "no neighbour in view");
  assert.equal(askNext(start, "first"), start, "nobody in line");
  assert.equal(turnBack(start), start, "the address has no stamp yet");
  assert.equal(stepBack(start), start);
  assert.equal(sayNoWay(stamp(lookAround(start, 1), 1)).phase, "asking", "somebody is in line");
});

test("the first round: after a stamp, looking goes on to the next neighbour", () => {
  let round = lookAround(createRound(0), 1);
  const [first, second] = round.isles[0].neighbours;
  assert.equal(round.picked, first);
  round = lookAround(stamp(round, 1), 1);
  assert.equal(round.picked, second);
  assert.match(explainRound(stamp(round, 3)), /This is the office/);
});

// ─── The Two Postmasters ─────────────────────────────────────────────────────

const EVERY_FLAG_MOVE = [
  (s) => lookAcross(s, 1), (s) => lookAcross(s, -1), (s) => raiseFlag(s, "red"), (s) => raiseFlag(s, "blue"), accuseBridge, goBack, startNext, declarePeace,
];
const lookTo = (state, isle) => {
  let next = state;
  while (next.picked !== isle) next = lookAcross(next, 1);
  return next;
};

/** Depth first: a neighbour without a flag, then a bridge that can't be right, then back along the string. */
function shareInTurns(state) {
  const { isles, at, flags, string } = state;
  if (flags[at] === null) return raiseFlag(state, Math.random() < 0.5 ? "red" : "blue");
  const same = isles[at].neighbours.find((i) => flags[i] === flags[at]);
  if (same !== undefined) return accuseBridge(lookTo(state, same));
  const bare = isles[at].neighbours.find((i) => flags[i] === null);
  if (bare !== undefined) return raiseFlag(lookTo(state, bare), flags[at] === "red" ? "blue" : "red");
  if (string.length > 1) return goBack(state);
  return flags.includes(null) ? startNext(state) : declarePeace(state);
}

/** Every way to hang the flags, one after the other. */
const canShareSomehow = ({ isles, bridges }) => Array.from({ length: 2 ** isles.length }, (_, way) => way)
  .some((way) => bridges.every(([a, b]) => ((way >> a) & 1) !== ((way >> b) & 1)));

test("one string and one walk share the islands, or prove that nobody can", () => {
  const verdicts = {};
  for (let run = 0; run < 1200; run++) {
    const start = createLake(run % LAKE_STAGES);
    const end = playRound(start, shareInTurns);
    assert.equal(end.phase, "done");
    assert.equal(end.badBridge === null, canShareSomehow(start), "the verdict must be right for every way to hang the flags");
    if (end.badBridge) assert.equal(end.flags[end.badBridge[0]], end.flags[end.badBridge[1]]);
    else assert.ok(end.bridges.every(([a, b]) => end.flags[a] && end.flags[b] && end.flags[a] !== end.flags[b]));
    (verdicts[start.stage] ??= new Set()).add(end.badBridge === null);
  }
  assert.deepEqual([...verdicts[0]], [true]);
  assert.deepEqual([...verdicts[1]], [false]);
  assert.equal(verdicts[2].size, 2, "in the fog, nobody can know the answer before");
  assert.equal(verdicts[3].size, 2);
});

test("the last lake is in two pieces, and any trouble is in the second", () => {
  for (let run = 0; run < 200; run++) {
    const start = createLake(3);
    const reached = new Set([0]);
    for (const i of reached) start.isles[i].neighbours.forEach((j) => reached.add(j));
    assert.equal(reached.size, 6);
    const end = playRound(start, shareInTurns);
    if (end.badBridge) assert.ok(end.badBridge.every((i) => i >= 6));
  }
});

test("every mistake with the flags is explained by name", () => {
  const seen = new Set();
  for (let run = 0; run < 6000; run++) {
    const end = playRound(createLake(run % LAKE_STAGES), (state) => (Math.random() < 0.8 ? shareInTurns(state) : EVERY_FLAG_MOVE[Math.floor(Math.random() * EVERY_FLAG_MOVE.length)](state)));
    if (end.phase !== "lost") continue;
    seen.add(end.slip.reason);
    assert.ok(explainLake(end).includes(end.isles[end.slip.isle].name));
    assert.doesNotMatch(explainLake(end), /undefined|null/);
  }
  assert.deepEqual([...seen].sort(), ["flagged-twice", "forgotten", "good-bridge", "not-asked", "overlooked", "same-colour"]);
});

test("guessing does not share the islands", () => {
  let wins = 0;
  for (let run = 0; run < 20000; run++) if (playRound(createLake(0), (state) => EVERY_FLAG_MOVE[Math.floor(Math.random() * EVERY_FLAG_MOVE.length)](state)).phase === "done") wins++;
  assert.equal(wins, 0);
});

test("looking goes on from the island the hero came back from", () => {
  let lake = raiseFlag(createLake(0), "red");
  const [first, second] = lake.isles[0].neighbours;
  assert.equal(lookAcross(createLake(0), 1).picked, null, "the first flag comes first");
  assert.equal(goBack(lake), lake, "there is no string yet");
  assert.equal(accuseBridge(lookAcross(lake, 1)).phase, "flagging", "nobody can accuse a bridge without a second flag");
  lake = lookAcross(lake, 1);
  assert.equal(lake.picked, first);
  assert.equal(lookAcross({ ...lake, picked: null, left: first }, 1).picked, second);
});

// ─── The After-Yous ──────────────────────────────────────────────────────────

const EVERY_CLERK_MOVE = [
  (s) => lookAlong(s, 1), (s) => lookAlong(s, -1), (s) => writeNumber(s, Math.floor(Math.random() * 4)), callIn, tell, finishTelling, sayCircle,
];

/** Topological order: count, call a zero, tell everybody who was waiting for them. */
function sendInTurns(state) {
  const { isles, at, numbers, told, order, phase } = state;
  if (phase === "counting") return writeNumber(state, isles[at].waitsFor.length);
  if (phase === "telling") {
    const untold = isles[at].lets.find((i) => !told.includes(i));
    if (untold === undefined) return finishTelling(state);
    let next = state;
    while (next.picked !== untold) next = lookAlong(next, 1);
    return tell(next);
  }
  if (!isles.some((_, i) => numbers[i] === 0 && !order.includes(i))) return sayCircle(state);
  return numbers[at] === 0 ? callIn(state) : lookAlong(state, 1);
}

/** Whether clerk `to` waits for clerk `from`, however many are in between. */
function isBehind({ isles }, from, to) {
  const reached = new Set(isles[from].lets);
  for (const i of reached) isles[i].lets.forEach((j) => reached.add(j));
  return reached.has(to);
}

test("calling whoever has a zero gets everybody in, or proves that the rest wait for each other", () => {
  const verdicts = {};
  for (let run = 0; run < 1200; run++) {
    const start = createShift(run % SHIFTS);
    const end = playRound(start, sendInTurns);
    assert.equal(end.phase, "done");
    end.bridges.forEach(([a, b]) => assert.ok(!end.order.includes(b) || (end.order.includes(a) && end.order.indexOf(a) < end.order.indexOf(b)), "nobody goes in before somebody they wait for"));
    const inCircle = start.isles.flatMap((_, i) => (isBehind(start, i, i) ? [i] : []));
    start.isles.forEach((_, i) => assert.equal(!end.order.includes(i), inCircle.some((j) => i === j || isBehind(start, j, i)), "only a circle can keep somebody out"));
    const isTied = (i) => inCircle.some((j) => i === j || isBehind(start, j, i)) && inCircle.some((j) => i === j || isBehind(start, i, j));
    assert.deepEqual(end.circle, start.isles.flatMap((_, i) => (isTied(i) ? [i] : [])), "the red ribbons show the circle, and nobody who only stands behind it");
    (verdicts[start.stage] ??= new Set()).add(end.circle.length > 0);
  }
  assert.deepEqual([...verdicts[0], ...verdicts[1]], [false, false]);
  assert.equal(verdicts[2].size, 2, "in the fog, nobody can know the answer before");
  assert.deepEqual([...verdicts[3]], [true]);
});

test("every mistake with the clerks is explained by name", () => {
  const seen = new Set();
  for (let run = 0; run < 6000; run++) {
    const end = playRound(createShift(run % SHIFTS), (state) => (Math.random() < 0.85 ? sendInTurns(state) : EVERY_CLERK_MOVE[Math.floor(Math.random() * EVERY_CLERK_MOVE.length)](state)));
    if (end.phase !== "lost") continue;
    seen.add(end.slip.reason);
    assert.ok(explainShift(end).includes(end.isles[end.slip.isle].name));
    assert.doesNotMatch(explainShift(end), /undefined|null/);
  }
  assert.deepEqual([...seen].sort(), ["not-a-circle", "not-told", "still-waiting", "told-twice", "wrong-number"]);
});

test("guessing does not get the clerks in", () => {
  let wins = 0;
  for (let run = 0; run < 20000; run++) if (playRound(createShift(0), (state) => EVERY_CLERK_MOVE[Math.floor(Math.random() * EVERY_CLERK_MOVE.length)](state)).phase === "done") wins++;
  assert.equal(wins, 0);
});

test("calling the clerks from the list goes wrong", () => {
  const fromTheTop = (state) => (state.phase === "calling" ? callIn({ ...state, at: state.isles.findIndex((_, i) => !state.order.includes(i)) }) : sendInTurns(state));
  let lost = 0;
  for (let run = 0; run < 400; run++) if (playRound(createShift(run % SHIFTS), fromTheTop).slip?.reason === "still-waiting") lost++;
  assert.ok(lost > 380, `${lost} of 400`);
});

// ─── The Loose Isles ─────────────────────────────────────────────────────────

const EVERY_RAFT_MOVE = [
  (s) => askUp(s, 0), (s) => askUp(s, 1), (s) => tieUnder(s, 0), (s) => tieUnder(s, 1), sayOneRaft, sayTwoRafts, windUp,
];

/** Union-Find: ask up to both captains, wind up, and tie the smaller raft under the larger. */
function findCaptains(state, { isWinding = true, isSmallUnder = true } = {}) {
  const { above, sizes, trails } = state;
  for (const side of [0, 1]) if (above[trails[side].at(-1)] !== null) return askUp(state, side);
  const wound = isWinding ? windUp(state) : state;
  if (wound !== state) return wound;
  const [a, b] = trails.map((trail) => trail.at(-1));
  if (a === b) return sayOneRaft(state);
  if (isLetter(state)) return sayTwoRafts(state);
  return tieUnder(state, !isSmallUnder || sizes[a] <= sizes[b] ? 0 : 1);
}

test("asking up to both captains gets every errand right, and no way up gets long", () => {
  const verdicts = {};
  for (let run = 0; run < 1200; run++) {
    const start = createIsles(run % LAKES_OF_RAFTS);
    const groups = start.isles.map((_, i) => wayUp(start.above, i).at(-1)); // an answer that needs no captains
    let winds = 0;
    const end = playRound(start, (state) => {
      const next = findCaptains(state);
      const [a, b] = state.pair;
      if (next.errand !== state.errand || next.phase === "done") {
        const [groupA, groupB] = [groups[a], groups[b]];
        const isOne = groupA === groupB;
        if (isLetter(state)) (verdicts[state.stage] ??= new Set()).add(isOne);
        else groups.forEach((group, i) => { if (group === groupA) groups[i] = groupB; });
        assert.equal(state.trails[0].at(-1) === state.trails[1].at(-1), isOne);
      } else if (next.trails.flat().length < state.trails.flat().length) winds++;
      return next;
    });
    assert.equal(end.phase, "done");
    end.isles.forEach((_, i) => end.isles.forEach((__, j) => assert.equal(wayUp(end.above, i).at(-1) === wayUp(end.above, j).at(-1), groups[i] === groups[j])));
    end.above.forEach((over, i) => over === null && assert.equal(end.sizes[i], groups.filter((group) => group === groups[i]).length, "a captain knows how many there are"));
    assert.ok(end.longest <= Math.floor(Math.log2(end.isles.length)), `${end.longest} ropes for ${end.isles.length} islands`);
    if (start.canWind) assert.ok(winds > 0, "the last lake can't be done without winding up");
  }
  for (const stage of [2, 3]) assert.equal(verdicts[stage].size, 2, "a letter may go either way");
});

test("every mistake with the rafts is explained by name", () => {
  const seen = new Set();
  for (let run = 0; run < 6000; run++) {
    const end = playRound(createIsles(run % LAKES_OF_RAFTS), (state) => (Math.random() < 0.85 ? findCaptains(state) : EVERY_RAFT_MOVE[Math.floor(Math.random() * EVERY_RAFT_MOVE.length)](state)));
    if (end.phase !== "lost") continue;
    seen.add(end.slip.reason);
    assert.ok(explainRafts(end).includes(end.isles[end.slip.isle].name));
    assert.doesNotMatch(explainRafts(end), /undefined|null/);
  }
  assert.deepEqual([...seen].sort(), ["larger-under", "left-hanging", "not-asked", "not-captain", "one-raft", "two-captains"]);
});

test("guessing does not get past the captains", () => {
  const guess = (state) => EVERY_RAFT_MOVE[Math.floor(Math.random() * EVERY_RAFT_MOVE.length)](state);
  const countWins = (stage) => Array.from({ length: 10000 }, () => playRound(createIsles(stage), guess)).filter(({ phase }) => phase === "done").length;
  const wins = Array.from({ length: LAKES_OF_RAFTS }, (_, stage) => countWins(stage));
  assert.ok(wins[0] < 100, `${wins} of 10000`);
  assert.ok(wins.slice(1).every((count) => count < 20), `${wins} of 10000`);
});

test("leaving out either rule loses the lake", () => {
  const countLost = (stage, habits) => Array.from({ length: 400 }, () => playRound(createIsles(stage), (state) => findCaptains(state, habits))).filter(({ phase }) => phase === "lost").length;
  assert.ok(countLost(1, { isSmallUnder: false }) > 300, "tying the first under the second, whatever their size");
  assert.equal(countLost(3, { isWinding: false }), 400, "never winding up");
});

test("every raft is drawn with its captain on top, and no two islands in one place", () => {
  for (let run = 0; run < 400; run++) {
    const { above, isles } = playRound(createIsles(run % LAKES_OF_RAFTS), (state) => (Math.random() < 0.05 ? { ...state, phase: "lost" } : findCaptains(state)));
    const { places, columns } = arrange({ above });
    assert.equal(new Set(places.map(({ column, row }) => `${column},${row}`)).size, isles.length);
    places.forEach(({ column, row }, i) => {
      assert.ok(column >= 0 && column < columns);
      assert.equal(row, above[i] === null ? 0 : places[above[i]].row + 1);
    });
  }
});

// ─── The Least Rope ─────────────────────────────────────────────────────

const EVERY_ROPE_MOVE = [(s) => lookAtRope(s, -1), (s) => lookAtRope(s, 1), askCaptains, tieRope, leaveRope];
const openRopes = ({ ropes, fates }) => ropes.map((rope, i) => ({ ...rope, i })).filter(({ i }) => fates[i] === null);
const shortest = (ropes) => ropes.reduce((best, rope) => (rope.length < best.length ? rope : best));

/** Looks to the right until the rope is found, as a player would. */
function goToRope(state, wanted) {
  let next = state;
  while (next.current !== wanted) next = lookAtRope(next, 1);
  return next;
}

/** Kruskal: the shortest rope that is left. Tie it, unless both ends have the same captain. */
function tieShortestFirst(state) {
  const next = askCaptains(goToRope(state, shortest(openRopes(state)).i));
  const [first, second] = captainsOf(next);
  return first === second ? leaveRope(next) : tieRope(next);
}

/** The least rope that joins everybody, found by trying every choice of ropes. */
function leastByTryingAll({ isles, ropes }) {
  let least = Infinity;
  for (let choice = 0; choice < 2 ** ropes.length; choice++) {
    const chosen = ropes.filter((_, i) => (choice >> i) & 1);
    const total = chosen.reduce((sum, { length }) => sum + length, 0);
    if (chosen.length !== isles.length - 1 || total >= least) continue;
    const seen = new Set([0]);
    for (const isle of seen) chosen.forEach(({ a, b }) => { if (a === isle) seen.add(b); if (b === isle) seen.add(a); });
    if (seen.size === isles.length) least = total;
  }
  return least;
}

test("the shortest rope that joins two rafts is always right, and uses up the roll exactly", () => {
  for (let run = 0; run < 600; run++) {
    const start = createRopeLake(run % ROPE_LAKES);
    const end = playRound(start, tieShortestFirst);
    assert.equal(end.phase, "done");
    assert.equal(end.roll, 0);
    assert.ok(end.fates.includes("left"), "some ropes only go round in a circle");
    assert.deepEqual(joinAll(start).fates.map((fate) => fate === "tied"), end.fates.map((fate) => fate === "tied"));
  }
  for (let run = 0; run < 60; run++) {
    const lake = createRopeLake(run % 2);
    assert.equal(lake.roll, leastByTryingAll(lake), "no choice of ropes needs less than the roll");
  }
});

test("growing one raft by its shortest rope is right too", () => {
  for (let run = 0; run < 300; run++) {
    const end = playRound(createRopeLake(run % ROPE_LAKES), (state) => {
      const home = captainsOf({ ...state, ropes: [{ a: 0, b: 0 }], current: 0 })[0];
      const leaving = openRopes(state).filter((rope) => captainsOf(state, rope).filter((captain) => captain === home).length === 1);
      return tieRope(goToRope(state, shortest(leaving).i));
    });
    assert.equal(end.phase, "done");
  }
});

test("the golden rope is of no use, until the island with the cup", () => {
  for (let run = 0; run < 400; run++) {
    const { ropes, stage, cup, isles } = createRopeLake(run % ROPE_LAKES);
    const golden = ropes.find(({ isGolden }) => isGolden);
    assert.equal(golden.length, Math.max(...ropes.map(({ length }) => length)));
    assert.equal(new Set(ropes.map(({ length }) => length)).size, ropes.length);
    assert.equal(isNeeded(ropes, golden), stage === ROPE_LAKES - 1);
    if (stage < ROPE_LAKES - 1) assert.equal(cup, null);
    else {
      assert.ok([golden.a, golden.b].includes(cup));
      assert.equal(ropes.filter(({ a, b }) => a === cup || b === cup).length, 1);
      assert.equal(isles[cup].name, "Cup");
    }
  }
});

test("every mistake with the last roll is explained, and the shortage is true", () => {
  const seen = new Set();
  for (let run = 0; run < 4000; run++) {
    const end = playRound(createRopeLake(run % ROPE_LAKES), (state) => (Math.random() < 0.7 ? tieShortestFirst(state) : EVERY_ROPE_MOVE[Math.floor(Math.random() * EVERY_ROPE_MOVE.length)](state)));
    if (end.phase !== "lost") continue;
    seen.add(end.slip.reason);
    assert.doesNotMatch(explainRope(end), /undefined|null|NaN/);
    if (end.slip.reason !== "too-long") continue;
    // The best that can be done with this rope: put it first, and go on as always
    const wrong = end.ropes[end.current];
    const others = end.ropes.map((rope, i) => (i === end.current ? { ...rope, length: 0 } : rope));
    const total = others.filter((rope) => isNeeded(others, rope)).reduce((sum, { length }) => sum + length, wrong.length);
    const least = end.ropes.filter((rope) => isNeeded(end.ropes, rope)).reduce((sum, { length }) => sum + length, 0);
    assert.equal(total - least, wrong.length - end.slip.enough);
  }
  assert.deepEqual([...seen].sort(), ["circle", "too-long", "two-rafts"]);
});

test("neither guessing nor the cheapest ropes alone get everybody joined", () => {
  const guess = (state) => EVERY_ROPE_MOVE[Math.floor(Math.random() * EVERY_ROPE_MOVE.length)](state);
  const wins = Array.from({ length: ROPE_LAKES }, (_, stage) => Array.from({ length: 3000 }, () => playRound(createRopeLake(stage), guess)).filter(({ phase }) => phase === "done").length);
  assert.ok(wins[0] < 60 && wins.slice(1).every((count) => count < 15), `${wins} of 3000`);
  for (let run = 0; run < 200; run++) {
    const end = playRound(createRopeLake(run % ROPE_LAKES), (state) => tieRope(goToRope(state, shortest(openRopes(state)).i)));
    assert.equal(end.slip?.reason, "circle", "without the captains, the cheapest rope is a circle sooner or later");
  }
});
