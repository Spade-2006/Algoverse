import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { buildHarness } from "../harnesses.js";
import { isCorrectAnswer } from "../../frontend/src/challenges/verify.js";

const readJson = (path) => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), "utf8"));
const IDS = ["binary-search", "two-pointers"];

test("every stored expected answer satisfies the verifier", () => {
  for (const id of IDS) {
    const { visible } = readJson(`../../frontend/src/challenges/${id}/tests/tests.json`);
    const { hidden } = readJson(`../challenges/${id}.hidden.json`);
    for (const t of [...visible, ...hidden]) {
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
