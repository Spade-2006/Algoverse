import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { buildHarness } from "../harnesses.js";
import { isCorrectAnswer } from "../../frontend/src/challenges/verify.js";

// Runs every reference solution in every language, against every stored test, the way
// the judge does. A language with no compiler on this computer is skipped, unless
// REQUIRE_ALL_LANGUAGES is set, as it is on GitHub.
const CHALLENGES = new URL("../../frontend/src/challenges/", import.meta.url);
const TIME_LIMIT_MS = 5000;
const isEveryLanguageNeeded = !!process.env.REQUIRE_ALL_LANGUAGES;

const readJson = (url) => JSON.parse(fs.readFileSync(url, "utf8"));
const works = (command, args) => {
  const { status, stdout, stderr } = spawnSync(command, args, { encoding: "utf8" });
  return status === 0 && /\d/.test(stdout + stderr);
};
const python = [process.env.PYTHON, "python3", "python"].filter(Boolean).find((command) => works(command, ["--version"]));

// The oldest versions that the two supported judges use: GCC 9, Java 13 and Node 12
const LANGUAGES = {
  cpp: {
    file: "main.cpp",
    isInstalled: works("g++", ["--version"]),
    compile: (dir) => ["g++", ["-O2", "-std=gnu++14", "main.cpp", "-o", path.join(dir, "main.exe")]],
    run: (dir) => [path.join(dir, "main.exe"), []],
  },
  java: {
    file: "Main.java",
    isInstalled: works("javac", ["-version"]),
    compile: () => ["javac", ["--release", "13", "Main.java"]],
    run: () => ["java", ["Main"]],
  },
  python: { file: "main.py", isInstalled: !!python, run: () => [python, ["main.py"]] },
  javascript: { file: "main.cjs", isInstalled: true, run: () => [process.execPath, ["main.cjs"]] },
};

const ids = fs.readdirSync(CHALLENGES, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);

async function readSolutions(id) {
  const file = new URL(`${id}/solutions.js`, CHALLENGES);
  if (fs.existsSync(file)) return Object.values(await import(file))[0];
  // Binary Search keeps each one in a file of its own
  const read = (name) => fs.readFileSync(new URL(`${id}/solutions/${name}`, CHALLENGES), "utf8");
  return { cpp: read("solution.cpp"), java: read("Solution.java"), python: read("solution.py"), javascript: read("solution.js").replace(/^export default .*$/m, "") };
}

function readTests(id) {
  return [
    ...readJson(new URL(`${id}/tests/tests.json`, CHALLENGES)).visible,
    ...readJson(new URL(`../challenges/${id}.hidden.json`, import.meta.url)).hidden,
  ];
}

function execute([command, args], cwd, timeout) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, timeout });
    let output = "";
    child.stdout.on("data", (data) => { output += data; });
    child.stderr.on("data", (data) => { output += data; });
    child.on("error", reject);
    child.on("close", (status, signal) => resolve({ status, signal, output }));
  });
}

let root;
before(() => { root = fs.mkdtempSync(path.join(os.tmpdir(), "algoverse-")); });
after(() => fs.rmSync(root, { recursive: true, force: true }));

describe("reference solutions", { concurrency: 4 }, () => {
  for (const [language, { file, isInstalled, compile, run }] of Object.entries(LANGUAGES)) {
    const skip = !isInstalled && !isEveryLanguageNeeded && `no ${language} compiler here`;
    for (const id of ids) {
      test(`${id} in ${language}`, { skip }, async () => {
        const tests = readTests(id);
        const dir = path.join(root, `${id}-${language}`);
        fs.mkdirSync(dir);
        fs.writeFileSync(path.join(dir, file), buildHarness(language, (await readSolutions(id))[language], tests, id, "tag"));

        if (compile) {
          const { status, output } = await execute(compile(dir), dir);
          assert.equal(status, 0, output);
        }
        const { signal, output } = await execute(run(dir), dir, TIME_LIMIT_MS);
        assert.equal(signal, null, "took too long");
        tests.forEach((t, i) => {
          const printed = output.match(new RegExp(`tag:${i}\\] (.+)`))?.[1];
          assert.ok(printed && !printed.startsWith("EXCEPTION"), `${t.id}: ${printed ?? output.slice(0, 500)}`);
          assert.ok(isCorrectAnswer(id, t.input, JSON.parse(printed)), `${t.id} printed ${printed.slice(0, 200)}`);
        });
      });
    }
  }
});

test("JavaScript programs use nothing newer than Node 12", async () => {
  const { Linter } = createRequire(new URL("../../frontend/package.json", import.meta.url))("eslint");
  for (const id of ids) {
    const program = buildHarness("javascript", (await readSolutions(id)).javascript, readTests(id), id, "tag");
    const [problem] = new Linter().verify(program, { languageOptions: { ecmaVersion: 2019, sourceType: "commonjs" } });
    assert.equal(problem, undefined, `${id}: ${problem?.message} on line ${problem?.line}`);
    assert.doesNotMatch(program, /\.(at|replaceAll|findLast|toSorted|toReversed)\(|structuredClone|Object\.hasOwn/, id);
  }
});
