import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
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
import { COMMON_ANCESTOR_SOLUTIONS } from "../../frontend/src/challenges/common-ancestor/solutions.js";
import { SEARCH_TREE_SOLUTIONS } from "../../frontend/src/challenges/search-tree/solutions.js";
import { BREADTH_FIRST_SOLUTIONS } from "../../frontend/src/challenges/breadth-first/solutions.js";
import { KADANE_SOLUTIONS } from "../../frontend/src/challenges/kadane/solutions.js";

const readJson = (path) => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), "utf8"));
const IDS = ["binary-search", "two-pointers", "sliding-window", "prefix-sum", "answer-search", "kadane", "linked-list", "fast-slow", "stack", "queue", "monotonic-stack", "depth-first", "breadth-first", "search-tree", "common-ancestor"];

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

/** Runs both programs for real, under the time limit the judge uses. */
const runJs = (id, code, tests) =>
  spawnSync(process.execPath, ["-"], { input: buildHarness("javascript", code, tests, id, "tag"), encoding: "utf8", timeout: 5000 });

/** Whether each stored test accepts what the code printed. */
function checkAnswers(id, tests, stdout) {
  return tests.map((t, i) => isCorrectAnswer(id, t.input, JSON.parse(stdout.match(new RegExp(`tag:${i}\\] (.+)`))[1])));
}

function readTests(id) {
  const { visible } = readJson(`../../frontend/src/challenges/${id}/tests/tests.json`);
  const { hidden } = readJson(`../challenges/${id}.hidden.json`);
  return [...visible, ...hidden];
}

function assertOnlyFastPasses(id, fast, slow) {
  const tests = readTests(id);
  checkAnswers(id, tests, runJs(id, fast, tests).stdout).forEach((isCorrect, i) => assert.ok(isCorrect, tests[i].id));
  assert.equal(runJs(id, slow, tests).error?.code, "ETIMEDOUT");
}

test("sliding window: the reference passes every test, and re-adding is too slow", () => {
  assertOnlyFastPasses("sliding-window", SLIDING_WINDOW_SOLUTIONS.javascript, `function findCalmestStretch(m, k) {
    let best = Infinity;
    for (let s = 0; s + k <= m.length; s++) {
      let t = 0;
      for (let i = s; i < s + k; i++) t += m[i];
      if (t < best) best = t;
    }
    return best;
  }`);
});

test("prefix sum: the reference passes every test, and walking again is too slow", () => {
  assertOnlyFastPasses("prefix-sum", PREFIX_SUM_SOLUTIONS.javascript, `function strikeDamage(field, strikes) {
    return strikes.map(([from, to]) => {
      let t = 0;
      for (let i = from; i <= to; i++) t += field[i];
      return t;
    });
  }`);
});

test("answer search: the reference passes every test, and trying every strength is too slow", () => {
  assertOnlyFastPasses("answer-search", ANSWER_SEARCH_SOLUTIONS.javascript, `function weakestStrength(stones, shots) {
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

test("kadane: the reference passes every test, and trying every line is too slow", () => {
  assertOnlyFastPasses("kadane", KADANE_SOLUTIONS.javascript, `function strongestLine(a) {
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

test("linked list: the reference passes every test, and walking to the end each time is too slow", () => {
  assertOnlyFastPasses("linked-list", LINKED_LIST_SOLUTIONS.javascript, `function reverseChain(head) {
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
  const { stdout } = spawnSync(process.execPath, ["-"], { input: program, encoding: "utf8", timeout: 5000 });
  assert.ok(stdout.includes("[1,1,1]"));
});

test("fast and slow: the reference passes every test, and checking every earlier room is too slow", () => {
  assertOnlyFastPasses("fast-slow", FAST_SLOW_SOLUTIONS.javascript, `function circleStart(head) {
    const seen = [];
    for (let room = head; room; room = room.next) {
      if (seen.includes(room)) return room;
      seen.push(room);
    }
    return null;
  }`);
});

test("stack: the reference passes every test, and crossing out pairs is too slow", () => {
  assertOnlyFastPasses("stack", STACK_SOLUTIONS.javascript, `function isAnswered(words) {
    for (let before = ""; before !== words;) {
      before = words;
      words = words.replace("()", "").replace("[]", "").replace("{}", "");
    }
    return words === "";
  }`);
});

test("queue: the reference passes every test, and moving everyone up is too slow", () => {
  assertOnlyFastPasses("queue", QUEUE_SOLUTIONS.javascript, `function serveInOrder(calls) {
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

test("monotonic stack: the reference passes every test, and looking along the row is too slow", () => {
  assertOnlyFastPasses("monotonic-stack", MONOTONIC_STACK_SOLUTIONS.javascript, `function whoAnswers(heights) {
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

test("breadth first: the reference passes every test, and starting from the top for each row is too slow", () => {
  assertOnlyFastPasses("breadth-first", BREADTH_FIRST_SOLUTIONS.javascript, `function brightestOfEachRow(root) {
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
