import { test } from "node:test";
import assert from "node:assert/strict";
import { HINTS, hintsFor } from "../src/game/hints/hints.js";
import { nextStep } from "../src/game/hints/nextStep.js";
import * as whispers from "../src/game/puzzles/whisperChain.js";
import * as words from "../src/game/puzzles/lastWords.js";
import * as rucksack from "../src/game/puzzles/rucksack.js";
import * as diaries from "../src/game/puzzles/twoDiaries.js";

const RUNS = 20;
const OVER = new Set(["done", "settled"]);

test("all 30 quests have a nudge, an idea, and three hints for the Code Trial", () => {
  const all = Object.values(HINTS);
  assert.deepEqual(all.map(({ number }) => number).sort((a, b) => a - b), Array.from({ length: 30 }, (_, i) => i + 1));
  for (const [id, hints] of Object.entries(HINTS)) {
    for (const field of ["title", "aim", "where", "nudge", "idea"]) assert.ok(hints[field], `${id} has no ${field}`);
    assert.equal(hints.trial.length, 3, id);
    assert.ok(hints.trial.every(Boolean), id);
    assert.equal(hintsFor(id), hints);
  }
});

/** Does what the third hint says until the puzzle is over, and returns the last state. */
function follow(challengeId, start, press, limit = 400) {
  let state = start;
  for (let i = 0; i < limit && !OVER.has(state.phase); i++) {
    const hint = nextStep({ challengeId, state, panelHelp: { text: "" } });
    assert.ok(hint, `${challengeId}: no hint in phase ${state.phase}`);
    const next = press(state, hint.match(/\[(\w+)\]/)?.[1], hint);
    assert.notEqual(next, state, `${challengeId}: "${hint}" does nothing`);
    assert.notEqual(next.phase, "lost", `${challengeId}: "${hint}" loses`);
    state = next;
  }
  return state;
}

test("the third hint of the Hall of Whispers turns the whole chain", () => {
  const moves = { R: "right", L: "left", T: "turn", S: "step" };
  for (let hall = 0; hall < whispers.HALL_COUNT; hall++) {
    for (let run = 0; run < RUNS; run++) {
      const end = follow("linked-list", { ...whispers.createChain(hall) }, (state, key) => (
        key === "ENTER" ? { ...whispers.speak(state), phase: "done" } : whispers.move(state, moves[key])
      ));
      assert.ok(!end.slip);
    }
  }
});

test("the third hint of the last words wins every argument", () => {
  const moves = { P: words.put, T: words.take, X: words.stop, ENTER: words.agree };
  for (let stage = 0; stage < words.STAGE_COUNT; stage++) {
    for (let run = 0; run < RUNS; run++) assert.equal(follow("stack", words.createArgument(stage), (state, key) => moves[key](state)).phase, "settled");
  }
});

test("the third hint packs the best pack, whatever is in it already", () => {
  for (let run = 0; run < RUNS; run++) {
    let state = rucksack.createPack(0);
    state = rucksack.toggle(state, run % state.things.length);
    const end = follow("knapsack", state, (now, key) => (key === "C" ? rucksack.closePack(now) : rucksack.toggle(now, Number(key) - 1)));
    assert.equal(end.phase, "done");
  }
});

test("the third hint ties the most threads, and unties one that is in the way", () => {
  for (const stage of [0, 1]) {
    for (let run = 0; run < RUNS; run++) {
      const start = diaries.createDiaries(stage);
      // Begin with a thread that is tied as far along as possible
      const i = start.a.findIndex((day) => start.b.includes(day));
      const tied = diaries.touch(diaries.touch(start, "a", i), "b", start.b.lastIndexOf(start.a[i]));
      const end = follow("common-subsequence", tied, (state, key, hint) => {
        const [first, second] = [...hint.matchAll(/day (\d+)/g)].map((match) => match[1] - 1);
        if (hint.startsWith("Untie")) return diaries.touch(state, "a", first);
        if (hint.startsWith("Tie")) return diaries.touch(diaries.touch(state, "a", first), "b", second);
        return diaries.finish(state);
      });
      assert.equal(end.phase, "done");
    }
  }
});
