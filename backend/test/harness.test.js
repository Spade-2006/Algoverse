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
import { FAST_SLOW_SOLUTIONS } from "../../frontend/src/challenges/fast-slow/solutions.js";
import { STACK_SOLUTIONS } from "../../frontend/src/challenges/stack/solutions.js";
import { QUEUE_SOLUTIONS } from "../../frontend/src/challenges/queue/solutions.js";
import { MONOTONIC_STACK_SOLUTIONS } from "../../frontend/src/challenges/monotonic-stack/solutions.js";
import { DEPTH_FIRST_SOLUTIONS } from "../../frontend/src/challenges/depth-first/solutions.js";
import { GRAPH_BREADTH_FIRST_SOLUTIONS } from "../../frontend/src/challenges/graph-breadth-first/solutions.js";
import { GRAPH_TWO_COLOURS_SOLUTIONS } from "../../frontend/src/challenges/graph-two-colours/solutions.js";
import { HEAP_SOLUTIONS } from "../../frontend/src/challenges/heap/solutions.js";
import { COMMON_ANCESTOR_SOLUTIONS } from "../../frontend/src/challenges/common-ancestor/solutions.js";
import { SEARCH_TREE_SOLUTIONS } from "../../frontend/src/challenges/search-tree/solutions.js";
import { BREADTH_FIRST_SOLUTIONS } from "../../frontend/src/challenges/breadth-first/solutions.js";
import { KADANE_SOLUTIONS } from "../../frontend/src/challenges/kadane/solutions.js";

const readJson = (path) => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), "utf8"));
const IDS = ["binary-search", "two-pointers", "sliding-window", "prefix-sum", "answer-search", "kadane", "linked-list", "fast-slow", "stack", "queue", "monotonic-stack", "depth-first", "breadth-first", "search-tree", "common-ancestor", "heap", "graph-breadth-first", "graph-two-colours"];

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
