import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { buildHarness } from "./harnesses.js";
import { executeCode } from "./executionService.js";
import { sendFile } from "./staticFiles.js";
import { isCorrectAnswer } from "../frontend/src/challenges/verify.js";

const BACKEND_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(BACKEND_DIR, "..");

// Basic .env parser (native Node, zero dependencies)
function loadEnv() {
  const envPath = path.join(PROJECT_ROOT, ".env");
  if (!fs.existsSync(envPath)) return;

  fs.readFileSync(envPath, "utf8").split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const idx = trimmed.indexOf("=");
    if (idx <= 0) return;
    const key = trimmed.slice(0, idx).trim();
    if (!process.env[key]) {
      process.env[key] = trimmed.slice(idx + 1).trim();
    }
  });
}

loadEnv();

const PORT = process.env.PORT || 3001;
// Loopback only by default: this server forwards arbitrary code to a paid or
// self-hosted execution service, so exposing it must be a deliberate choice.
const HOST = process.env.HOST || "127.0.0.1";

const isLocalOnly = ["127.0.0.1", "localhost", "::1"].includes(HOST);
// The built game. Without it only the API answers, which is all that development needs.
const GAME_DIR = path.resolve(PROJECT_ROOT, process.env.GAME_DIR || "frontend/dist");
// Set when a proxy, such as a hosting service's, is the only way in
const isBehindProxy = process.env.TRUST_PROXY === "1";

const MAX_BODY_BYTES = 40000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_PER_MINUTE) || 30;

const EXTRA_ORIGINS = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

function isAllowedOrigin({ origin, host }) {
  if (!origin) return true; // same-origin or non-browser client
  if (EXTRA_ORIGINS.includes(origin)) return true;
  // The game's own pages. Not on a private server: a site can point its name at 127.0.0.1.
  if (!isLocalOnly && URL.canParse(origin) && new URL(origin).host === host) return true;
  return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin);
}

const requestLog = new Map(); // client address -> recent request timestamps

/** Behind a proxy every request comes from the same address, and the proxy adds the real one last. */
function clientAddress(req) {
  const forwarded = isBehindProxy && req.headers["x-forwarded-for"]?.split(",").at(-1).trim();
  return forwarded || req.socket.remoteAddress;
}

function isRateLimited(address) {
  const now = Date.now();
  for (const [key, times] of requestLog) {
    const recent = times.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (recent.length) requestLog.set(key, recent);
    else requestLog.delete(key);
  }
  const times = requestLog.get(address) || [];
  if (times.length >= RATE_LIMIT_MAX) return true;
  requestLog.set(address, [...times, now]);
  return false;
}

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

// Server-side challenge loader: visible examples plus server-only hidden tests
function loadServerChallenge(challengeId) {
  if (!/^[a-z0-9-]+$/.test(challengeId)) return null;

  const visiblePath = path.join(PROJECT_ROOT, "frontend/src/challenges", challengeId, "tests/tests.json");
  const hiddenPath = path.join(BACKEND_DIR, "challenges", `${challengeId}.hidden.json`);

  try {
    return {
      visible: JSON.parse(fs.readFileSync(visiblePath, "utf8")).visible,
      hidden: JSON.parse(fs.readFileSync(hiddenPath, "utf8")).hidden,
    };
  } catch (err) {
    console.error(`[Backend] Could not load tests for '${challengeId}': ${err.message}`);
    return null;
  }
}

const server = http.createServer(async (req, res) => {
  const { origin } = req.headers;
  if (!isAllowedOrigin(req.headers)) {
    sendJson(res, 403, { error: "Origin not allowed." });
    return;
  }

  // CORS Headers
  if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, "http://localhost");

  if (req.method === "GET" && url.pathname === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", provider: process.env.CODE_EXECUTION_PROVIDER || "piston" }));
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/code/run") {
    // Requiring JSON forces a CORS preflight, so other sites can't post here.
    if (!(req.headers["content-type"] || "").includes("application/json")) {
      sendJson(res, 415, { error: "Content-Type must be application/json." });
      return;
    }

    if (isRateLimited(clientAddress(req))) {
      sendJson(res, 429, { error: "Too many attempts. Wait a minute and try again." });
      return;
    }

    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size <= MAX_BODY_BYTES) chunks.push(chunk);
    });

    req.on("end", async () => {
      if (size > MAX_BODY_BYTES) {
        sendJson(res, 413, { error: "Submission is too large." });
        return;
      }

      try {
        let payload;
        try {
          payload = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}") || {};
        } catch {
          sendJson(res, 400, { error: "Request body is not valid JSON." });
          return;
        }
        const { language, sourceCode } = payload;
        const challengeId = typeof payload.challengeId === "string"
          ? payload.challengeId.replace(/-01$/, "")
          : null;

        // Security validations
        if (!challengeId) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Invalid or missing challengeId." }));
          return;
        }

        const validLangs = ["cpp", "java", "python", "javascript"];
        if (!language || !validLangs.includes(language)) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Invalid or unsupported language." }));
          return;
        }

        if (!sourceCode || typeof sourceCode !== "string" || sourceCode.trim().length === 0) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Source code cannot be empty." }));
          return;
        }

        if (sourceCode.length > 10000) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Source code exceeds maximum size limit (10,000 characters)." }));
          return;
        }

        // Load server-side test suite
        const testSuite = loadServerChallenge(challengeId);
        if (!testSuite) {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: `Challenge definition for '${challengeId}' not found on server.` }));
          return;
        }

        const visibleTests = testSuite.visible || [];
        const hiddenTests  = testSuite.hidden || [];
        const allTests     = [...visibleTests, ...hiddenTests];

        // Construct language test harness
        const runTag = randomBytes(12).toString("hex");
        const harnessCode = buildHarness(language, sourceCode, allTests, challengeId, runTag);

        // Execute via remote sandboxed execution service
        const execResult = await executeCode({ language, sourceCode: harnessCode });

        if (!execResult.isConfigured) {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({
            isConfigured: false,
            message: execResult.message || "Code execution service is not configured.",
          }));
          return;
        }

        if (execResult.error) {
          // The details are for whoever runs the server, not for the players
          console.error(`[Backend] ${execResult.error} Is the execution service at ${process.env.CODE_EXECUTION_URL} running?`);
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({
            isConfigured: true,
            status: "EXECUTION_ERROR",
            errorTitle: "EXECUTION SERVICE OFFLINE",
            errorMessage: "The code runner is not answering. Try again in a moment, or use JavaScript, which runs in your browser.",
          }));
          return;
        }

        if (execResult.status === "COMPILATION_ERROR") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({
            isConfigured: true,
            status: "COMPILATION_ERROR",
            errorTitle: "COMPILATION ERROR",
            errorMessage: execResult.compileOutput || "Failed to compile submitted code.",
          }));
          return;
        }

        if (execResult.status === "TIME_LIMIT_EXCEEDED") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({
            isConfigured: true,
            status: "TIME_LIMIT_EXCEEDED",
            errorTitle: "TIME LIMIT EXCEEDED",
            errorMessage: "Execution exceeded time limits.",
          }));
          return;
        }

        if (execResult.status === "RUNTIME_ERROR") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({
            isConfigured: true,
            status: "RUNTIME_ERROR",
            errorTitle: "RUNTIME ERROR",
            errorMessage: execResult.stderr || "Runtime exception occurred.",
          }));
          return;
        }

        // Parse stdout for test case results
        const stdout = execResult.stdout || "";
        const visibleResults = [];
        const hiddenResults  = [];

        allTests.forEach((t, i) => {
          // Match: [ALGOVERSE_TEST_RESULT:<runTag>:N] <value>
          // The [ and ] must be escaped for RegExp; capture everything until end-of-line
          const regex = new RegExp(`\\[ALGOVERSE_TEST_RESULT:${runTag}:${i}\\]\\s*(.+)`);
          const match = stdout.match(regex);
          let received = null;
          let passed   = false;

          if (match) {
            const rawStr = match[1].trim();
            try {
              received = JSON.parse(rawStr);
            } catch {
              received = isNaN(rawStr) ? rawStr : Number(rawStr);
            }
            passed = isCorrectAnswer(challengeId, t.input, received);
          }

          if (i < visibleTests.length) {
            visibleResults.push({
              id: t.id,
              name: t.name,
              input: t.input,
              expected: t.expected,
              received: received !== null ? received : "Error",
              passed,
            });
          } else {
            hiddenResults.push({
              id: t.id,
              name: t.name,
              passed,
            });
          }
        });

        const allPassed = visibleResults.length > 0 &&
                          visibleResults.every((r) => r.passed) &&
                          hiddenResults.every((r) => r.passed);

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
          isConfigured: true,
          status: allPassed ? "ALL_PASSED" : "TESTS_FAILED",
          allPassed,
          message: allPassed ? "ALL TESTS PASSED\nThe path has been forged." : null,
          visibleResults,
          hiddenResults,
        }));
      } catch (err) {
        console.error("[Backend] Error processing execution request:", err);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Something went wrong on the server." }));
      }
    });
    return;
  }

  const isPage = ["GET", "HEAD"].includes(req.method) && !url.pathname.startsWith("/api/");
  if (isPage && sendFile(GAME_DIR, url.pathname, req, res)) return;

  sendJson(res, 404, { error: "Not found." });
});

server.listen(PORT, HOST, () => {
  console.log(`[AlgoVerse Backend] Running on http://${HOST}:${PORT}`);
  console.log(`[AlgoVerse Backend] Game: ${fs.existsSync(GAME_DIR) ? GAME_DIR : "not built, API only"}`);
  console.log(`[AlgoVerse Backend] Provider: ${process.env.CODE_EXECUTION_PROVIDER || "piston"}`);
  console.log(`[AlgoVerse Backend] Remote Sandbox URL: ${process.env.CODE_EXECUTION_URL || "NOT CONFIGURED"}`);
});
