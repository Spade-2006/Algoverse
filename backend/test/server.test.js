import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { TWO_POINTERS_SOLUTIONS } from "../../frontend/src/challenges/two-pointers/solutions.js";

// Runs the real server against a stand-in Judge0 that executes the JavaScript
// programs written in this file.
let judge, server, base;

const game = fs.mkdtempSync(path.join(os.tmpdir(), "algoverse-game-"));
fs.mkdirSync(path.join(game, "assets"));
fs.writeFileSync(path.join(game, "index.html"), "<title>AlgoVerse</title>");
fs.writeFileSync(path.join(game, "assets", "index-abc123.js"), "1;");
fs.writeFileSync(`${game}-secret.txt`, "secret"); // beside the folder, not in it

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
      GAME_DIR: game,
      TRUST_PROXY: "1",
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
  fs.rmSync(game, { recursive: true, force: true });
  fs.rmSync(`${game}-secret.txt`, { force: true });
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
  const { hidden } = JSON.parse(fs.readFileSync(new URL("../challenges/two-pointers.hidden.json", import.meta.url), "utf8"));
  assert.equal(data.hiddenResults.length, hidden.length);
});

test("the -01 challenge alias uses the matching harness", async () => {
  const data = await (await submit(js(TWO_POINTERS_SOLUTIONS.javascript, "two-pointers-01"))).json();
  assert.equal(data.allPassed, true);
});

test("printing guessed result lines does not pass", async () => {
  const forged = `function findResonancePair() { return [1, 1]; }
    for (let i = 0; i < 99; i++) console.log("[ALGOVERSE_TEST_RESULT:" + i + "] []");`;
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

test("the server also serves the built game, and nothing beside it", async () => {
  const page = await fetch(`${base}/`);
  assert.match(page.headers.get("content-type"), /text\/html/);
  assert.equal(page.headers.get("cache-control"), "no-cache");
  assert.match(await page.text(), /AlgoVerse/);

  const script = await fetch(`${base}/assets/index-abc123.js`);
  assert.match(script.headers.get("content-type"), /javascript/);
  assert.match(script.headers.get("cache-control"), /immutable/);

  const name = path.basename(game);
  for (const wrong of ["/missing.js", "/api/missing", `/..%2f${name}-secret.txt`, `/%2e%2e%5c${name}-secret.txt`, "/%", "/%00"]) {
    assert.equal((await fetch(base + wrong)).status, 404, wrong);
  }
});

test("when the code runner is down, players are not shown where it is", async () => {
  const { port } = judge.address();
  judge.close();
  judge.closeAllConnections();
  const text = await (await submit(js("x"), { "X-Forwarded-For": "9.9.9.9" })).text();
  assert.match(text, /not answering/);
  assert.ok(!text.includes(String(port)) && !text.includes("127.0.0.1"));
});

test("too many submissions are rate limited, for one player and not for all", async () => {
  const statuses = [];
  for (let i = 0; i < 13; i++) statuses.push((await submit("{}", { "X-Forwarded-For": "made-up, 1.1.1.1" })).status);
  assert.equal(statuses.at(-1), 429);
  assert.equal((await submit("{}", { "X-Forwarded-For": "2.2.2.2" })).status, 400);
  // Inventing addresses in front of the one that the proxy adds does not help
  assert.equal((await submit("{}", { "X-Forwarded-For": "3.3.3.3, 1.1.1.1" })).status, 429);
});
