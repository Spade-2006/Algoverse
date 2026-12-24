import { test } from "node:test";
import assert from "node:assert/strict";
import { choose, optionsAt, placeNow, solveTable, wayBack } from "../src/game/puzzles/table.js";
import { STAGE_COUNT as STAIRS, createStair, explainMistake as explainStair, fewestGeese, wayUp } from "../src/game/puzzles/gooseStair.js";
import { STAGE_COUNT as JARS, bucketsUsed, canBeFilled, createJar, explainMistake as explainJar, largestFirst } from "../src/game/puzzles/exactJar.js";
import {
  STAGE_COUNT as PACKS, SHORTCUTS, bestPackOf, bestWorth, closePack, createPack, explainMistake as explainPack, nameOf as roomOf, toggle, weightOf, worthOf,
} from "../src/game/puzzles/rucksack.js";
import {
  STAGE_COUNT as PAGES, createDiaries, explainMistake as explainDiaries, finish, look, lookAcross, mostThreads, nameOf as daysOf, pairsOf, threadsInHaste, touch,
} from "../src/game/puzzles/twoDiaries.js";
import { STAGE_COUNT as WORDS, changesOf, createWords, explainMistake as explainWord, fewestChanges } from "../src/game/puzzles/oneWord.js";

const RUNS = 60;
const TABLES = {
  stair: [createStair, STAIRS, explainStair],
  jar: [createJar, JARS, explainJar],
  rucksack: [createPack, PACKS, explainPack],
  diaries: [createDiaries, PAGES, explainDiaries],
  word: [createWords, WORDS, explainWord],
};
const valueOf = (state, options) => (state.isMost ? Math.max : Math.min)(...options.map(({ value }) => value));

/** Every round that is played with a table, several times. */
function eachTable(check) {
  for (const [name, [create, stageCount, explain]] of Object.entries(TABLES)) {
    for (let run = 0; run < RUNS; run++) {
      const start = create(run % stageCount);
      if (start.values) check(start, explain, name);
    }
  }
}

// ─── What all tables share ──────────────────────────────────────────────

test("a table asks only where there is a choice, and ends with every place written", () => {
  eachTable((start, _, name) => {
    let state = start;
    while (state.phase === "filling") {
      const options = optionsAt(state);
      assert.ok(options.length > 1, name);
      state = choose(state, options.find(({ value }) => value === valueOf(state, options)).key);
    }
    assert.equal(state.phase, "done");
    assert.ok(state.places.every((place) => state.values[place] !== undefined));
    assert.deepEqual(state.values, solveTable(start).values);
  });
});

test("any other choice loses, and the explanation says something true and complete", () => {
  eachTable((start, explain, name) => {
    let state = start;
    while (state.phase === "filling") {
      const options = optionsAt(state);
      const best = valueOf(state, options);
      for (const { key, value } of options) {
        const after = choose(state, key);
        assert.equal(after.phase === "lost", value !== best, `${name} ${key}`);
        if (after.phase !== "lost") continue;
        assert.equal(after.slip.place, placeNow(state));
        const text = explain(after);
        assert.doesNotMatch(text, /undefined|NaN|null|Infinity|1000/, text);
        assert.ok(text.length > 30 && text.length < 260, text);
      }
      state = choose(state, options.find(({ value }) => value === best).key);
    }
  });
});

test("a choice that does not exist changes nothing, and nothing changes after the end", () => {
  eachTable((start) => {
    assert.equal(choose(start, "nonsense"), start);
    const end = solveTable(start);
    assert.equal(choose(end, "above"), end);
    assert.equal(solveTable(end), end);
  });
});

test("always choosing the same way does not get through any table", () => {
  eachTable((start, _, name) => {
    for (const { key } of optionsAt(start)) {
      let state = start;
      while (state.phase === "filling") {
        const options = optionsAt(state);
        state = choose(state, (options.find((option) => option.key === key) ?? options[0]).key);
      }
      if (name !== "rucksack") assert.equal(state.phase, "lost", `${name} ${key}`);
    }
  });
});

// ─── The Goose Stair ────────────────────────────────────────────────────

test("no way up the stair wakes fewer geese, and the way shown wakes exactly that many", () => {
  const fewest = (geese, at) => (at === geese.length - 1 ? 0 : Math.min(...[1, 2].filter((stride) => at + stride < geese.length).map((stride) => geese[at + stride] + fewest(geese, at + stride))));
  for (let run = 0; run < RUNS * 2; run++) {
    const end = solveTable(createStair(run % STAIRS));
    const way = wayUp(end);
    assert.equal(fewestGeese(end), fewest(end.geese, 0));
    assert.equal(way.reduce((sum, step) => sum + end.geese[step], 0), fewestGeese(end));
    assert.equal(way.at(-1), 0);
    assert.ok(way.slice(1).every((step, i) => [1, 2].includes(way[i] - step)));
  }
});

// ─── The Exact Jar ──────────────────────────────────────────────────────

test("no other buckets fill a jar with fewer, and the largest first is not good enough", () => {
  const fewest = (sizes, jar) => (jar === 0 ? 0 : Math.min(Infinity, ...sizes.filter((size) => size <= jar).map((size) => 1 + fewest(sizes, jar - size))));
  for (let run = 0; run < RUNS; run++) {
    const end = solveTable(createJar(run % JARS));
    const { sizes, jar } = end;
    for (let amount = 1; amount <= jar; amount++) assert.equal(canBeFilled(end, amount) ? end.values[amount] : Infinity, fewest(sizes, amount));
    const used = bucketsUsed(end);
    assert.equal(used.length, end.values[jar]);
    assert.equal(used.reduce((sum, size) => sum + size, 0), jar);
    assert.ok(used.every((size) => sizes.includes(size)));
    assert.ok(largestFirst(sizes, jar) > used.length);
  }
});

test("the later jars come with some that nobody can fill", () => {
  for (const stage of [2, 3]) {
    for (let run = 0; run < 20; run++) {
      const { values, jar } = solveTable(createJar(stage));
      assert.ok(Object.keys(values).some((amount) => Number(amount) < jar && !canBeFilled({ values }, amount)));
    }
  }
});

// ─── The Rucksack ───────────────────────────────────────────────────────

test("the table finds the best pack, and the pack shown has that worth and fits", () => {
  for (let run = 0; run < RUNS * 2; run++) {
    const start = createPack(1 + (run % (PACKS - 1)));
    const end = solveTable(start);
    const { things, limit } = end;
    const sum = (part) => bestPackOf(end).reduce((total, thing) => total + thing[part], 0);
    assert.equal(end.values[roomOf(things.length, limit)], bestWorth(things, limit));
    assert.equal(sum("worth"), bestWorth(things, limit));
    assert.ok(sum("weight") <= limit);
  }
});

test("packing by hand: things go in and out, too much does not fit, and only the best pack is accepted", () => {
  for (let run = 0; run < RUNS; run++) {
    const start = createPack(0);
    const { things, limit, best } = start;
    assert.equal(toggle(start, 99), start);
    for (let chosen = 0; chosen < 2 ** things.length; chosen++) {
      const wanted = things.map((_, i) => ((chosen >> i) & 1) === 1);
      const weight = things.reduce((sum, thing, i) => sum + (wanted[i] ? thing.weight : 0), 0);
      const state = wanted.reduce((pack, isIn, i) => (isIn ? toggle(pack, i) : pack), start);
      assert.equal(state.chosen.every((isIn, i) => isIn === wanted[i]), weight <= limit);
      assert.ok(weightOf(state) <= limit);
      const after = closePack(state);
      assert.equal(after.phase, worthOf(state) === best ? "done" : "lost");
      if (after.phase === "lost") assert.match(explainPack(after), new RegExp(`worth ${worthOf(state)}\\..*worth ${best}\\.`));
      const emptied = wanted.reduce((pack, isIn, i) => (isIn && pack.chosen[i] ? toggle(pack, i) : pack), state);
      assert.equal(weightOf(emptied), 0);
    }
  }
});

test("the first rucksack can't be packed by a simple rule", () => {
  for (let run = 0; run < RUNS; run++) {
    const start = createPack(0);
    for (const order of SHORTCUTS) {
      const pack = [...start.things].sort(order).reduce((state, thing) => toggle(state, start.things.indexOf(thing)), start);
      assert.equal(closePack(pack).phase, "lost");
    }
  }
});

// ─── The Two Diaries ────────────────────────────────────────────────────

/** Ties one thread, first the upper day and then the lower one. */
const tie = (state, [i, j]) => touch(touch(state, "a", i), "b", j);

test("the table finds the most threads, and the days shown are the same, in order", () => {
  for (let run = 0; run < RUNS; run++) {
    const end = solveTable(createDiaries(2 + (run % 2)));
    const { a, b, most } = end;
    const pairs = pairsOf(end).toReversed();
    assert.equal(end.values[daysOf(a.length, b.length)], mostThreads(a, b));
    assert.equal(pairs.length, most);
    assert.ok(pairs.every(([i, j]) => a[i] === b[j]));
    assert.ok(pairs.slice(1).every(([i, j], at) => i > pairs[at][0] && j > pairs[at][1]));
  }
});

test("threads never cross and never join different days, and one touch unties them", () => {
  for (let run = 0; run < 300; run++) {
    let state = createDiaries(run % 2);
    for (let step = 0; step < 40; step++) {
      const side = Math.random() < 0.5 ? "a" : "b";
      state = touch(state, side, Math.floor(Math.random() * state[side].length));
      const threads = state.threads.toSorted(([i], [j]) => i - j);
      assert.ok(threads.every(([i, j]) => state.a[i] === state.b[j]));
      assert.ok(threads.slice(1).every(([i, j], at) => i > threads[at][0] && j > threads[at][1]));
      assert.ok(threads.length <= state.most);
    }
    for (const [i] of state.threads) state = touch(state, "a", i);
    assert.equal(state.threads.length, 0);
  }
});

test("tying by hand: only the most threads are accepted, and haste is not enough", () => {
  for (let run = 0; run < RUNS; run++) {
    const start = createDiaries(run % 2);
    const { a, b, most } = start;
    assert.ok(threadsInHaste(a, b) < most && threadsInHaste(b, a) < most);
    const none = finish(start);
    assert.equal(none.phase, "lost");
    assert.match(explainDiaries(none), new RegExp(`tied 0, and ${most} are`));

    // The best threads, read from the lengths of what is left
    const threads = [];
    for (let [i, j] = [0, 0]; i < a.length && j < b.length;) {
      if (a[i] === b[j]) threads.push([i++, j++]);
      else if (mostThreads(a.slice(i + 1), b.slice(j)) >= mostThreads(a.slice(i), b.slice(j + 1))) i++;
      else j++;
    }
    const tied = threads.reduce(tie, start);
    assert.equal(tied.threads.length, most);
    assert.equal(finish(tied).phase, "done");
  }
});

test("the keyboard can reach every day of both diaries", () => {
  let state = createDiaries(1);
  const seen = new Set();
  for (const side of ["a", "b"]) {
    for (let step = 0; step < state[side].length; step++) {
      seen.add(`${state.eye.side}${state.eye.i}`);
      state = look(state, 1);
    }
    state = lookAcross(state);
  }
  assert.equal(seen.size, state.a.length + state.b.length);
});

// ─── One Word ───────────────────────────────────────────────────────────

test("the changes turn one word into the other, and there are no fewer", () => {
  const fewest = (from, to) => {
    if (!from || !to) return from.length + to.length;
    if (from[0] === to[0]) return fewest(from.slice(1), to.slice(1));
    return 1 + Math.min(fewest(from.slice(1), to), fewest(from, to.slice(1)), fewest(from.slice(1), to.slice(1)));
  };
  for (let run = 0; run < RUNS; run++) {
    const end = solveTable(createWords(run % WORDS));
    const changes = changesOf(end);
    assert.equal(fewestChanges(end), fewest(end.from, end.to));
    assert.equal(changes.filter(({ kind }) => kind !== "keep").length, fewestChanges(end));
    assert.equal(changes.filter(({ kind }) => kind !== "put").map(({ letter }) => letter).join(""), end.from);
    assert.equal(changes.filter(({ kind }) => kind !== "cross").map(({ letter, into }) => into ?? letter).join(""), end.to);
    assert.ok(changes.every(({ kind, letter, into }) => kind !== "keep" || letter === into));
  }
});

test("the last word is always the right one, and three changes away", () => {
  const end = solveTable(createWords(WORDS - 1));
  assert.deepEqual([end.from, end.to, fewestChanges(end)], ["DEAR", "HERE", 3]);
  assert.equal(wayBack(end, "4,4").at(-1), "0,0");
});
