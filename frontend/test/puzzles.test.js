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
