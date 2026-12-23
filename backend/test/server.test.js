import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { TWO_POINTERS_SOLUTIONS } from "../../frontend/src/challenges/two-pointers/solutions.js";

// Runs the real server against a stand-in Judge0 that executes the JavaScript
// programs written in this file.
let judge, server, base;

before(async () => {
  judge = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const source = Buffer.from(JSON.parse(body).source_code, "base64").toString();
      const run = spawnSync(process.execPath, ["-"], { input: source, encoding: "utf8", timeout: 5000 });
      const b64 = (s) => Buffer.from(s || "").toString("base64");
      res.end(JSON.stringify({ status: { id: run.status === 0 ? 3 : 11 }, stdout: b64(run.stdout), stderr: b64(run.stderr) }));
    });
  });
  judge.listen(0, "127.0.0.1");
  await once(judge, "listening");

  const probe = http.createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  probe.close();

  base = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, [fileURLToPath(new URL("../server.js", import.meta.url))], {
    env: {
      ...process.env,
      PORT: String(port),
      HOST: "127.0.0.1",
      RATE_LIMIT_PER_MINUTE: "12",
      CODE_EXECUTION_PROVIDER: "judge0",
      CODE_EXECUTION_URL: `http://127.0.0.1:${judge.address().port}`,
    },
  });
  await once(server.stdout, "data");
});

after(() => {
  server?.kill();
  judge?.close();
});

const submit = (body, headers = {}) =>
  fetch(`${base}/api/code/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const js = (sourceCode, challengeId = "two-pointers") => ({ challengeId, language: "javascript", sourceCode });

test("a correct solution passes visible and hidden tests", async () => {
  const data = await (await submit(js(TWO_POINTERS_SOLUTIONS.javascript))).json();
  assert.equal(data.allPassed, true);
  assert.equal(data.hiddenResults.length, 6);
});

test("the -01 challenge alias uses the matching harness", async () => {
  const data = await (await submit(js(TWO_POINTERS_SOLUTIONS.javascript, "two-pointers-01"))).json();
  assert.equal(data.allPassed, true);
});

test("printing guessed result lines does not pass", async () => {
  const forged = `function findResonancePair() { return [1, 1]; }
    for (let i = 0; i < 11; i++) console.log("[ALGOVERSE_TEST_RESULT:" + i + "] []");`;
  const data = await (await submit(js(forged))).json();
  assert.equal(data.allPassed, false);
});

test("bad requests are rejected", async () => {
  assert.equal((await submit(js("x"), { Origin: "https://evil.example" })).status, 403);
  assert.equal((await submit("{}", { "Content-Type": "text/plain" })).status, 415);
  assert.equal((await submit("{nope")).status, 400);
  assert.equal((await submit(js("x", "../../secrets"))).status, 404);
  assert.equal((await submit(js("x".repeat(50000)))).status, 413);
});

test("too many submissions are rate limited", async () => {
  const statuses = [];
  for (let i = 0; i < 13; i++) statuses.push((await submit("{}")).status);
  assert.equal(statuses.at(-1), 429);
});
