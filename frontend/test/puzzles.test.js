import { test } from "node:test";
import assert from "node:assert/strict";
import { createBinaryTrial, readStone, MAX_LOOKS, STONE_COUNT } from "../src/game/puzzles/binaryTrial.js";
import {
  createCrossing, submitTotal, plantLantern, slideWard, cross, isLastStretch, stretchTotal,
} from "../src/game/puzzles/mistCorridor.js";
import { createResonancePuzzle, currentSum, findPairs, movePointer, canMove } from "../src/game/puzzles/resonancePuzzle.js";
import {
  CRATER_COUNT, MAX_NUMBER, createField, runningTotals, strikeTotal, currentStrike,
  carve, walk, look, answerStrike,
} from "../src/game/puzzles/artilleryField.js";
import {
  createWall, assignShots, countShots, knownRange, testStrength, submitCount, fire,
} from "../src/game/puzzles/siegeWall.js";
import {
  HALL_COUNT, createChain, follow, move, speak, explainMistake as explainWhisper,
} from "../src/game/puzzles/whisperChain.js";
import { STAGE_COUNT, createPathState, isAtWall, walk as walkRooms, claim } from "../src/game/puzzles/circlingHall.js";
import {
  STAGE_COUNT as ARGUMENT_COUNT, createArgument, currentWord, put, take, stop, agree, explainMistake as explainArgument,
} from "../src/game/puzzles/lastWords.js";
import { STAGE_COUNT as LINE_COUNT, createLine, isArrival, place, serve, pour } from "../src/game/puzzles/waitingHall.js";
import { STAGE_COUNT as WELL_COUNT, createRow, stopVoice, addVoice } from "../src/game/puzzles/theWell.js";
import { STAGE_COUNT as MAZE_COUNT, createMaze, goDown, goUp, light } from "../src/game/puzzles/rootMaze.js";
import { STAGE_COUNT as LANTERN_STAGES, createLanterns, lightNext, pick, putInLine } from "../src/game/puzzles/lanternTree.js";
import { BIRD_COUNT, STAGE_COUNT as NEST_STAGES, accuse, createNests, explainMistake as explainNests, fits, goDown as flyDown, goUp as flyUp, limitsAt } from "../src/game/puzzles/nestingTree.js";
import { BOTH, STAGE_COUNT as PATH_STAGES, answer, createPaths, explainMistake as explainPaths, meetingPlace, point, walk as followTrail, whatItHears, whoIsHere } from "../src/game/puzzles/twoPaths.js";
import {
  LEAST_URGENT, STAGE_COUNT as LETTER_STAGES, createLetters, explainMistake as explainLetters, stay, swap, takeNext, waysOut,
} from "../src/game/puzzles/lastLetters.js";
import {
  STAGE_COUNT as ROUND_STAGES, askNext, countBridges, createRound, explainMistake as explainRound, look as lookAround, sayNoWay, stamp, stepBack, turnBack,
} from "../src/game/puzzles/firstRound.js";
import { STAGE_COUNT as LAKE_STAGES, accuse as accuseBridge, createLake, declarePeace, explainMistake as explainLake, goBack, look as lookAcross, raiseFlag, startNext } from "../src/game/puzzles/twoPostmasters.js";
import { STAGE_COUNT as SHIFTS, call as callIn, createShift, explainMistake as explainShift, finishTelling, look as lookAlong, sayCircle, tell, write as writeNumber } from "../src/game/puzzles/afterYous.js";
import { STAGE_COUNT as LAKES_OF_RAFTS, arrange, ask as askUp, createIsles, explainMistake as explainRafts, isLetter, sayOneRaft, sayTwoRafts, tieUnder, wayUp, windUp } from "../src/game/puzzles/looseIsles.js";
import { STAGE_COUNT as ROPE_LAKES, askCaptains, captainsOf, createLake as createRopeLake, explainMistake as explainRope, isNeeded, joinAll, leave as leaveRope, look as lookAtRope, tie as tieRope } from "../src/game/puzzles/leastRope.js";
import {
  STAGE_COUNT as TOLL_MAPS, cheapestOf, closeTown, createRoads, explainMistake as explainToll, goTo as goToTown,
  look as lookDownRoads, offerFor, priceOf as tollOf, write as writePrice,
} from "../src/game/puzzles/tollGates.js";
import {
  CIRCLE_PAYS, STAGE_COUNT as BOARDS, callCircle, circleIn, createRoads as createGenerousRoads, explainMistake as explainBoard,
  finish as finishBoard, goRound as goRoundAgain, isCheaper as isRoadCheaper, leave as leaveBoard, pricesOfTheGoat, write as writeBoard,
} from "../src/game/puzzles/generousRoad.js";
import {
  NO_NAME, STAGE_COUNT as WALLS, cheaperPairs, createTable, explainMistake as explainWall, finished, isCheaper as isPairCheaper, look as lookOnWall, openNext, partsOf, write as writeOnWall,
} from "../src/game/puzzles/tableOfTowns.js";
import { RANK_COUNT, createRank, strongestLines, chooseLine, marchOn, explainMistake } from "../src/game/puzzles/fallenArmy.js";

const isSorted = (marks) => {
  const known = marks.map((m, i) => [m, i]).filter(([m]) => m !== null);
  return known.every(([m, i], k) => k === 0 || m - known[k - 1][0] >= i - known[k - 1][1]);
};

test("binary trial: halving always wins on the fourth look", () => {
  for (let run = 0; run < 2000; run++) {
    let trial = createBinaryTrial();
    let low = 0, high = STONE_COUNT - 1, looks = 0;
    while (trial.status === "active") {
      const mid = (low + high) >> 1; // plays only from what the player can see
      trial = readStone(trial, mid);
      looks++;
      if (trial.marks[mid] < trial.target) low = mid + 1;
      else high = mid - 1;
    }
    assert.equal(trial.status, "won");
    assert.equal(looks, MAX_LOOKS);
    assert.ok(isSorted(trial.marks));
  }
});

test("binary trial: scanning in order or guessing never wins, and marks stay sorted", () => {
  for (let run = 0; run < 2000; run++) {
    let scan = createBinaryTrial();
    for (let i = 0; i < MAX_LOOKS; i++) scan = readStone(scan, i);
    assert.equal(scan.status, "lost");

    let guess = createBinaryTrial();
    const picks = [];
    while (guess.status === "active") {
      const i = Math.floor(Math.random() * STONE_COUNT);
      if (guess.marks[i] === null) picks.push(i);
      guess = readStone(guess, i);
    }
    assert.ok(isSorted(guess.marks));
    if (picks[0] !== 7) assert.equal(guess.status, "lost");
  }
});

test("binary trial: rereading a stone costs nothing", () => {
  const once = readStone(createBinaryTrial(), 3);
  assert.equal(readStone(once, 3), once);
});

test("resonance: one answer, reached by the two-pointer rule without mistakes", () => {
  for (let run = 0; run < 2000; run++) {
    let puzzle = createResonancePuzzle();
    assert.equal(findPairs(puzzle.frequencies, puzzle.target).length, 1);
    let moves = 0;
    while (currentSum(puzzle) !== puzzle.target) {
      assert.ok(canMove(puzzle));
      puzzle = movePointer(puzzle, currentSum(puzzle) < puzzle.target ? "left" : "right");
      moves++;
    }
    assert.ok(moves >= 3);
    assert.equal(puzzle.mistake, null);
  }
});

test("resonance: the first wrong move is remembered", () => {
  const puzzle = { frequencies: [1, 2, 3, 4], target: 7, leftIndex: 0, rightIndex: 3, mistake: null };
  assert.deepEqual(movePointer(puzzle, "right").mistake, { sum: 5, side: "right", matched: false });
});

const playCrossing = (state, shouldPlant) => {
  let total = 0;
  let best = Infinity;
  while (state.phase !== "crossed" && state.phase !== "broken") {
    const { mist, start } = state;
    // Uses only the slab that left and the slab that arrived
    total = start === 0 ? mist[0] + mist[1] + mist[2] : total - mist[start - 1] + mist[start + 2];
    state = submitTotal(state, total);
    if (shouldPlant(total, best)) state = plantLantern(state);
    best = Math.min(best, total);
    state = isLastStretch(state) ? cross(state) : slideWard(state);
  }
  return state;
};

test("mist: sliding the total and keeping the smallest always crosses", () => {
  for (let run = 0; run < 2000; run++) {
    assert.equal(playCrossing(createCrossing(), (t, best) => t < best).phase, "crossed");
  }
});

test("mist: right totals are not enough if the lantern is never moved, or always moved", () => {
  for (let run = 0; run < 2000; run++) {
    assert.equal(playCrossing(createCrossing(), () => false).phase, "broken");
  }
  const early = { ...createCrossing(), mist: [9, 8, 7, 1, 1, 2, 9, 9, 8] };
  assert.equal(playCrossing(early, () => true).mistake, "lantern");
});

test("mist: each kind of slip is named, and the second breaks the ward", () => {
  const base = { ...createCrossing(), mist: [4, 2, 7, 1, 9, 3, 5, 6, 8] };
  const second = slideWard(submitTotal(base, 13));
  assert.equal(submitTotal(second, 14).mistake, "kept-leaving");
  assert.equal(submitTotal(second, 9).mistake, "ignored-entering");
  assert.equal(submitTotal(second, 13).mistake, "unchanged");
  assert.equal(submitTotal(second, 16).mistake, "reversed");
  assert.equal(submitTotal(second, 99).phase, "total");
  assert.equal(submitTotal(submitTotal(second, 99), 99).phase, "broken");
  assert.equal(submitTotal(second, 10).phase, "decide");
});

test("mist: the ward cannot move before the total is right, or cross early", () => {
  const state = createCrossing();
  assert.equal(slideWard(state), state);
  const measured = submitTotal(state, stretchTotal(state.mist, 0));
  assert.equal(cross(measured), measured);
});

const carveAll = (state, numbers) => numbers.reduce(carve, state);
const walkTo = (state, stump) => {
  while (state.position !== stump) state = walk(state, Math.sign(stump - state.position));
  return look(state);
};

test("artillery: running totals answer every strike with two looks", () => {
  for (let run = 0; run < 2000; run++) {
    let state = createField(run % 2);
    const totals = runningTotals(state.damage);
    assert.ok(totals.every((total) => total >= 0 && total <= MAX_NUMBER));
    state = carveAll(state, totals);
    while (state.phase === "strike") {
      const { from, to } = currentStrike(state);
      state = walkTo(walkTo(state, from - 1), to);
      assert.equal(state.looks.length, 2);
      state = answerStrike(state, state.stumps[to] - state.stumps[from - 1]);
    }
    assert.equal(state.phase, "held");
  }
});

test("artillery: other habits of carving cannot answer every strike", () => {
  // Each stump is described by the craters it adds up, so luck plays no part
  const covers = (from, to) => Array.from({ length: CRATER_COUNT }, (_, i) => Number(i + 1 >= from && i + 1 <= to));
  const blocks = (size) => Array.from({ length: CRATER_COUNT + 1 }, (_, stump) => covers(stump - size + 1, stump));
  const canAnswer = (stumps, { from, to }) => {
    const wanted = covers(from, to).join();
    return stumps.some((a) => a.join() === wanted || stumps.some((b) =>
      a.map((n, i) => n + b[i]).join() === wanted || a.map((n, i) => n - b[i]).join() === wanted));
  };

  for (let run = 0; run < 1000; run++) {
    const { strikes } = createField(run % 2);
    assert.ok(strikes.every((strike) => canAnswer(blocks(CRATER_COUNT), strike)), "running totals");
    for (const size of [1, 2, 3, 4]) {
      assert.ok(!strikes.every((strike) => canAnswer(blocks(size), strike)), `last ${size} craters`);
    }
    // Two digits can hold two craters, so two looks show four at most
    assert.ok(strikes.some(({ from, to }) => to - from + 1 >= 5));
  }
});

test("artillery: each kind of slip is named, and the second breaks the shield", () => {
  const field = { ...createField(), damage: [3, 1, 4, 2, 5, 9, 2, 6], strikes: [{ from: 3, to: 7 }] };
  const totals = runningTotals(field.damage);
  const right = strikeTotal(field.damage, field.strikes[0]);
  const good = carveAll(field, totals);
  const slip = (state, answer) => answerStrike(state, answer).mistake;

  assert.equal(slip(good, totals[7] - totals[3]), "first-crater-lost");
  assert.equal(slip(good, totals[6] - totals[2]), "last-crater-lost");
  assert.equal(slip(good, totals[7] + totals[2]), "added");
  assert.equal(slip(good, totals[7]), "from-the-beginning");
  assert.equal(slip(good, right + 1), "arithmetic");
  assert.equal(slip(carveAll(field, [0, ...field.damage]), 1), "single-values");
  assert.equal(slip(carveAll(field, Array(9).fill(7)), 1), "no-system");
  assert.equal(slip(carveAll(field, totals.with(4, 50)), 1), "carving");
  assert.equal(answerStrike(answerStrike(good, 0), 0).phase, "broken");
  assert.equal(answerStrike(answerStrike(good, 0), right).phase, "held");
});

test("artillery: no third look, and no walking before the field is carved", () => {
  const field = createField();
  assert.equal(walk(field, 1), field);
  let state = carveAll(field, runningTotals(field.damage));
  state = walkTo(walkTo(state, 1), 4);
  assert.deepEqual(walkTo(state, 6).looks, [1, 4]);
});

/** Plays a wall: `choose` picks each strength to test from what is known. */
const besiege = (state, choose) => {
  while (state.phase === "aim" && state.testsLeft > 0) {
    const { weak, enough } = knownRange(state);
    if (enough - weak === 1) break;
    state = testStrength(state, choose(weak, enough));
    if (state.phase === "count") state = submitCount(state, countShots(state.stones, state.counting));
  }
  return fire(state, knownRange(state).enough);
};

test("siege: halving the range always opens the wall", () => {
  for (let run = 0; run < 2000; run++) {
    const state = besiege(createWall(run % 2), (weak, enough) => Math.floor((weak + enough) / 2));
    assert.equal(state.phase, "opened");
  }
});

test("siege: trying strengths one by one rarely does", () => {
  for (const wall of [0, 1]) {
    let opened = 0;
    for (let run = 0; run < 1000; run++) {
      if (besiege(createWall(wall), (weak) => weak + 1).phase === "opened") opened++;
      if (besiege(createWall(wall), (_, enough) => enough - 1).phase === "opened") opened++;
    }
    assert.ok(opened < 700, `wall ${wall + 1}: ${opened} of 2000`);
  }
});

test("siege: a shot takes whole stones, in order", () => {
  assert.deepEqual(assignShots([4, 3, 5, 2, 2, 6], 9), [1, 1, 2, 2, 2, 3]);
  assert.equal(assignShots([4, 3, 5], 4), null);
  assert.equal(countShots([4, 3, 5], 4), Infinity);
});

test("siege: each kind of slip is named", () => {
  const wall = { ...createWall(), stones: [5, 5, 5, 5, 5, 5], shots: 3 }; // weakest: 10
  const counting = testStrength(wall, 8);
  assert.equal(countShots(wall.stones, 8), 6);
  assert.equal(submitCount(counting, 4).mistake, "divided");
  assert.equal(submitCount(counting, 5).mistake, "miscount");
  assert.equal(submitCount(submitCount(counting, 5), 5).phase, "lost");

  const seen = (...strengths) => ({ ...wall, tested: strengths.map((s) => ({ strength: s, isEnough: s >= 10 })) });
  assert.equal(fire(seen(8, 12), 7).mistake, "known-weak");
  assert.equal(fire(seen(8, 12), 13).mistake, "known-stronger");
  assert.equal(fire(seen(8, 12), 9).mistake, "too-weak");
  assert.equal(fire(seen(8, 12), 11).mistake, "too-strong");
  assert.equal(fire(seen(5, 6, 7), 8).mistake, "one-by-one");
  assert.equal(fire(seen(8, 12), 10).phase, "opened");
});

test("siege: a stone too heavy to move needs no counting, and repeats cost nothing", () => {
  const wall = { ...createWall(), stones: [5, 5, 5, 5, 5, 5], shots: 3 };
  const tested = testStrength(wall, 3);
  assert.deepEqual(tested.tested, [{ strength: 3, isEnough: false }]);
  assert.equal(testStrength(tested, 3), tested);
  assert.equal(testStrength(wall, 16), wall);
});

/** Walks a rank. Both choices see only what the player can: this soldier, their line and the banner. */
const command = (state, isKept, isPlanting) => {
  while (state.phase === "choose" || state.phase === "banner") {
    state = state.phase === "choose"
      ? chooseLine(state, isKept(state.line, state.strengths[state.index]))
      : marchOn(state, isPlanting(state.line, state.banner?.strength ?? -Infinity, state));
  }
  return state;
};
const isHelpful = (line) => line > 0;
const isBest = (line, best) => line > best;

test("army: carrying the line and the best one always holds the rank", () => {
  for (let run = 0; run < 3000; run++) {
    const state = command(createRank(run % RANK_COUNT), isHelpful, isBest);
    assert.equal(state.phase, "held");
    assert.equal(state.slip, null);
  }
});

test("army: every shortcut fails on the first two ranks", () => {
  const shortcuts = {
    "never letting go": [() => true, isBest],
    "starting again at every weak soldier": [(_, soldier) => soldier > 0, isBest],
    "standing alone": [() => false, isBest],
    "planting on the last line": [isHelpful, () => true],
    "planting whenever the line grows": [isHelpful, (_line, _best, s) => s.strengths[s.index] > 0],
    "planting once": [isHelpful, (line, best) => best === -Infinity && line > 0],
  };
  for (const [name, [isKept, isPlanting]] of Object.entries(shortcuts)) {
    let held = 0;
    for (let run = 0; run < 1000; run++) {
      if (command(createRank(run % 2), isKept, isPlanting).phase === "held") held++;
    }
    // Planting once can be right by luck, when the line then never beats itself
    assert.ok(held === 0 || (name === "planting once" && held < 200), `${name}: ${held} of 1000`);
  }
});

test("army: guessing rarely holds a rank", () => {
  const toss = () => Math.random() < 0.5;
  for (const [rank, limit] of [[0, 150], [1, 100], [2, 350]]) {
    let held = 0;
    for (let run = 0; run < 1000; run++) if (command(createRank(rank), toss, toss).phase === "held") held++;
    assert.ok(held < limit, `rank ${rank + 1}: ${held} of 1000`);
  }
});

test("army: in the last rank everyone is weak, and someone must still be chosen", () => {
  for (let run = 0; run < 500; run++) {
    const rank = createRank(2);
    assert.ok(rank.strengths.every((s) => s < 0));
    assert.equal(strongestLines(rank.strengths)[0].strength, Math.max(...rank.strengths));
    const nobody = command(rank, isHelpful, (line) => line > 0);
    assert.equal(nobody.phase, "lost");
    assert.equal(nobody.banner, null);
    assert.match(explainMistake(nobody), /nowhere/);
  }
});

test("army: a lost rank always has a reason, and each kind is named", () => {
  const toss = () => Math.random() < 0.5;
  for (let run = 0; run < 3000; run++) {
    const state = command(createRank(run % RANK_COUNT), toss, toss);
    if (state.phase !== "lost") continue;
    assert.ok(!state.banner || state.slip);
    assert.ok(!/undefined|NaN|Infinity/.test(explainMistake(state)));
  }
  const rank = { ...createRank(0), strengths: [-3, 4, -1, 5, -7, 2], line: -3 };
  const kind = (...args) => command(rank, ...args).slip.kind;
  assert.equal(kind(() => true, isBest), "dragged");
  assert.equal(kind((line, soldier) => line > 0 && soldier > 0, isBest), "dropped");
  assert.equal(kind(isHelpful, () => true), "lowered");
  assert.equal(kind(isHelpful, () => false), "missed");
});

const ROUTINE = ["right", "turn", "left", "step"];
const permutations = (list) =>
  list.length < 2 ? [list] : list.flatMap((item, i) => permutations(list.toSpliced(i, 1)).map((rest) => [item, ...rest]));
const turnAll = (chain, routine) => {
  for (let i = 0; i < chain.words.length; i++) chain = routine.reduce(move, chain);
  return speak(chain);
};

test("whispers: hold, turn, follow, step reverses both halls within the candle", () => {
  for (let hall = 0; hall < HALL_COUNT; hall++) {
    const chain = turnAll(createChain(hall), ROUTINE);
    assert.equal(chain.phase, "spoken");
    assert.equal(chain.here, null);
    const { path } = follow(chain.next, chain.left);
    assert.deepEqual(path.map((i) => chain.words[i]), [...chain.words].reverse());
  }
});

test("whispers: of the 24 orders, only one works, and every other has a reason", () => {
  const working = [];
  for (const routine of permutations(ROUTINE)) {
    const chain = turnAll(createChain(0), routine);
    if (chain.phase === "spoken") working.push(routine.join());
    else assert.ok(!/undefined|NaN|null/.test(explainWhisper(chain)), routine.join());
  }
  assert.deepEqual(working, [ROUTINE.join()]);
});

test("whispers: pressing at random does not work", () => {
  for (let run = 0; run < 2000; run++) {
    let chain = createChain(run % HALL_COUNT);
    for (let i = 0; i < 60 && chain.phase === "turning"; i++) chain = move(chain, ROUTINE[Math.floor(Math.random() * 4)]);
    assert.notEqual(speak(chain).phase, "spoken");
  }
});

test("whispers: each kind of slip is what would happen in code", () => {
  const after = (...moves) => moves.reduce(move, createChain(0));
  assert.deepEqual(after("turn").slip, { kind: "turn", statue: 0, lost: [1, 2, 3, 4] });
  assert.equal(after("right", "turn", "right").slip.kind, "right");
  assert.equal(after("right", "turn", "step").slip.kind, "step");
  assert.equal(after("right", "left", "turn").slip.kind, "loop");
  assert.equal(speak(after("right", "turn", "left", "step")).slip.kind, "early");
});

test("whispers: a move that changes nothing is free, and one too many puts out the candle", () => {
  const dark = createChain(1);
  assert.equal(move(dark, "step").phase, "lost"); // no one is in the right hand yet
  const held = move(dark, "right");
  assert.equal(move(held, "right"), held);
  const spent = { ...held, stepsLeft: 0 };
  assert.equal(move(spent, "left").slip.kind, "dark");
});

const walkUntil = (state, name, isDone) => {
  for (let i = 0; i < 40 && state.phase === "walking" && !isDone(state); i++) state = walkRooms(state, name);
  return state;
};

test("circling hall: one room and two rooms settles every path", () => {
  for (let run = 0; run < 3000; run++) {
    const stage = run % STAGE_COUNT;
    let state = createPathState(stage);
    state = walkUntil(state, "double", (s) => s.meetings > 0 || isAtWall(s));
    if (state.goal === "decide") {
      assert.equal(claim(state, state.path.loop > 0 ? "circle" : "end").phase, "solved");
      assert.equal(claim(state, state.path.loop > 0 ? "end" : "circle").phase, "lost");
      continue;
    }
    assert.equal(claim(state, "here").slip, "met-once"); // the first meeting is never the answer
    state = walkUntil(walkRooms(state, "back"), "same", (s) => s.justMet);
    assert.equal(claim(state, "here").phase, "solved");
  }
});

test("circling hall: an answer without proof loses, even when it is right", () => {
  for (let stage = 0; stage < 3; stage++) {
    const state = createPathState(stage);
    assert.equal(claim(state, "circle").slip, "unproven");
    assert.equal(claim(state, "end").slip, "unproven");
  }
  // Walking side by side the whole way proves nothing about a circle
  const lockstep = walkUntil(createPathState(0), "same", () => false);
  assert.equal(claim(lockstep, "circle").slip, "unproven");
});

test("circling hall: luck does not find the beginning in the dark", () => {
  const names = ["same", "double", "back"];
  let wins = 0;
  for (let run = 0; run < 20000; run++) {
    let state = createPathState(STAGE_COUNT - 1);
    // Presses at random, and points at the room on some meeting
    while (state.phase === "walking") {
      state = state.justMet && Math.random() < 0.5 ? claim(state, "here") : walkRooms(state, names[Math.floor(Math.random() * 3)]);
    }
    if (state.phase === "solved") wins++;
  }
  assert.ok(wins / 20000 < 0.01, `${wins} of 20000`);
});

test("circling hall: walking on without going back runs out of oil", () => {
  const state = walkUntil(createPathState(STAGE_COUNT - 1), "double", () => false);
  assert.equal(state.slip, "dark");
});

/** Plays from the current word and the top of the pile alone. */
const settleArgument = (state) => {
  while (state.phase === "arguing") {
    const word = currentWord(state);
    const top = state.pile.at(-1);
    if (!word) state = top === undefined ? agree(state) : stop(state);
    else if (!word.isAnswer) state = put(state);
    else state = word.kind === top ? take(state) : stop(state);
  }
  return state;
};

test("last words: comparing each answer with the top of the pile always settles it", () => {
  for (let run = 0; run < 4000; run++) {
    assert.equal(settleArgument(createArgument(run % ARGUMENT_COUNT)).phase, "settled");
  }
});

test("last words: the crossed answer always has its own question waiting deeper", () => {
  for (let run = 0; run < 500; run++) {
    const { words, index, pile } = settleArgument(createArgument(1));
    assert.ok(pile.includes(words[index].kind));
    assert.notEqual(pile.at(-1), words[index].kind);
  }
});

test("last words: luck does not settle the last argument", () => {
  const moves = [put, take, stop, agree];
  let random = 0;
  let trusting = 0;
  for (let run = 0; run < 10000; run++) {
    let state = createArgument(ARGUMENT_COUNT - 1);
    while (state.phase === "arguing") state = moves[Math.floor(Math.random() * 4)](state);
    if (state.phase === "settled") random++;

    // Knows a question from an answer, but never looks at the pile
    state = createArgument(ARGUMENT_COUNT - 1);
    while (state.phase === "arguing") {
      const word = currentWord(state);
      state = !word ? agree(state) : word.isAnswer ? take(state) : put(state);
    }
    if (state.phase === "settled") trusting++;
  }
  assert.ok(random < 100, `random: ${random}`);
  assert.ok(trusting < 3000, `trusting: ${trusting}`); // right only when nothing is wrong
});

test("last words: every kind of slip is explained", () => {
  const ask = (...kinds) => ({ ...createArgument(0), words: kinds.map(([kind, isAnswer]) => ({ kind, isAnswer })) });
  const Q = (kind) => [kind, false];
  const A = (kind) => [kind, true];
  const cases = [
    [put(ask(A(0))), "put-answer"], [take(ask(Q(0))), "take-question"], [take(ask(A(0))), "nobody-asked"],
    [take(put(put(ask(Q(0), Q(1), A(0))))), "wrong-answer"], [stop(ask()), "all-answered"], [stop(ask(Q(0))), "only-asking"],
    [stop(put(ask(Q(0), A(0)))), "it-fits"], [agree(put(ask(Q(0)))), "still-waiting"],
  ];
  for (const [state, slip] of cases) {
    assert.equal(state.slip, slip);
    assert.ok(explainArgument(state).length > 20);
  }
});

/** Arrivals go left. Serve from the right, and pour only once it is empty. */
const serveLine = (line, shouldPour = ({ right }) => right.length === 0) => {
  for (let i = 0; i < 100 && line.phase === "waiting"; i++) {
    if (isArrival(line)) {
      line = place(line, "left");
      continue;
    }
    if (shouldPour(line)) line = pour(line, "left");
    line = serve(line, "right");
  }
  return line;
};

test("waiting hall: pouring only onto an empty pile serves every line in order", () => {
  for (let run = 0; run < 4000; run++) {
    assert.equal(serveLine(createLine(run % LINE_COUNT)).phase, "served");
  }
});

test("waiting hall: pouring before every call serves someone out of turn", () => {
  for (let run = 0; run < 1500; run++) {
    const line = serveLine(createLine(1 + (run % (LINE_COUNT - 1))), () => true);
    assert.equal(line.slip.kind, "out-of-turn");
  }
});

test("waiting hall: pouring back and forth keeps the order but runs out of strength", () => {
  let tired = 0;
  for (let run = 0; run < 500; run++) {
    let line = createLine(LINE_COUNT - 1);
    while (line.phase === "waiting") {
      // Everyone back to the left after each call
      if (isArrival(line)) line = place(line, "left");
      else line = pour(serve(pour(line, "left"), "right"), "right");
    }
    if (line.slip?.kind === "tired") tired++;
    else assert.fail(line.slip?.kind ?? "served");
  }
  assert.equal(tired, 500);
});

test("waiting hall: luck does not serve the last line", () => {
  const sides = ["left", "right"];
  let wins = 0;
  for (let run = 0; run < 10000; run++) {
    let line = createLine(LINE_COUNT - 1);
    while (line.phase === "waiting") {
      const side = sides[Math.floor(Math.random() * 2)];
      if (Math.random() < 0.3) line = pour(line, side);
      else line = isArrival(line) ? place(line, side) : serve(line, side);
    }
    if (line.phase === "served") wins++;
  }
  assert.ok(wins < 100, `${wins} of 10000`);
});

const walkWell = (row, shouldStop) => {
  while (row.phase === "walking") row = row.pile.length > 0 && shouldStop(row) ? stopVoice(row) : addVoice(row);
  return row;
};
const inFront = ({ heights, index }) => heights[index];
const onTop = ({ heights, pile }) => heights[pile.at(-1)];

test("the well: stopping every shorter voice before walking on finds every answer", () => {
  for (let run = 0; run < 4000; run++) {
    const row = walkWell(createRow(run % WELL_COUNT), (state) => inFront(state) > onTop(state));
    assert.equal(row.phase, "done");
    row.stoppedBy.forEach((by, i) => {
      const expected = row.heights.findIndex((height, j) => j > i && height > row.heights[i]);
      assert.equal(by ?? -1, expected);
    });
  }
});

test("the well: stopping equals, or only one voice for each statue, loses in the dark", () => {
  for (let run = 0; run < 1000; run++) {
    const stage = 2 + (run % 2);
    assert.equal(walkWell(createRow(stage), (state) => inFront(state) >= onTop(state)).slip.kind, "same");
    const once = walkWell(createRow(stage), (state) => inFront(state) > onTop(state) && !state.stoppedBy.includes(state.index));
    assert.equal(once.slip.kind, "passed");
  }
});

test("the well: luck does not walk the last row", () => {
  let wins = 0;
  for (let run = 0; run < 20000; run++) {
    if (walkWell(createRow(WELL_COUNT - 1), () => Math.random() < 0.5).phase === "done") wins++;
  }
  assert.ok(wins < 100, `${wins} of 20000`);
});

const walkMaze = (maze, chooseMove) => {
  while (maze.phase === "walking") {
    const next = chooseMove(maze);
    if (next === maze) return { ...maze, phase: "stuck" };
    maze = next;
  }
  return maze;
};
/** Left side, this knot, right side, back up: decided by where the hero came from. */
const walkInOrder = (maze) => {
  const { knots, at, cameFrom, litCount } = maze;
  if (cameFrom === "above" && knots[at].left !== null) return goDown(maze, "left");
  if (cameFrom === "right") return goUp(maze);
  if (at >= litCount) return light(maze);
  return knots[at].right === null ? goUp(maze) : goDown(maze, "right");
};

test("root maze: left side, knot, right side, back up lights every maze in order", () => {
  for (let run = 0; run < 4000; run++) {
    assert.equal(walkMaze(createMaze(run % MAZE_COUNT), walkInOrder).phase, "done");
  }
});

test("root maze: lighting on arrival, or taking the right side first, breaks the order", () => {
  const onArrival = (maze) => (maze.at >= maze.litCount ? light(maze) : walkInOrder(maze));
  const rightFirst = (maze) => {
    const { knots, at, cameFrom } = maze;
    return cameFrom === "above" && knots[at].right !== null ? goDown(maze, "right") : light(maze);
  };
  for (let run = 0; run < 1000; run++) {
    assert.equal(walkMaze(createMaze(run % MAZE_COUNT), onArrival).slip, "out-of-order");
    assert.equal(walkMaze(createMaze(run % MAZE_COUNT), rightFirst).slip, "out-of-order");
  }
});

test("root maze: turning back before a side is finished means going down it twice", () => {
  let maze = goDown(goUp(goDown(createMaze(0), "left")), "left");
  assert.equal(maze.slip, "again");
  maze = goUp(createMaze(0));
  assert.equal(maze.slip, "left-early");
});

test("root maze: luck does not light the last one", () => {
  let wins = 0;
  for (let run = 0; run < 20000; run++) {
    const maze = walkMaze(createMaze(MAZE_COUNT - 1), (state) => {
      const { knots, at, litCount } = state;
      const moves = [goUp(state)];
      if (at >= litCount) moves.push(light(state));
      for (const side of ["left", "right"]) if (knots[at][side] !== null) moves.push(goDown(state, side));
      return moves[Math.floor(Math.random() * moves.length)];
    });
    if (maze.phase === "done") wins++;
  }
  assert.ok(wins < 40, `${wins} of 20000`);
});

/** Lights lanterns until the end. `sides` and `end` say how each one's lanterns join the line. */
const lightLanterns = (stage, sides, end) => {
  let tree = createLanterns(stage);
  while (tree.phase === "lighting") {
    tree = lightNext(tree);
    for (const side of sides) tree = putInLine(pick(tree, side), end);
  }
  return tree;
};

test("lantern tree: left then right to the back of the line lights every tree", () => {
  for (let run = 0; run < 4000; run++) {
    assert.equal(lightLanterns(run % LANTERN_STAGES, ["left", "right"], "back").phase, "done");
  }
});

test("lantern tree: every other habit fails on every tree, and says why", () => {
  for (let run = 0; run < 2000; run++) {
    const stage = run % LANTERN_STAGES;
    assert.equal(lightLanterns(stage, ["right", "left"], "back").slip, "wrong-side-first");
    assert.equal(lightLanterns(stage, ["right", "left"], "front").slip, "too-deep");
    assert.equal(lightLanterns(stage, ["left", "right"], "front").phase, "lost");
    assert.equal(lightLanterns(stage, ["right"], "back").slip, "forgotten");
    assert.equal(lightLanterns(stage, ["left"], "back").slip, "forgotten");
  }
});

test("lantern tree: a lantern joins the line once, and nothing is lit while one is held", () => {
  let tree = lightNext(createLanterns(0));
  tree = pick(tree, "left");
  assert.equal(lightNext(tree), tree);
  tree = putInLine(tree, "back");
  assert.equal(pick(tree, "left"), tree);
  assert.equal(putInLine(tree, "back"), tree);
  assert.deepEqual(tree.line, [1]);
});

test("lantern tree: luck does not light the last one", () => {
  let wins = 0;
  for (let run = 0; run < 20000; run++) {
    let tree = createLanterns(LANTERN_STAGES - 1);
    while (tree.phase === "lighting") {
      const moves = [
        lightNext(tree), pick(tree, "left"), pick(tree, "right"), putInLine(tree, "front"), putInLine(tree, "back"),
      ].filter((next) => next !== tree);
      tree = moves[Math.floor(Math.random() * moves.length)];
    }
    if (tree.phase === "done") wins++;
  }
  assert.ok(wins < 40, `${wins} of 20000`);
});

/** Leads every bird home, or walks on until one is lost. */
const leadBirds = (tree, chooseSide) => {
  while (tree.phase === "walking") {
    tree = flyDown(tree, chooseSide(tree.nests[tree.birds[tree.homeCount]].number, tree.nests[tree.at].number));
  }
  return tree;
};

test("nesting tree: smaller left, larger right leads every bird home", () => {
  for (let run = 0; run < 4000; run++) {
    const tree = leadBirds(createNests(run % 2), (bird, nest) => (bird < nest ? "left" : "right"));
    assert.equal(tree.phase, "done");
    assert.equal(tree.homeCount, BIRD_COUNT);
  }
});

test("nesting tree: guessing the way loses a bird, and the first wrong turn is named", () => {
  let wins = 0;
  for (let run = 0; run < 20000; run++) {
    const tree = leadBirds(createNests(1), () => (Math.random() < 0.5 ? "left" : "right"));
    if (tree.phase === "done") wins++;
    else {
      const { bird, nest, side } = tree.slip;
      assert.equal(side, bird < nest ? "left" : "right");
      assert.ok(explainNests(tree).includes(String(nest)));
    }
  }
  assert.ok(wins < 120, `${wins} of 20000`);
});

test("nesting tree: carrying the limits down finds the one stranger", () => {
  for (let run = 0; run < 4000; run++) {
    let tree = createNests(2 + (run % (NEST_STAGES - 2)));
    // Walks the whole tree and carries only the two limits, never a list of numbers
    const search = (above, below) => {
      const { number, left, right } = tree.nests[tree.at];
      if (number <= above || number >= below) return true;
      for (const [side, next, limits] of [["left", left, [above, number]], ["right", right, [number, below]]]) {
        if (next === null) continue;
        tree = flyDown(tree, side);
        if (search(...limits)) return true;
        tree = flyUp(tree);
      }
      return false;
    };
    assert.ok(search(-Infinity, Infinity));
    assert.equal(accuse(tree).phase, "done");
  }
});

test("nesting tree: the stranger is the only misfit, and agrees with the nest above it", () => {
  for (let run = 0; run < 4000; run++) {
    const { nests, stranger } = createNests(2 + (run % 2));
    assert.deepEqual(nests.map((_, i) => i).filter((i) => !fits(nests, i)), [stranger]);
    for (const { left, right, number } of nests) {
      assert.ok(left === null || nests[left].number < number);
      assert.ok(right === null || nests[right].number > number);
    }
    assert.equal(new Set(nests.map(({ number }) => number)).size, nests.length);
    const { above, below } = limitsAt(nests, stranger);
    assert.ok(above !== null && below !== null);
  }
});

test("nesting tree: no way back up while a bird is following, and one accusation for each tree", () => {
  const leading = flyDown(createNests(0), "left");
  assert.equal(flyUp(leading), leading);
  assert.equal(accuse(leading), leading);
  const accused = accuse(createNests(3)); // the top nest is never the stranger
  assert.equal(accused.slip.reason, "innocent");
  assert.equal(accuse(accused), accused);
});

const answerAll = (paths, choose) => {
  while (paths.phase === "asking") paths = answer(paths, choose(paths));
  return paths;
};
const listen = (paths) => whatItHears(paths, paths.at);
/** Goes down while one side still says "both". */
const followBoth = (paths) => {
  for (;;) {
    const { places, answers, at } = paths;
    const side = ["left", "right"].find((way) => places[at][way] !== null && answers[places[at][way]] === BOTH);
    if (!side) return paths;
    paths = followTrail(paths, side);
  }
};

test("two paths: passing on what the sides say, then following both down, finds the place", () => {
  for (let run = 0; run < 4000; run++) {
    const paths = answerAll(createPaths(run % PATH_STAGES), listen);
    assert.equal(paths.phase, "pointing");
    assert.equal(point(followBoth(paths)).phase, "done");
    assert.equal(point(paths).slip.reason, "too-high"); // the top hears both, and is never the place
  }
});

test("two paths: one wrong answer reaches the top, and is found again", () => {
  for (let run = 0; run < 4000; run++) {
    const start = createPaths(run % PATH_STAGES);
    const wrongAt = start.order[Math.floor(Math.random() * start.order.length)];
    const paths = answerAll(start, (state) => (state.at === wrongAt ? (listen(state) + 1 + Math.floor(Math.random() * 3)) % 4 : listen(state)));
    assert.equal(paths.phase, "lost");
    assert.equal(paths.at, wrongAt);
    assert.ok(explainPaths(paths).includes("should have said"));
  }
});

test("two paths: forgetting who stands at the fork fails when one is on the other's way", () => {
  for (let run = 0; run < 1000; run++) {
    const start = createPaths(2);
    assert.ok(start.meet === start.bucket || start.meet === start.lantern);
    const sidesOnly = (state) => {
      const { left, right } = state.places[state.at];
      if (left === null && right === null) return whoIsHere(state, state.at);
      return (state.answers[left] ?? 0) | (state.answers[right] ?? 0);
    };
    assert.equal(answerAll(start, sidesOnly).phase, "lost");
  }
});

test("two paths: the travellers part below the top, and on both sides unless one is on the way", () => {
  for (let run = 0; run < 2000; run++) {
    const { places, bucket, lantern, meet, stage } = createPaths(run % PATH_STAGES);
    assert.notEqual(bucket, lantern);
    assert.ok(places[meet].depth > 0);
    assert.equal(meetingPlace(places, lantern, bucket), meet);
    if (stage < 2) assert.ok(Math.min(bucket, lantern) < meet && meet < Math.max(bucket, lantern));
  }
});

test("two paths: luck does not get past the first trail", () => {
  let wins = 0;
  for (let run = 0; run < 20000; run++) if (answerAll(createPaths(0), () => Math.floor(Math.random() * 4)).phase !== "lost") wins++;
  assert.ok(wins < 20, `${wins} of 20000`);
});

// ─── The Last Letters ────────────────────────────────────────────────────────
/** Plays only from the loose letter and its neighbours. */
function heapMove(state) {
  const { letters, loose, isSinking } = state;
  const near = Object.entries(waysOut(state)).filter(([, place]) => (isSinking ? letters[place] > letters[loose] : letters[place] < letters[loose]));
  return near.sort((a, b) => letters[b[1]] - letters[a[1]])[0]?.[0] ?? "stay";
}

function playLetters(state, choose, onEvent = () => {}) {
  while (state.phase === "ready" || state.phase === "moving") {
    if (state.phase === "ready") {
      onEvent(state);
      state = takeNext(state);
      continue;
    }
    const move = choose(state);
    state = move === "stay" ? stay(state) : swap(state, move);
  }
  return state;
}

const isInOrder = (letters) => letters.every((number, i) => i === 0 || letters[(i - 1) >> 1] > number);

test("last letters: looking only at the neighbours always sends the most urgent", () => {
  for (let run = 0; run < 2000; run++) {
    const start = createLetters(run % LETTER_STAGES);
    const waiting = [...start.letters];
    const expected = [];
    for (const { type, number } of start.events) {
      if (type === "arrive") waiting.push(number);
      else expected.push(...waiting.sort((a, b) => a - b).splice(-1));
    }
    const end = playLetters(start, heapMove, ({ letters }) => assert.ok(isInOrder(letters)));
    assert.equal(end.phase, "done");
    assert.deepEqual(end.sent, expected);
    assert.ok(isInOrder(end.letters));
  }
});

test("last letters: every shortcut fails on every tree", () => {
  const instead = (from, to) => (state) => (heapMove(state) === from && to in { stay: 1, ...waysOut(state) } ? to : heapMove(state));
  const stopEarly = () => "stay";
  const alwaysSink = (state) => {
    const { letters, isSinking } = state;
    if (!isSinking) return heapMove(state);
    const ways = Object.entries(waysOut(state));
    return ways.sort((a, b) => letters[b[1]] - letters[a[1]])[0][0]; // never stops in time
  };
  for (let run = 0; run < 1000; run++) {
    const start = createLetters(run % LETTER_STAGES);
    for (const choose of [stopEarly, alwaysSink, instead("right", "left")]) {
      const end = playLetters(start, choose);
      assert.equal(end.phase, "lost");
      assert.ok(explainLetters(end).includes(end.slip.letter) || end.slip.reason === "wrong-side");
      assert.ok(!explainLetters(end).includes("undefined"));
    }
    if (start.stage < 2) continue;
    const alwaysRise = (state) => (state.isSinking ? heapMove(state) : "up");
    assert.equal(playLetters(start, alwaysRise).slip.reason, "rose-too-far");
  }
});

test("last letters: the last letter is never sent, and impossible moves change nothing", () => {
  for (let run = 0; run < 300; run++) {
    const start = createLetters(LETTER_STAGES - 1);
    assert.ok(playLetters(start, heapMove).letters.includes(LEAST_URGENT));
    assert.equal(swap(start, "left"), start);
    const moving = takeNext(start); // a letter arrives first, and can only rise
    assert.equal(swap(moving, "left"), moving);
    assert.equal(takeNext(moving), moving);
  }
});

test("last letters: luck does not get past the first tree", () => {
  let wins = 0;
  const guess = (state) => {
    const moves = ["stay", ...Object.keys(waysOut(state))];
    return moves[Math.floor(Math.random() * moves.length)];
  };
  for (let run = 0; run < 20000; run++) if (playLetters(createLetters(0), guess).phase === "done") wins++;
  assert.ok(wins < 60, `${wins} of 20000`);
});

// ─── The First Round ─────────────────────────────────────────────────────────

const EVERY_MOVE = [
  (s) => lookAround(s, 1), (s) => lookAround(s, -1), (s) => stamp(s, s.stamps[s.at] + 1), (s) => stamp(s, s.stamps[s.at]),
  (s) => askNext(s, "first"), (s) => askNext(s, "last"), turnBack, stepBack, sayNoWay,
];
const isOver = ({ phase }) => phase === "done" || phase === "lost";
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

function playRound(state, move) {
  let next = state;
  for (let moves = 0; moves < 2000 && !isOver(next); moves++) next = move(next);
  return next;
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

// ─── The Table of Towns ─────────────────────────────────────────────────

const lookAtPair = (state, [row, column]) => ({ ...state, row, column });

/** Floyd-Warshall: writes down whatever is cheaper through the open town, then opens the next one. */
function fillWall(state) {
  const [pair] = cheaperPairs(state);
  return pair ? writeOnWall(lookAtPair(state, pair)) : openNext(state);
}

/** The lowest price from every town to every other, found by walking all the ways there are. */
function lowestOnWall({ table }) {
  return table.map((_, start) => {
    const lowest = table.map(() => null);
    const walk = (town, price, seen) => {
      if (lowest[town] === null || price < lowest[town]) lowest[town] = price;
      table[town].forEach((cost, next) => { if (cost !== null && !seen.includes(next)) walk(next, price + cost, [...seen, next]); });
    };
    walk(start, 0, [start]);
    return lowest;
  });
}

test("opening every town once gives the lowest price from everywhere to everywhere", () => {
  for (let run = 0; run < 300; run++) {
    const start = createTable(run % WALLS);
    const end = playRound(start, fillWall);
    assert.equal(end.phase, "done");
    assert.deepEqual(end.table, lowestOnWall(start));
    assert.ok(end.table.every((line, i) => line[i] === 0));
    assert.deepEqual({ ...finished(start), row: 0, column: 0 }, { ...end, row: 0, column: 0, written: [] });
  }
});

test("nobody can finish a wall by filling the gaps only, or by writing whatever there is", () => {
  const habits = {
    forgotten: (pairs, { table }) => pairs.filter(([row, column]) => table[row][column] === null),
    "not-cheaper": (pairs, state) => (pairs.length ? pairs : state.table.flatMap((line, row) => line.map((_, column) => [row, column]))
      .filter(([row, column]) => new Set([row, column, state.at]).size === 3 && partsOf(state, row, column) && !state.written.some(([a, b]) => a === row && b === column))),
  };
  for (let run = 0; run < 160; run++) {
    for (const [reason, choose] of Object.entries(habits)) {
      const end = playRound(createTable(run % WALLS), (state) => {
        const [pair] = choose(cheaperPairs(state), state);
        return pair ? writeOnWall(lookAtPair(state, pair)) : openNext(state);
      });
      assert.equal(end.slip?.reason, reason);
    }
  }
});

test("the prices to the town without a name were right all along, and no way leads out of it", () => {
  for (let run = 0; run < 100; run++) {
    const start = createTable(WALLS - 1);
    const last = start.isles.length - 1;
    assert.deepEqual(start.isles.flatMap(({ name }, i) => (name === NO_NAME ? [i] : [])), [last]);
    assert.ok(start.table[last].every((price, i) => (i === last ? price === 0 : price === null)));
    const end = playRound(start, fillWall);
    assert.deepEqual(end.table.map((line) => line[last]), start.table.map((line) => line[last]));
    assert.ok(start.table.every((line) => line[last] !== null));
    assert.deepEqual(end.written, [], "nothing gets cheaper through it");
  }
  for (let run = 0; run < 60; run++) assert.ok(createTable(run % (WALLS - 1)).isles.every(({ name }) => name !== NO_NAME));
});

test("every mistake on the wall ends the attempt, and the reason is true", () => {
  const seen = new Set();
  for (let run = 0; run < 1500; run++) {
    let state = createTable(run % WALLS);
    const pickAny = () => Math.floor(Math.random() * state.isles.length);
    while (state.phase === "looking") {
      const chance = Math.random();
      if (chance < 0.88) state = fillWall(state);
      else state = chance < 0.95 ? writeOnWall(lookAtPair(state, [pickAny(), pickAny()])) : openNext(state);
    }
    if (state.phase === "done") continue;
    const { row, column, at, slip, table } = state;
    assert.equal(slip.reason === "forgotten", isPairCheaper(state));
    const text = explainWall(state);
    assert.ok(!/undefined|null|NaN|____|- -|\+ -/.test(text), text);
    if (slip.reason === "forgotten") seen.add(table[row][column] === null ? "gap" : "dearer");
    else if (row === column) seen.add("itself");
    else if (row === at || column === at) seen.add("open town");
    else if (!partsOf(state, row, column)) seen.add("no way");
    else {
      const [there, onward] = partsOf(state, row, column);
      seen.add(there + onward === table[row][column] ? "same" : "worse");
      assert.ok(there + onward >= table[row][column]);
    }
  }
  assert.deepEqual([...seen].sort(), ["dearer", "gap", "itself", "no way", "open town", "same", "worse"]);
});

test("looking goes round the edge of the wall, and nothing moves once it is full", () => {
  const start = createTable(1);
  assert.deepEqual([lookOnWall(start, -1, 0).row, lookOnWall(lookOnWall(start, 0, -1), 0, -1).column], [4, 4]);
  const written = playRound({ ...start, written: [] }, (state) => (state.written.length ? { ...state, phase: "done" } : fillWall(state)));
  const again = { ...written, phase: "looking" };
  assert.equal(writeOnWall(again), again, "writing the same price twice changes nothing");
  const end = playRound(start, fillWall);
  for (const move of [writeOnWall, openNext, (state) => lookOnWall(state, 1, 0)]) assert.equal(move(end), end);
});

// ─── The Generous Road ──────────────────────────────────────────────────

const EVERY_BOARD_MOVE = [writeBoard, leaveBoard, goRoundAgain, finishBoard, callCircle];

/** Bellman-Ford: asks every road, and goes round again as long as something falls. */
function askEveryRoad(state) {
  if (state.phase === "asking") return isRoadCheaper(state) ? writeBoard(state) : leaveBoard(state);
  if (state.fell.length === 0) return finishBoard(state);
  return state.round < state.isles.length ? goRoundAgain(state) : callCircle(state);
}

/** The lowest price of every way to each town that visits no town twice, and what the best circle pays. */
function walkEveryWay({ isles, roads }) {
  const lowest = isles.map(() => Infinity);
  let circlePays = 0;
  const walk = (town, price, seen) => {
    if (seen[0] === 0) lowest[town] = Math.min(lowest[town], price);
    for (const road of roads.filter(({ from }) => from === town)) {
      if (road.to === seen[0]) circlePays = Math.max(circlePays, -(price + road.price));
      if (!seen.includes(road.to)) walk(road.to, price + road.price, [...seen, road.to]);
    }
  };
  isles.forEach((_, town) => walk(town, 0, [town]));
  return { lowest, circlePays };
}

test("going round until nothing falls ends with the lowest prices, or finds the circle that pays", () => {
  for (let run = 0; run < 200; run++) {
    const start = createGenerousRoads(run % BOARDS);
    const { lowest, circlePays } = walkEveryWay(start);
    const end = playRound(start, askEveryRoad);
    assert.equal(end.phase, "done");
    if (start.stage < BOARDS - 1) {
      assert.equal(circlePays, 0);
      assert.equal(end.circle, null);
      assert.deepEqual(end.prices, lowest);
      assert.equal(end.way.length, start.isles.length - 1);
    } else {
      assert.equal(circlePays, CIRCLE_PAYS);
      const paid = end.way.map(([a, b]) => start.roads.find(({ from, to }) => from === a && to === b).price);
      assert.equal(paid.reduce((sum, price) => sum - price, 0), CIRCLE_PAYS, "the circle shown is the one that pays");
    }
  }
});

test("the goat's list from the Toll Gates gives a wrong price on every board that can be finished", () => {
  for (let run = 0; run < 150; run++) {
    const start = createGenerousRoads(run % (BOARDS - 1));
    assert.notDeepEqual(pricesOfTheGoat(start), walkEveryWay(start).lowest);
    assert.ok(start.roads.some(({ price }) => price < 0));
  }
});

test("a circle can be called as soon as the prices prove it, and never before", () => {
  let early = 0;
  for (let run = 0; run < 120; run++) {
    let state = createGenerousRoads(BOARDS - 1);
    while (state.phase !== "done") {
      if (state.phase === "between") {
        const called = callCircle(state);
        assert.equal(called.phase, circleIn(state.cameFrom) ? "done" : "lost");
        if (called.phase === "done" && state.round < state.isles.length) early++;
        if (state.round < 3) assert.equal(called.slip.reason, "no-circle");
      }
      state = askEveryRoad(state);
    }
    assert.equal(state.round, state.isles.length);
  }
  assert.ok(early > 0);
});

test("every wrong answer on the Generous Road ends the attempt, and the reason is true", () => {
  const seen = new Set();
  for (let run = 0; run < 1500; run++) {
    let state = createGenerousRoads(run % BOARDS);
    while (state.phase !== "done" && state.phase !== "lost") {
      const chance = state.phase === "between" ? 0.5 : 0.97;
      state = Math.random() < chance ? askEveryRoad(state) : EVERY_BOARD_MOVE[Math.floor(Math.random() * EVERY_BOARD_MOVE.length)](state);
    }
    if (state.phase === "done") continue;
    const { reason } = state.slip;
    seen.add(reason);
    if (reason === "not-cheaper") assert.ok(!isRoadCheaper(state));
    if (reason === "missed") assert.ok(isRoadCheaper(state));
    if (reason === "quiet") assert.equal(state.fell.length, 0);
    if (reason === "not-finished") assert.ok(state.fell.length > 0);
    if (reason === "for-ever") assert.equal(state.stage, BOARDS - 1);
    if (reason === "no-circle") assert.equal(circleIn(state.cameFrom), null);
    const text = explainBoard(state);
    assert.ok(!/undefined|null|NaN|Infinity|- -|\+ -/.test(text), text);
  }
  assert.deepEqual([...seen].sort(), ["for-ever", "missed", "no-circle", "not-cheaper", "not-finished", "quiet"]);
});

test("a road is asked once a round, and nothing moves once a board is over", () => {
  const start = createGenerousRoads(0);
  for (const move of [goRoundAgain, finishBoard, callCircle]) assert.equal(move(start), start, "the round is not over yet");
  let state = start;
  for (let i = 0; i < start.roads.length; i++) state = askEveryRoad(state);
  assert.equal(state.phase, "between");
  for (const move of [writeBoard, leaveBoard]) assert.equal(move(state), state);
  const end = playRound(state, askEveryRoad);
  EVERY_BOARD_MOVE.forEach((move) => assert.equal(move(end), end));
});

// ─── The Toll Gates ─────────────────────────────────────────────────────

const EVERY_TOLL_MOVE = [(s) => lookDownRoads(s, -1), (s) => lookDownRoads(s, 1), writePrice, closeTown, goToTown];
const withPicked = (state, picked) => ({ ...state, picked });

/** Dijkstra: writes down everything that got cheaper, then goes to the cheapest town on the list. */
function settleCheapest(state) {
  if (state.phase === "choosing") return goToTown(withPicked(state, cheapestOf(state)));
  const cheaper = state.isles[state.at].neighbours.find((town) => state.prices[town] === null || offerFor(state, town) < state.prices[town]);
  return cheaper === undefined ? closeTown(state) : writePrice(withPicked(state, cheaper));
}

/** The lowest price of every way to the goal, found by walking all of them. */
function lowestByTryingAll({ isles, roads, goal }) {
  let lowest = Infinity;
  const walk = (town, price, seen) => {
    if (town === goal) lowest = Math.min(lowest, price);
    else for (const next of isles[town].neighbours) if (!seen.includes(next)) walk(next, price + tollOf({ roads }, town, next), [...seen, next]);
  };
  walk(0, 0, [0]);
  return lowest;
}

test("the cheapest town on the list first always ends with the lowest price", () => {
  for (let run = 0; run < 240; run++) {
    const start = createRoads(run % TOLL_MAPS);
    const end = playRound(start, settleCheapest);
    assert.equal(end.phase, "done");
    assert.equal(end.prices[end.goal], lowestByTryingAll(start));
    assert.equal(end.way[0], end.goal);
    assert.equal(end.way.at(-1), 0);
    const paid = end.way.slice(1).reduce((sum, town, step) => sum + tollOf(end, town, end.way[step]), 0);
    assert.equal(paid, end.prices[end.goal], "the way back costs what the list says");
  }
});

test("on every map the fewest gates, the first price of the goal and never correcting a price are too dear", () => {
  for (let run = 0; run < 240; run++) {
    const start = createRoads(run % TOLL_MAPS);
    const lowest = lowestByTryingAll(start);
    let ring = [[0, 0]];
    while (!ring.some(([town]) => town === start.goal)) ring = ring.flatMap(([town, price]) => start.isles[town].neighbours.map((next) => [next, price + tollOf(start, town, next)]));
    assert.ok(Math.min(...ring.filter(([town]) => town === start.goal).map(([, price]) => price)) > lowest);

    const tooSoon = playRound(start, (s) => (s.phase === "choosing" && s.list.includes(s.goal) ? goToTown(withPicked(s, s.goal)) : settleCheapest(s)));
    assert.equal(tooSoon.slip.reason, "too-early");
    const stubborn = playRound(start, (s) => {
      if (s.phase === "choosing") return settleCheapest(s);
      const unknown = s.isles[s.at].neighbours.find((town) => s.prices[town] === null);
      return unknown === undefined ? closeTown(s) : writePrice(withPicked(s, unknown));
    });
    assert.equal(stubborn.slip.reason, "forgotten");
  }
});

test("a road that costs nothing is only on the last map", () => {
  for (let run = 0; run < 120; run++) {
    const { stage, roads, isFoggy } = createRoads(run % TOLL_MAPS);
    assert.equal(roads.filter(({ price }) => price === 0).length, stage === TOLL_MAPS - 1 ? 1 : 0);
    assert.equal(isFoggy, stage >= 2);
  }
});

test("a wrong price or a wrong town ends the attempt, and the reason is true", () => {
  const seen = new Set();
  for (let run = 0; run < 400; run++) {
    let state = createRoads(run % TOLL_MAPS);
    while (state.phase !== "done" && state.phase !== "lost") {
      state = Math.random() < 0.8 ? settleCheapest(state) : EVERY_TOLL_MOVE[Math.floor(Math.random() * EVERY_TOLL_MOVE.length)](state);
    }
    if (state.phase === "done") continue;
    const { reason, town } = state.slip;
    seen.add(reason);
    if (reason === "not-cheaper") assert.ok(offerFor(state, town) >= state.prices[town]);
    else if (reason === "forgotten") assert.ok(state.prices[town] === null || offerFor(state, town) < state.prices[town]);
    else assert.ok(state.prices[town] > state.prices[cheapestOf(state)]);
    const text = explainToll(state);
    assert.ok(text.includes(state.isles[town].name) || town === state.goal);
    assert.ok(!/undefined|null|NaN/.test(text), text);
  }
  assert.deepEqual([...seen].sort(), ["forgotten", "not-cheaper", "too-early"]);
});

test("writing the same price twice changes nothing, and nothing moves once a map is over", () => {
  const start = createRoads(0);
  const town = start.isles[0].neighbours[0];
  const written = writePrice(withPicked(start, town));
  assert.equal(writePrice(written), written);
  assert.equal(goToTown(written), written, "the goat waits until the town is closed");
  const end = playRound(start, settleCheapest);
  EVERY_TOLL_MOVE.forEach((move) => assert.equal(move(end), end));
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
