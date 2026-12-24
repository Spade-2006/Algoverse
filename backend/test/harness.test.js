import { describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { buildHarness } from "../harnesses.js";
import { isCorrectAnswer } from "../../frontend/src/challenges/verify.js";
import { SLIDING_WINDOW_SOLUTIONS } from "../../frontend/src/challenges/sliding-window/solutions.js";
import { PREFIX_SUM_SOLUTIONS } from "../../frontend/src/challenges/prefix-sum/solutions.js";
import { ANSWER_SEARCH_SOLUTIONS } from "../../frontend/src/challenges/answer-search/solutions.js";
import { LINKED_LIST_SOLUTIONS } from "../../frontend/src/challenges/linked-list/solutions.js";
import { TWO_POINTERS_SOLUTIONS } from "../../frontend/src/challenges/two-pointers/solutions.js";
import { FAST_SLOW_SOLUTIONS } from "../../frontend/src/challenges/fast-slow/solutions.js";
import { STACK_SOLUTIONS } from "../../frontend/src/challenges/stack/solutions.js";
import { QUEUE_SOLUTIONS } from "../../frontend/src/challenges/queue/solutions.js";
import { MONOTONIC_STACK_SOLUTIONS } from "../../frontend/src/challenges/monotonic-stack/solutions.js";
import { DEPTH_FIRST_SOLUTIONS } from "../../frontend/src/challenges/depth-first/solutions.js";
import { GRAPH_BREADTH_FIRST_SOLUTIONS } from "../../frontend/src/challenges/graph-breadth-first/solutions.js";
import { GRAPH_BELLMAN_FORD_SOLUTIONS } from "../../frontend/src/challenges/graph-bellman-ford/solutions.js";
import { STEP_TABLE_SOLUTIONS } from "../../frontend/src/challenges/step-table/solutions.js";
import { FEWEST_COINS_SOLUTIONS } from "../../frontend/src/challenges/fewest-coins/solutions.js";
import { KNAPSACK_SOLUTIONS } from "../../frontend/src/challenges/knapsack/solutions.js";
import { COMMON_SUBSEQUENCE_SOLUTIONS } from "../../frontend/src/challenges/common-subsequence/solutions.js";
import { EDIT_DISTANCE_SOLUTIONS } from "../../frontend/src/challenges/edit-distance/solutions.js";
import { GRAPH_HIERHOLZER_SOLUTIONS } from "../../frontend/src/challenges/graph-hierholzer/solutions.js";
import { GRAPH_FLOYD_WARSHALL_SOLUTIONS } from "../../frontend/src/challenges/graph-floyd-warshall/solutions.js";
import { GRAPH_DIJKSTRA_SOLUTIONS } from "../../frontend/src/challenges/graph-dijkstra/solutions.js";
import { GRAPH_SPANNING_TREE_SOLUTIONS } from "../../frontend/src/challenges/graph-spanning-tree/solutions.js";
import { GRAPH_UNION_FIND_SOLUTIONS } from "../../frontend/src/challenges/graph-union-find/solutions.js";
import { GRAPH_ORDER_SOLUTIONS } from "../../frontend/src/challenges/graph-order/solutions.js";
import { GRAPH_TWO_COLOURS_SOLUTIONS } from "../../frontend/src/challenges/graph-two-colours/solutions.js";
import { HEAP_SOLUTIONS } from "../../frontend/src/challenges/heap/solutions.js";
import { COMMON_ANCESTOR_SOLUTIONS } from "../../frontend/src/challenges/common-ancestor/solutions.js";
import { SEARCH_TREE_SOLUTIONS } from "../../frontend/src/challenges/search-tree/solutions.js";
import { BREADTH_FIRST_SOLUTIONS } from "../../frontend/src/challenges/breadth-first/solutions.js";
import { KADANE_SOLUTIONS } from "../../frontend/src/challenges/kadane/solutions.js";

const readJson = (path) => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), "utf8"));
const IDS = ["binary-search", "two-pointers", "sliding-window", "prefix-sum", "answer-search", "kadane", "linked-list", "fast-slow", "stack", "queue", "monotonic-stack", "depth-first", "breadth-first", "search-tree", "common-ancestor", "heap", "graph-breadth-first", "graph-two-colours", "graph-order", "graph-union-find", "graph-spanning-tree", "graph-dijkstra", "graph-bellman-ford", "graph-floyd-warshall", "graph-hierholzer", "step-table", "fewest-coins", "knapsack", "common-subsequence", "edit-distance"];

test("every stored expected answer satisfies the verifier", () => {
  for (const id of IDS) {
    const { visible } = readJson(`../../frontend/src/challenges/${id}/tests/tests.json`);
    const { hidden } = readJson(`../challenges/${id}.hidden.json`);
    for (const t of [...visible, ...hidden]) {
      if (t.input.length || t.input.depth) continue; // speed test: checked by running it below
      assert.ok(isCorrectAnswer(id, t.input, t.expected), `${id} ${t.id}`);
    }
  }
});

test("any valid resonance pair is accepted, invalid ones are not", () => {
  const input = { frequencies: [-10, -4, 1, 3, 8, 15], target: 11 };
  assert.ok(isCorrectAnswer("two-pointers", input, [-4, 15]));
  assert.ok(isCorrectAnswer("two-pointers", input, [3, 8]));
  assert.ok(!isCorrectAnswer("two-pointers", input, []));
  assert.ok(!isCorrectAnswer("two-pointers", input, [5, 6]));
  assert.ok(!isCorrectAnswer("two-pointers", { frequencies: [2, 9], target: 4 }, [2, 2]));
});

test("programs never contain the expected answers", () => {
  const tests = [{ input: { frequencies: [1, 2], target: 3 }, expected: [98765, 43210] }];
  for (const lang of ["cpp", "java", "python", "javascript"]) {
    assert.ok(!buildHarness(lang, "", tests, "two-pointers", "tag").includes("98765"), lang);
  }
});

test("a Java Solution class is placed beside Main, with imports first", () => {
  const code = "import java.util.List;\npublic class Solution { public int search(int[] a, int t) { return -1; } }";
  const out = buildHarness("java", code, [{ input: { arr: [1], target: 1 } }], "binary-search", "tag");
  assert.ok(out.indexOf("import java.util.List;") < out.indexOf("class Solution"));
  assert.ok(out.indexOf("class Solution") < out.indexOf("public class Main"));
  assert.ok(!out.includes("public class Solution"));
  assert.ok(out.includes("new Solution().search(arr, target)"));
});

const TIME_LIMIT_MS = 5000; // the same as the judge's

/** Runs a program for real. */
const runJs = (id, code, tests) =>
  spawnSync(process.execPath, ["-"], { input: buildHarness("javascript", code, tests, id, "tag"), encoding: "utf8", timeout: TIME_LIMIT_MS });

/** Whether each stored test accepts what the code printed. */
function checkAnswers(id, tests, stdout) {
  return tests.map((t, i) => isCorrectAnswer(id, t.input, JSON.parse(stdout.match(new RegExp(`tag:${i}\\] (.+)`))[1])));
}

function readTests(id) {
  const { visible } = readJson(`../../frontend/src/challenges/${id}/tests/tests.json`);
  const { hidden } = readJson(`../challenges/${id}.hidden.json`);
  return [...visible, ...hidden];
}

/** Like runJs, but lets other tests run meanwhile. A program over the time limit is killed. */
function runJsAside(id, code, tests) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["-"], { timeout: TIME_LIMIT_MS });
    let stdout = "";
    child.stdout.on("data", (data) => { stdout += data; });
    child.on("error", reject);
    child.on("close", (code, signal) => resolve({ stdout, isTooSlow: signal !== null }));
    child.stdin.end(buildHarness("javascript", code, tests, id, "tag"));
  });
}

async function assertOnlyFastPasses(id, fast, slow) {
  const tests = readTests(id);
  const right = await runJsAside(id, fast, tests);
  assert.ok(!right.isTooSlow, "the reference is too slow");
  checkAnswers(id, tests, right.stdout).forEach((isCorrect, i) => assert.ok(isCorrect, tests[i].id));
  assert.ok((await runJsAside(id, slow, tests)).isTooSlow, "the slow one should not finish");
}

// Each of these waits for a slow program to run out of time, so a few run at once
const speedTests = [];
const speedTest = (name, run) => speedTests.push([name, run]);

speedTest("two pointers: the reference passes every test, and trying every pair is too slow", async () => {
  await assertOnlyFastPasses("two-pointers", TWO_POINTERS_SOLUTIONS.javascript, `function findResonancePair(f, target) {
    for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) if (f[a] + f[b] === target) return [f[a], f[b]];
    return [];
  }`);
});

speedTest("sliding window: the reference passes every test, and re-adding is too slow", async () => {
  await assertOnlyFastPasses("sliding-window", SLIDING_WINDOW_SOLUTIONS.javascript, `function findCalmestStretch(m, k) {
    let best = Infinity;
    for (let s = 0; s + k <= m.length; s++) {
      let t = 0;
      for (let i = s; i < s + k; i++) t += m[i];
      if (t < best) best = t;
    }
    return best;
  }`);
});

speedTest("prefix sum: the reference passes every test, and walking again is too slow", async () => {
  await assertOnlyFastPasses("prefix-sum", PREFIX_SUM_SOLUTIONS.javascript, `function strikeDamage(field, strikes) {
    return strikes.map(([from, to]) => {
      let t = 0;
      for (let i = from; i <= to; i++) t += field[i];
      return t;
    });
  }`);
});

speedTest("answer search: the reference passes every test, and trying every strength is too slow", async () => {
  await assertOnlyFastPasses("answer-search", ANSWER_SEARCH_SOLUTIONS.javascript, `function weakestStrength(stones, shots) {
    for (let strength = Math.max(...stones.slice(0, 1000)); ; strength++) {
      let used = 1, carried = 0;
      for (const w of stones) {
        if (w > strength) { used = Infinity; break; }
        if (carried + w > strength) { used++; carried = 0; if (used > shots) break; }
        carried += w;
      }
      if (used <= shots) return strength;
    }
  }`);
});

test("answer search: only the weakest strength is accepted", () => {
  const input = { stones: [4, 3, 5, 2, 2, 6], shots: 3 };
  assert.ok(isCorrectAnswer("answer-search", input, 8));
  assert.ok(!isCorrectAnswer("answer-search", input, 7));
  assert.ok(!isCorrectAnswer("answer-search", input, 9));
});

speedTest("kadane: the reference passes every test, and trying every line is too slow", async () => {
  await assertOnlyFastPasses("kadane", KADANE_SOLUTIONS.javascript, `function strongestLine(a) {
    let best = -Infinity;
    for (let s = 0; s < a.length; s++) {
      let t = 0;
      for (let e = s; e < a.length; e++) {
        t += a[e];
        if (t > best) best = t;
      }
    }
    return best;
  }`);
});

test("kadane: an empty line is not an answer", () => {
  assert.ok(isCorrectAnswer("kadane", { strengths: [-6, -2, -5] }, -2));
  assert.ok(!isCorrectAnswer("kadane", { strengths: [-6, -2, -5] }, 0));
});

test("a challenge without a second value calls the function with the array alone", () => {
  for (const lang of ["cpp", "java"]) {
    const out = buildHarness(lang, "", [{ input: { strengths: [1, -2] } }], "kadane", "tag");
    assert.ok(out.includes("strongestLine(arr)") && !out.includes("target"), lang);
  }
});

speedTest("linked list: the reference passes every test, and walking to the end each time is too slow", async () => {
  await assertOnlyFastPasses("linked-list", LINKED_LIST_SOLUTIONS.javascript, `function reverseChain(head) {
    let turned = null, tail = null;
    while (head) {
      let before = null, last = head;
      while (last.next) { before = last; last = last.next; }
      if (before) before.next = null; else head = null;
      if (tail) tail.next = last; else turned = last;
      tail = last;
    }
    return turned;
  }`);
});

test("linked list: a chain that circles is wrong, not endless", () => {
  const circle = "function reverseChain(head) { if (head) head.next = head; return head; }";
  const program = buildHarness("javascript", circle, [{ input: { values: [1, 2] } }], "linked-list", "tag");
  const { stdout } = spawnSync(process.execPath, ["-"], { input: program, encoding: "utf8", timeout: TIME_LIMIT_MS });
  assert.ok(stdout.includes("[1,1,1]"));
});

speedTest("fast and slow: the reference passes every test, and checking every earlier room is too slow", async () => {
  await assertOnlyFastPasses("fast-slow", FAST_SLOW_SOLUTIONS.javascript, `function circleStart(head) {
    const seen = [];
    for (let room = head; room; room = room.next) {
      if (seen.includes(room)) return room;
      seen.push(room);
    }
    return null;
  }`);
});

speedTest("stack: the reference passes every test, and crossing out pairs is too slow", async () => {
  await assertOnlyFastPasses("stack", STACK_SOLUTIONS.javascript, `function isAnswered(words) {
    for (let before = ""; before !== words;) {
      before = words;
      words = words.replace("()", "").replace("[]", "").replace("{}", "");
    }
    return words === "";
  }`);
});

speedTest("queue: the reference passes every test, and moving everyone up is too slow", async () => {
  await assertOnlyFastPasses("queue", QUEUE_SOLUTIONS.javascript, `function serveInOrder(calls) {
    let line = [];
    const served = [];
    for (const ticket of calls) {
      if (ticket > 0) { line.push(ticket); continue; }
      served.push(line.length ? line[0] : -1);
      line = line.slice(1);
    }
    return served;
  }`);
});

speedTest("heap: the reference passes every test, and looking through every letter is too slow", async () => {
  await assertOnlyFastPasses("heap", HEAP_SOLUTIONS.javascript, `function sendMostUrgent(calls) {
    const letters = [];
    const sent = [];
    for (const urgency of calls) {
      if (urgency > 0) { letters.push(urgency); continue; }
      let most = 0;
      for (let i = 1; i < letters.length; i++) if (letters[i] > letters[most]) most = i;
      sent.push(letters.length ? letters.splice(most, 1)[0] : -1);
    }
    return sent;
  }`);
});

speedTest("heap: sorting again for every sending is too slow", async () => {
  await assertOnlyFastPasses("heap", HEAP_SOLUTIONS.javascript, `function sendMostUrgent(calls) {
    const letters = [];
    const sent = [];
    for (const urgency of calls) {
      if (urgency > 0) letters.push(urgency);
      else sent.push(letters.length ? letters.sort((a, b) => a - b).pop() : -1);
    }
    return sent;
  }`);
});

speedTest("first round: the reference passes every test, and looking through every bridge is too slow", async () => {
  await assertOnlyFastPasses("graph-breadth-first", GRAPH_BREADTH_FIRST_SOLUTIONS.javascript, `function fewestBridges(n, bridges, start, goal) {
    const stamps = new Array(n).fill(-1);
    stamps[start] = 0;
    {
      const line = [start];
      for (const at of line) for (const [a, b] of bridges) {
        const other = a === at ? b : b === at ? a : -1;
        if (other >= 0 && stamps[other] === -1) { stamps[other] = stamps[at] + 1; line.push(other); }
      }
    }
    return stamps[goal];
  }`);
});

speedTest("first round: going over all the bridges until nothing changes is too slow", async () => {
  await assertOnlyFastPasses("graph-breadth-first", GRAPH_BREADTH_FIRST_SOLUTIONS.javascript, `function fewestBridges(n, bridges, start, goal) {
    const stamps = new Array(n).fill(Infinity);
    stamps[start] = 0;
    for (let isChanged = true; isChanged;) {
      isChanged = false;
      for (const [a, b] of bridges) {
        if (stamps[a] + 1 < stamps[b]) { stamps[b] = stamps[a] + 1; isChanged = true; }
        else if (stamps[b] + 1 < stamps[a]) { stamps[a] = stamps[b] + 1; isChanged = true; }
      }
    }
    return stamps[goal] === Infinity ? -1 : stamps[goal];
  }`);
});

test("first round: the usual mistakes give a wrong number", () => {
  const tests = readTests("graph-breadth-first").filter(({ input }) => input.bridges);
  const right = GRAPH_BREADTH_FIRST_SOLUTIONS.javascript;
  const mistakes = {
    "bridges that go one way only": right.replace("        nextTo[b].push(a);\n", ""),
    "asking the newest island first": right.replace("for (const island of line) {", "while (line.length) { const island = line.pop();"),
    "forgetting the start's own stamp": right.replace("stamps[start] = 0;", "stamps[start] = 1;"),
  };
  for (const [name, code] of Object.entries(mistakes)) {
    assert.notEqual(code, right, name);
    assert.ok(!checkAnswers("graph-breadth-first", tests, runJs("graph-breadth-first", code, tests).stdout).every(Boolean), name);
  }
});

// The five trials of the Long Water, each with a program that tries every way
const TABLES = {
  "step-table": [STEP_TABLE_SOLUTIONS, `function fewestHonks(geese) {
    const from = (i) => (i >= geese.length ? 0 : geese[i] + Math.min(from(i + 1), from(i + 2)));
    return Math.min(from(0), from(1));
  }`, {
    "always beginning on the first step": (right) => right.replace("let twoBelow = 0;", "let twoBelow = Infinity;").replace("for (const count of geese) {", "for (const count of geese) {\n if (below === 0 && twoBelow === 0) below = Infinity;").replace("twoBelow = below;", "twoBelow = twoBelow === Infinity ? Infinity : below;"),
    "always ending on the last step": (right) => right.replace("return Math.min(below, twoBelow)", "return below"),
    "taking the quieter of the next two steps": () => `function fewestHonks(geese) {
      let [at, total] = [-1, 0];
      while (at < geese.length - 2) { at += geese[at + 1] <= geese[at + 2] ? 1 : 2; total += geese[at]; }
      return total;
    }`,
  }],
  "fewest-coins": [FEWEST_COINS_SOLUTIONS, `function fewestBuckets(sizes, jar) {
    if (jar === 0) return 0;
    const ways = sizes.filter((size) => size <= jar).map((size) => fewestBuckets(sizes, jar - size)).filter((count) => count >= 0);
    return ways.length ? 1 + Math.min(...ways) : -1;
  }`, {
    "the largest bucket first": () => `function fewestBuckets(sizes, jar) {
      let count = 0;
      for (const size of [...sizes].sort((a, b) => b - a)) { count += Math.floor(jar / size); jar %= size; }
      return jar === 0 ? count : -1;
    }`,
    "no answer for a jar that can't be filled": (right) => right.replace("fewest[jar] === Infinity ? -1 : ", ""),
    "each bucket only once": () => `function fewestBuckets(sizes, jar) {
      const fewest = [0, ...new Array(jar).fill(Infinity)];
      for (const size of sizes) for (let a = jar; a >= size; a--) fewest[a] = Math.min(fewest[a], fewest[a - size] + 1);
      return fewest[jar] === Infinity ? -1 : fewest[jar];
    }`,
  }],
  "knapsack": [KNAPSACK_SOLUTIONS, `function bestPack(limit, weights, worths) {
    const from = (i, room) => (i === weights.length ? 0 : Math.max(from(i + 1, room), weights[i] <= room ? worths[i] + from(i + 1, room - weights[i]) : 0));
    return from(0, limit);
  }`, {
    "packing something twice": (right) => right.replace("let room = limit; room >= weights[i]; room--", "let room = weights[i]; room <= limit; room++"),
    "the best worth for its weight first": () => `function bestPack(limit, weights, worths) {
      let total = 0;
      for (const i of weights.map((_, i) => i).sort((a, b) => worths[b] / weights[b] - worths[a] / weights[a])) {
        if (weights[i] <= limit) { limit -= weights[i]; total += worths[i]; }
      }
      return total;
    }`,
    "stopping one short of the limit": (right) => right.replace("room >= weights[i]", "room > weights[i]"),
  }],
  "common-subsequence": [COMMON_SUBSEQUENCE_SOLUTIONS, `function sharedDays(a, b) {
    const from = (i, j) => (i === a.length || j === b.length ? 0 : a[i] === b[j] ? 1 + from(i + 1, j + 1) : Math.max(from(i + 1, j), from(i, j + 1)));
    return from(0, 0);
  }`, {
    "tying the first day that fits": () => `function sharedDays(a, b) {
      let [j, count] = [0, 0];
      for (const day of a) { const k = b.indexOf(day, j); if (k >= 0) { j = k + 1; count++; } }
      return count;
    }`,
    "days that lie side by side": (right) => right.replace("Math.max(most[i - 1][j], most[i][j - 1])", "0"),
    "two threads on one day": (right) => right.replace("most[i - 1][j - 1] + 1", "most[i - 1][j] + 1"),
  }],
  "edit-distance": [EDIT_DISTANCE_SOLUTIONS, `function fewestChanges(from, to) {
    const go = (i, j) => (i === 0 ? j : j === 0 ? i : from[i - 1] === to[j - 1] ? go(i - 1, j - 1) : 1 + Math.min(go(i - 1, j), go(i, j - 1), go(i - 1, j - 1)));
    return go(from.length, to.length);
  }`, {
    "comparing letter by letter": () => `function fewestChanges(from, to) {
      let count = Math.abs(from.length - to.length);
      for (let i = 0; i < Math.min(from.length, to.length); i++) if (from[i] !== to[i]) count++;
      return count;
    }`,
    "never turning a letter into another": (right) => right.replace("fewest[i - 1][j - 1], // change", ""),
    "forgetting the first row": (right) => right.replace("fewest[0][j] = j;", ""),
  }],
};

for (const [id, [{ javascript }, slow, mistakes]] of Object.entries(TABLES)) {
  speedTest(`${id}: the reference passes every test, and trying every way is too slow`, () => assertOnlyFastPasses(id, javascript, slow));

  test(`${id}: the usual mistakes give a wrong answer`, () => {
    const tests = readTests(id).filter(({ input }) => JSON.stringify(input).length < 500 && !(input.length || input.jar > 1000));
    for (const [name, spoil] of Object.entries(mistakes)) {
      const code = spoil(javascript);
      assert.notEqual(code, javascript, name);
      assert.ok(!checkAnswers(id, tests, runJs(id, code, tests).stdout).every(Boolean), name);
    }
  });
}

speedTest("last round: the reference passes every test, and looking through all roads at every step is too slow", async () => {
  await assertOnlyFastPasses("graph-hierholzer", GRAPH_HIERHOLZER_SOLUTIONS.javascript, `function everyRoadOnce(n, roads) {
    const count = new Array(n).fill(0);
    for (const [a, b] of roads) { count[a]++; count[b]++; }
    const odd = count.map((c, town) => town).filter((town) => count[town] % 2);
    if (odd.length > 2) return [];
    const walked = roads.map(() => false);
    const string = [odd.length ? odd[0] : 0];
    const round = [];
    while (string.length) {
      const at = string[string.length - 1];
      let best = -1, to = n;
      for (let i = 0; i < roads.length; i++) {
        if (walked[i] || (roads[i][0] !== at && roads[i][1] !== at)) continue;
        const other = roads[i][0] === at ? roads[i][1] : roads[i][0];
        if (other < to) { to = other; best = i; }
      }
      if (best < 0) round.push(string.pop());
      else { walked[best] = true; string.push(to); }
    }
    return round.length === roads.length + 1 ? round.reverse() : [];
  }`);
});

const ROUND_MISTAKES = {
  "stopping when stuck": (right) => right.replace("while (string.length > 0) {", "for (;;) {")
    .replace("round.push(string.pop()); // stuck: write it down and go back", "return string.length === roads.length + 1 ? string : [];"),
  "forgetting to read it backwards": (right) => right.replace("round.reverse()", "round"),
  "always beginning in town 0": (right) => right.replace("odd.length > 0 ? odd[0] : 0", "0"),
  "beginning at the larger odd town": (right) => right.replace("odd[0] : 0", "odd[odd.length - 1] : 0"),
  "not counting the roads": (right) => right.replace("if (odd.length > 2) return [];", "").replace("round.length === roads.length + 1 ? round.reverse() : []", "round.reverse()"),
  "roads that nobody can reach": (right) => right.replace("round.length === roads.length + 1 ? round.reverse() : []", "round.reverse()"),
  "the largest number first": (right) => right.replace("y[0] - x[0]", "x[0] - y[0]"),
  "walking a road back again": (right) => right.replace("walked[road] = true;", ""),
};

test("last round: the usual mistakes give a wrong round", () => {
  const tests = readTests("graph-hierholzer").filter(({ input }) => input.roads);
  const right = GRAPH_HIERHOLZER_SOLUTIONS.javascript;
  for (const [name, spoil] of Object.entries(ROUND_MISTAKES)) {
    const code = spoil(right);
    assert.notEqual(code, right, name);
    assert.ok(!checkAnswers("graph-hierholzer", tests, runJs("graph-hierholzer", code, tests).stdout).every(Boolean), name);
  }
});

speedTest("table of towns: the reference passes every test, and trying every way is too slow", async () => {
  await assertOnlyFastPasses("graph-floyd-warshall", GRAPH_FLOYD_WARSHALL_SOLUTIONS.javascript, `function everyPrice(n, roads) {
    const roadsFrom = Array.from({ length: n }, () => []);
    for (const [from, to, price] of roads) roadsFrom[from].push([to, price]);
    return roadsFrom.map((_, start) => {
      const best = new Array(n).fill(1000000);
      const isOnWay = new Array(n).fill(false);
      const walk = (town, price) => {
        best[town] = Math.min(best[town], price);
        isOnWay[town] = true;
        for (const [to, cost] of roadsFrom[town]) if (!isOnWay[to]) walk(to, price + cost);
        isOnWay[town] = false;
      };
      walk(start, 0);
      return best;
    });
  }`);
});

const TABLE_MISTAKES = {
  "opening the towns in the innermost loop": (right) => right.replace("let open = 0; open < n; open++", "let from = 0; from < n; from++")
    .replace("let from = 0; from < n; from++) {\n            if (table[from][open] === NO_WAY) continue;", "let to = 0; to < n; to++) {")
    .replace("let to = 0; to < n; to++) {\n                if (table[open][to] === NO_WAY) continue;", "let open = 0; open < n; open++) {\n if (table[from][open] === NO_WAY || table[open][to] === NO_WAY) continue;"),
  "a gift on top of no way": (right) => right.replace(/ +if \(table.*continue;\n/g, ""),
  "the last road between two towns instead of the cheapest": (right) => right.replace("Math.min(table[from][to], price)", "price"),
  "roads that go both ways": (right) => right.replace("of roads)", "of [...roads, ...roads.map(([a, b, c]) => [b, a, c])])"),
  "a town that costs something to itself": (right) => right.replace("table[town][town] = 0", "table[town][town] = NO_WAY"),
  "never opening the last town": (right) => right.replace("open < n;", "open < n - 1;"),
};

test("table of towns: the usual mistakes give a wrong table", () => {
  const tests = readTests("graph-floyd-warshall").filter(({ input }) => input.roads);
  const right = GRAPH_FLOYD_WARSHALL_SOLUTIONS.javascript;
  for (const [name, spoil] of Object.entries(TABLE_MISTAKES)) {
    const code = spoil(right);
    assert.notEqual(code, right, name);
    assert.ok(!checkAnswers("graph-floyd-warshall", tests, runJs("graph-floyd-warshall", code, tests).stdout).every(Boolean), name);
  }
});

speedTest("generous road: the reference passes every test, and trying every way is too slow", async () => {
  await assertOnlyFastPasses("graph-bellman-ford", GRAPH_BELLMAN_FORD_SOLUTIONS.javascript, `function pricesWithGifts(n, roads) {
    const roadsFrom = Array.from({ length: n }, () => []);
    for (const [from, to, price] of roads) roadsFrom[from].push([to, price]);
    const best = new Array(n).fill(Infinity);
    const isOnWay = new Array(n).fill(null);
    let pays = false;
    const walk = (town, price) => {
      best[town] = Math.min(best[town], price);
      isOnWay[town] = price;
      for (const [to, cost] of roadsFrom[town]) {
        if (isOnWay[to] === null) walk(to, price + cost);
        else if (price + cost < isOnWay[to]) pays = true;
      }
      isOnWay[town] = null;
    };
    walk(0, 0);
    return pays ? [] : best;
  }`);
});

test("generous road: the usual mistakes give a wrong list", () => {
  const tests = readTests("graph-bellman-ford").filter(({ input }) => input.roads);
  const right = GRAPH_BELLMAN_FORD_SOLUTIONS.javascript;
  const mistakes = {
    "going through the roads only once": right.replace("return prices; // the", "continue; // the").replace("round <= n", "round <= 1").replace("return [];", "return prices;"),
    "stopping one round too early": right.replace("round <= n", "round < n"),
    "never noticing the circle": right.replace("return [];", "return prices;"),
    "taking the same price for a lower one": right.replace("< prices[to]", "<= prices[to]"),
    "roads that go both ways": right.replace("of roads)", "of [...roads, ...roads.map(([a, b, c]) => [b, a, c])])"),
    "the goat's list, where a settled town stays settled": `function pricesWithGifts(n, roads) {
      const prices = new Array(n).fill(Infinity);
      const open = new Set(prices.keys());
      prices[0] = 0;
      while (open.size) {
        const town = [...open].reduce((a, b) => (prices[b] < prices[a] ? b : a));
        open.delete(town);
        for (const [from, to, price] of roads) if (from === town && open.has(to)) prices[to] = Math.min(prices[to], prices[from] + price);
      }
      return prices;
    }`,
  };
  for (const [name, code] of Object.entries(mistakes)) {
    assert.notEqual(code, right, name);
    assert.ok(!checkAnswers("graph-bellman-ford", tests, runJs("graph-bellman-ford", code, tests).stdout).every(Boolean), name);
  }
});

speedTest("toll gates: the reference passes every test, and looking through every town for the cheapest is too slow", async () => {
  await assertOnlyFastPasses("graph-dijkstra", GRAPH_DIJKSTRA_SOLUTIONS.javascript, `function cheapestWay(n, roads, start, goal) {
    const roadsFrom = Array.from({ length: n }, () => []);
    for (const [a, b, price] of roads) { roadsFrom[a].push([b, price]); roadsFrom[b].push([a, price]); }
    const best = new Array(n).fill(Infinity);
    const isSettled = new Array(n).fill(false);
    best[start] = 0;
    for (;;) {
      let town = -1;
      for (let i = 0; i < n; i++) if (!isSettled[i] && best[i] < Infinity && (town < 0 || best[i] < best[town])) town = i;
      if (town < 0) return -1;
      if (town === goal) return best[town];
      isSettled[town] = true;
      for (const [next, toll] of roadsFrom[town]) best[next] = Math.min(best[next], best[town] + toll);
    }
  }`);
});

speedTest("toll gates: taking the towns in the order they were found, again and again, is too slow", async () => {
  await assertOnlyFastPasses("graph-dijkstra", GRAPH_DIJKSTRA_SOLUTIONS.javascript, `function cheapestWay(n, roads, start, goal) {
    const roadsFrom = Array.from({ length: n }, () => []);
    for (const [a, b, price] of roads) { roadsFrom[a].push([b, price]); roadsFrom[b].push([a, price]); }
    const best = new Array(n).fill(Infinity);
    const isInLine = new Array(n).fill(false);
    best[start] = 0;
    let line = [start];
    while (line.length > 0) {
      const next = [];
      for (const town of line) {
        isInLine[town] = false;
        for (const [other, toll] of roadsFrom[town]) {
          if (best[town] + toll >= best[other]) continue;
          best[other] = best[town] + toll;
          if (!isInLine[other]) { isInLine[other] = true; next.push(other); }
        }
      }
      line = next;
    }
    return best[goal] === Infinity ? -1 : best[goal];
  }`);
});

test("toll gates: the usual mistakes give a wrong price", () => {
  const tests = readTests("graph-dijkstra").filter(({ input }) => input.roads);
  const right = GRAPH_DIJKSTRA_SOLUTIONS.javascript;
  const mistakes = {
    "roads that go one way only": right.replace("        roadsFrom[b].push([a, price]);\n", ""),
    "counting gates instead of coins": right.replace("roadsFrom[a].push([b, price]);", "roadsFrom[a].push([b, 1]);").replace("roadsFrom[b].push([a, price]);", "roadsFrom[b].push([a, 1]);"),
    "keeping the first price of a town": right.replace("price + toll < best[next]", "best[next] === Infinity"),
    "going on to the cheapest road, not the cheapest town": right.replace("add([best[next], next]);", "add([toll, next]);"),
    "stopping when the goal is on the list": right.replace("add([best[next], next]);", "add([best[next], next]);\n                if (next === goal) return best[next];"),
    "forgetting that there may be no way": right.replace("return -1;", "return best[goal];"),
  };
  for (const [name, code] of Object.entries(mistakes)) {
    assert.notEqual(code, right, name);
    assert.ok(!checkAnswers("graph-dijkstra", tests, runJs("graph-dijkstra", code, tests).stdout).every(Boolean), name);
  }
});

speedTest("least rope: the reference passes every test, and tying captains without a rule is too slow", async () => {
  const right = GRAPH_SPANNING_TREE_SOLUTIONS.javascript;
  const noRule = right.replace("above[island] = above[above[island]]; // everybody we ask moves one step up", "");
  assert.notEqual(noRule, right);
  await assertOnlyFastPasses("graph-spanning-tree", right, noRule);
});

speedTest("least rope: growing one raft with a heap is fast too, and looking at all ropes each time is too slow", async () => {
  await assertOnlyFastPasses("graph-spanning-tree", `function leastRope(n, ropes) {
    const next = Array.from({ length: n }, () => []);
    for (const [a, b, length] of ropes) { next[a].push([length, b]); next[b].push([length, a]); }
    const heap = [[0, 0]];
    const push = (item) => {
      let i = heap.push(item) - 1;
      while (i > 0 && heap[(i - 1) >> 1][0] > item[0]) { heap[i] = heap[(i - 1) >> 1]; i = (i - 1) >> 1; }
      heap[i] = item;
    };
    const pop = () => {
      const [top, last] = [heap[0], heap.pop()];
      if (heap.length === 0) return top;
      let i = 0;
      for (;;) {
        let child = 2 * i + 1;
        if (child + 1 < heap.length && heap[child + 1][0] < heap[child][0]) child++;
        if (child >= heap.length || heap[child][0] >= last[0]) break;
        heap[i] = heap[child];
        i = child;
      }
      heap[i] = last;
      return top;
    };
    const isJoined = new Array(n).fill(false);
    let total = 0, count = 0;
    while (heap.length > 0) {
      const [length, island] = pop();
      if (isJoined[island]) continue;
      isJoined[island] = true;
      total += length;
      count++;
      for (const rope of next[island]) if (!isJoined[rope[1]]) push(rope);
    }
    return count === n ? total : -1;
  }`, `function leastRope(n, ropes) {
    const isJoined = new Array(n).fill(false);
    isJoined[0] = true;
    let total = 0;
    for (let count = 1; count < n; count++) {
      let best = null;
      for (const rope of ropes) if (isJoined[rope[0]] !== isJoined[rope[1]] && (!best || rope[2] < best[2])) best = rope;
      if (!best) return -1;
      isJoined[best[0]] = isJoined[best[1]] = true;
      total += best[2];
    }
    return total;
  }`);
});

test("least rope: the usual mistakes give a wrong answer", () => {
  const tests = readTests("graph-spanning-tree").filter(({ input }) => input.ropes);
  const right = GRAPH_SPANNING_TREE_SOLUTIONS.javascript;
  const mistakes = {
    "taking the ropes as they come": right.replace(".sort((x, y) => x[2] - y[2])", ""),
    "the longest first": right.replace("x[2] - y[2]", "y[2] - x[2]"),
    "tying the islands and not their captains": right.replace("above[first] = second;", "above[a] = b;"),
    "the cheapest ropes, whatever they join": right.replace("if (first === second) continue;", "if (left === 0) break;"),
    "forgetting that it may be impossible": right.replace("left === 0 ? total : -1", "total"),
  };
  for (const [name, code] of Object.entries(mistakes)) {
    assert.notEqual(code, right, name);
    assert.ok(!checkAnswers("graph-spanning-tree", tests, runJs("graph-spanning-tree", code, tests).stdout).every(Boolean), name);
  }
});

speedTest("loose isles: the reference passes every test, and always tying the first under the second is too slow", async () => {
  await assertOnlyFastPasses("graph-union-find", GRAPH_UNION_FIND_SOLUTIONS.javascript, `function sameRaft(n, calls) {
    const above = Array.from({ length: n }, (_, i) => i);
    const find = (i) => { while (above[i] !== i) i = above[i]; return i; };
    const answers = [];
    for (const [isRope, a, b] of calls) {
      const [x, y] = [find(a), find(b)];
      if (isRope) above[x] = y; else answers.push(x === y ? 1 : 0);
    }
    return answers;
  }`);
});

speedTest("loose isles: either habit alone is enough, and tying the second under the first is too slow", async () => {
  const right = GRAPH_UNION_FIND_SOLUTIONS.javascript;
  const noSizes = right.replace("sizes[small] > sizes[large]", "false");
  assert.notEqual(noSizes, right);
  await assertOnlyFastPasses("graph-union-find", noSizes, `function sameRaft(n, calls) {
    const above = Array.from({ length: n }, (_, i) => i);
    const find = (i) => { while (above[i] !== i) i = above[i]; return i; };
    const answers = [];
    for (const [isRope, a, b] of calls) {
      const [x, y] = [find(a), find(b)];
      if (isRope) above[y] = x; else answers.push(x === y ? 1 : 0);
    }
    return answers;
  }`);
});

speedTest("loose isles: giving a whole raft its new captain is too slow", async () => {
  await assertOnlyFastPasses("graph-union-find", `function sameRaft(n, calls) {
    const above = Array.from({ length: n }, (_, i) => i);
    const sizes = new Array(n).fill(1);
    const find = (i) => { while (above[i] !== i) i = above[i]; return i; };
    const answers = [];
    for (const [isRope, a, b] of calls) {
      const [x, y] = [find(a), find(b)];
      if (!isRope) { answers.push(x === y ? 1 : 0); continue; }
      if (x === y) continue;
      const [small, large] = sizes[x] > sizes[y] ? [y, x] : [x, y];
      above[small] = large;
      sizes[large] += sizes[small];
    }
    return answers;
  }`, `function sameRaft(n, calls) {
    const captains = Array.from({ length: n }, (_, i) => i);
    const answers = [];
    for (const [isRope, a, b] of calls) {
      const [x, y] = [captains[a], captains[b]];
      if (!isRope) answers.push(x === y ? 1 : 0);
      else if (x !== y) for (let i = 0; i < n; i++) if (captains[i] === x) captains[i] = y;
    }
    return answers;
  }`);
});

test("loose isles: the usual mistakes give a wrong answer", () => {
  const tests = readTests("graph-union-find").filter(({ input }) => input.calls);
  const right = GRAPH_UNION_FIND_SOLUTIONS.javascript;
  const mistakes = {
    "tying the islands and not their captains": right.replace("above[small] = large;", "above[a] = b;").replace("while (above[island] !== captain) {", "while (false) {"),
    "asking only one step up": right.replace("while (above[captain] !== captain) captain", "captain").replace("while (above[island] !== captain) {", "while (false) {"),
    "answering at the end": right.replace("answers.push(small === large ? 1 : 0);", "answers.push([a, b]);").replace("return answers;", "return answers.map(([a, b]) => (findCaptain(a) === findCaptain(b) ? 1 : 0));"),
    "answering the ropes too": right.replace("if (!isRope) {", "if (isRope) answers.push(1); if (!isRope) {"),
  };
  for (const [name, code] of Object.entries(mistakes)) {
    assert.notEqual(code, right, name);
    assert.ok(!checkAnswers("graph-union-find", tests, runJs("graph-union-find", code, tests).stdout).every(Boolean), name);
  }
});

speedTest("after-yous: the reference passes every test, and looking for the next zero from the start is too slow", async () => {
  await assertOnlyFastPasses("graph-order", GRAPH_ORDER_SOLUTIONS.javascript, `function startingOrder(n, ribbons) {
    const lets = Array.from({ length: n }, () => []);
    const numbers = new Array(n).fill(0);
    for (const [a, b] of ribbons) { lets[a].push(b); numbers[b]++; }
    const order = [];
    for (;;) {
      const clerk = numbers.indexOf(0);
      if (clerk < 0) return order.length === n ? order : [];
      numbers[clerk] = -1;
      order.push(clerk);
      for (const other of lets[clerk]) numbers[other]--;
    }
  }`);
});

speedTest("after-yous: going over all the ribbons until nothing changes is too slow", async () => {
  await assertOnlyFastPasses("graph-order", GRAPH_ORDER_SOLUTIONS.javascript, `function startingOrder(n, ribbons) {
    const turn = new Array(n).fill(0);
    for (let round = 0, isChanged = true; isChanged; round++) {
      if (round > n) return [];
      isChanged = false;
      for (const [a, b] of ribbons) if (turn[b] <= turn[a]) { turn[b] = turn[a] + 1; isChanged = true; }
    }
    return turn.map((_, i) => i).sort((a, b) => turn[a] - turn[b]);
  }`);
});

test("after-yous: every order that works is accepted, and nothing else", () => {
  const input = { n: 5, ribbons: [[0, 2], [1, 2], [2, 3], [2, 4]] };
  for (const order of [[0, 1, 2, 3, 4], [1, 0, 2, 4, 3]]) assert.ok(isCorrectAnswer("graph-order", input, order));
  for (const order of [[], [0, 2, 1, 3, 4], [0, 1, 2, 3], [0, 1, 2, 3, 3], [0, 1, 2, 3, 4, 4], [0, 1, 2, 3, 5], null, true]) assert.ok(!isCorrectAnswer("graph-order", input, order), JSON.stringify(order));
  const circle = { n: 3, ribbons: [[0, 1], [1, 0]] };
  assert.ok(isCorrectAnswer("graph-order", circle, []));
  for (const order of [[2], [0, 1, 2], null]) assert.ok(!isCorrectAnswer("graph-order", circle, order));
});

test("after-yous: the usual mistakes give a wrong order", () => {
  const tests = readTests("graph-order").filter(({ input }) => input.ribbons);
  const right = GRAPH_ORDER_SOLUTIONS.javascript;
  const mistakes = {
    "reading the ribbons the wrong way round": right.replace("[a, b] of ribbons", "[b, a] of ribbons"),
    "giving back whoever could go in": right.replace("line.length === n ? line : []", "line"),
    "joining the line when the first one has gone in": right.replace("if (numbers[other] === 0) line.push", "if (!line.includes(other)) line.push"),
    "sorting by the number at the start": "const startingOrder = (n, ribbons) => { const c = new Array(n).fill(0); ribbons.forEach(([, b]) => c[b]++); return c.map((_, i) => i).sort((a, b) => c[a] - c[b]); };",
    "starting from the first clerk only": right.replace("i < n; i++", "i < 1; i++"),
  };
  for (const [name, code] of Object.entries(mistakes)) {
    assert.notEqual(code, right, name);
    const { stdout } = runJs("graph-order", code, tests);
    assert.ok(!checkAnswers("graph-order", tests, stdout).every(Boolean), name);
  }
});

speedTest("two postmasters: the reference passes every test, and going over all the bridges until nothing changes is too slow", async () => {
  await assertOnlyFastPasses("graph-two-colours", GRAPH_TWO_COLOURS_SOLUTIONS.javascript, `function canBeShared(n, bridges) {
    const flags = new Array(n).fill(0);
    for (let first = 0; first < n; first++) {
      if (flags[first] !== 0) continue;
      flags[first] = 1;
      for (let isChanged = true; isChanged;) {
        isChanged = false;
        for (const [a, b] of bridges) {
          if (flags[a] !== 0 && flags[a] === flags[b]) return false;
          if (flags[a] !== 0 && flags[b] === 0) { flags[b] = -flags[a]; isChanged = true; }
          if (flags[b] !== 0 && flags[a] === 0) { flags[a] = -flags[b]; isChanged = true; }
        }
      }
    }
    return true;
  }`);
});

test("two postmasters: the usual mistakes give a wrong answer", () => {
  const tests = readTests("graph-two-colours").filter(({ input }) => input.bridges);
  const right = GRAPH_TWO_COLOURS_SOLUTIONS.javascript;
  const mistakes = {
    "only the first piece": right.replace("first < n", "first < 1"),
    "bridges that go one way only": right.replace("        nextTo[b].push(a);\n", ""),
    "never checking a flag that is there": right.replace("if (flags[other] === flags[island]) return false;", ""),
    "counting the bridges": "const canBeShared = (n, bridges) => bridges.length % 2 === 0;",
    "even and odd numbers": "const canBeShared = (n, bridges) => bridges.every(([a, b]) => a % 2 !== b % 2);",
    "any circle is trouble": "const canBeShared = (n, bridges) => bridges.length < n;",
  };
  for (const [name, code] of Object.entries(mistakes)) {
    assert.notEqual(code, right, name);
    assert.ok(!checkAnswers("graph-two-colours", tests, runJs("graph-two-colours", code, tests).stdout).every(Boolean), name);
  }
});

test("two postmasters: a function that calls itself runs out of string on the long ring", () => {
  const tests = readTests("graph-two-colours");
  const { stdout } = runJs("graph-two-colours", `function canBeShared(n, bridges) {
    const nextTo = Array.from({ length: n }, () => []);
    for (const [a, b] of bridges) { nextTo[a].push(b); nextTo[b].push(a); }
    const flags = new Array(n).fill(0);
    const visit = (island, flag) => {
      if (flags[island]) return flags[island] === flag;
      flags[island] = flag;
      return nextTo[island].every((other) => visit(other, -flag));
    };
    return flags.every((_, i) => flags[i] || visit(i, 1));
  }`, tests);
  const failed = tests.filter((_, i) => /EXCEPTION/.test(stdout.match(new RegExp(`tag:${i}\\] (.+)`))[1])).map(({ input }) => input.length);
  assert.deepEqual(failed, [200000, 200001]);
});

test("heap: sinking to the left only sends the wrong letters", () => {
  const tests = readTests("heap").filter(({ input }) => input.calls);
  const leftOnly = HEAP_SOLUTIONS.javascript.replace(/\n +if \(right < heap[^\n]+/, "");
  assert.notEqual(leftOnly, HEAP_SOLUTIONS.javascript);
  assert.ok(!checkAnswers("heap", tests, runJs("heap", leftOnly, tests).stdout).every(Boolean));
});

speedTest("monotonic stack: the reference passes every test, and looking along the row is too slow", async () => {
  await assertOnlyFastPasses("monotonic-stack", MONOTONIC_STACK_SOLUTIONS.javascript, `function whoAnswers(heights) {
    return heights.map((height, i) => {
      for (let j = i + 1; j < heights.length; j++) if (heights[j] > height) return heights[j];
      return -1;
    });
  }`);
});

test("depth first: the reference passes every test, and other orders do not", () => {
  const tests = readTests("depth-first");
  const code = DEPTH_FIRST_SOLUTIONS.javascript;
  assert.ok(checkAnswers("depth-first", tests, runJs("depth-first", code, tests).stdout).every(Boolean));

  const knotFirst = code.replace(/( +walk\(knot\.left\);\n)( +values\.push\(knot\.val\);\n)/, "$2$1");
  assert.notEqual(knotFirst, code);
  assert.ok(!checkAnswers("depth-first", tests, runJs("depth-first", knotFirst, tests).stdout).every(Boolean));
});

speedTest("breadth first: the reference passes every test, and starting from the top for each row is too slow", async () => {
  await assertOnlyFastPasses("breadth-first", BREADTH_FIRST_SOLUTIONS.javascript, `function brightestOfEachRow(root) {
    const brightest = [];
    for (let row = 0; ; row++) {
      let best = -Infinity;
      const line = [[root, 0]];
      while (line.length) {
        const [lantern, depth] = line.pop();
        if (!lantern) continue;
        if (depth === row) { best = Math.max(best, lantern.val); continue; }
        line.push([lantern.left, depth + 1], [lantern.right, depth + 1]);
      }
      if (best === -Infinity) return brightest;
      brightest.push(best);
    }
  }`);
});

test("breadth first: the first or last lantern of a row is not always the brightest", () => {
  const tests = readTests("breadth-first").filter((t) => t.input.tree);
  for (const end of ["row[0].val", "row.at(-1).val"]) {
    const code = BREADTH_FIRST_SOLUTIONS.javascript.replace("brightest.push(best)", `brightest.push(${end})`);
    assert.ok(!checkAnswers("breadth-first", tests, runJs("breadth-first", code, tests).stdout).every(Boolean), end);
  }
});

test("search tree: the reference passes every test, and shortcuts do not", () => {
  const tests = readTests("search-tree");
  const passes = (code) => checkAnswers("search-tree", tests, runJs("search-tree", code, tests).stdout).every(Boolean);
  assert.ok(passes(SEARCH_TREE_SOLUTIONS.javascript));

  // Each nest only against the one above it
  assert.ok(!passes(`function isInOrder(n) {
    return !n || ((!n.left || n.left.val < n.val) && (!n.right || n.right.val > n.val) && isInOrder(n.left) && isInOrder(n.right));
  }`));
  // Limits that a real number can reach
  assert.ok(!passes(`function isInOrder(n, a = -2147483647, b = 2147483647) {
    return !n || (n.val > a && n.val < b && isInOrder(n.left, a, n.val) && isInOrder(n.right, n.val, b));
  }`));
  // The same number twice
  assert.ok(!passes(`function isInOrder(n, a = -Infinity, b = Infinity) {
    return !n || (n.val >= a && n.val <= b && isInOrder(n.left, a, n.val) && isInOrder(n.right, n.val, b));
  }`));
  assert.ok(!passes("function isInOrder() { return true; }"));
  assert.ok(!passes("function isInOrder() { return false; }"));
});

test("common ancestor: the reference passes every test, and shortcuts do not", () => {
  const tests = readTests("common-ancestor");
  const passes = (code) => checkAnswers("common-ancestor", tests, runJs("common-ancestor", code, tests).stdout).every(Boolean);
  assert.ok(passes(COMMON_ANCESTOR_SOLUTIONS.javascript));

  // Trusting the values to be sorted, as in a search tree
  assert.ok(!passes(`function whereTheyMeet(n, a, b) {
    while (n && (n.val - a) * (n.val - b) > 0) n = a < n.val ? n.left : n.right;
    return n ? n.val : null;
  }`));
  // Forgetting that one of the two can be the answer
  assert.ok(!passes(`function whereTheyMeet(root, a, b) {
    let best = null;
    const count = (n) => {
      if (!n) return 0;
      const below = [count(n.left), count(n.right)];
      if (below[0] && below[1]) best = n.val;
      return below[0] + below[1] + (n.val === a || n.val === b ? 1 : 0);
    };
    count(root);
    return best;
  }`));
  assert.ok(!passes("function whereTheyMeet(root) { return root.val; }"));
  assert.ok(!passes("function whereTheyMeet(root, a) { return a; }"));
});

describe("speed", { concurrency: 4 }, () => {
  speedTests.forEach(([name, run]) => test(name, run));
});
