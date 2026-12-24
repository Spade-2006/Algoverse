import { LIST_NODE_JS } from "../frontend/src/challenges/linked-list/listNode.js";
import { TREE_NODE_JS } from "../frontend/src/challenges/depth-first/treeNode.js";

/**
 * Constructs language-specific test harnesses around player function implementations.
 * Supports both free functions (e.g. `search(arr, target)`, `findResonancePair(frequencies, target)`)
 * and LeetCode-style `Solution` classes.
 *
 * `tag` is a random per-run value included in every result line, so submissions
 * cannot pass by printing result lines they guessed in advance.
 */

/** True when the player submitted a LeetCode-style `Solution` class. */
function hasSolutionClass(playerCode) {
  return /\b(?:class|struct)\s+Solution\b/.test(playerCode);
}

/**
 * Java player code is either a bare method (placed inside Main) or a Solution
 * class (placed beside Main, since only one public class is allowed per file).
 * Calling through an instance works for static and non-static methods alike.
 */
function splitJavaCode(playerCode) {
  const imports = playerCode.match(/^[ \t]*import\s+[^;]+;/gm) || [];
  const body = playerCode.replace(/^[ \t]*import\s+[^;]+;/gm, "");

  if (hasSolutionClass(body)) {
    return {
      imports: imports.join("\n"),
      topLevel: body.replace(/\bpublic\s+((?:final\s+)?class\s+Solution\b)/, "$1"),
      member: "",
      receiver: "new Solution()",
    };
  }
  return { imports: imports.join("\n"), topLevel: "", member: body, receiver: "new Main()" };
}

export function buildHarness(language, playerCode, allTests, challengeId, tag) {
  // Only inputs go into the program: expected answers stay on the server.
  const inputs = allTests.map((t) => t.input);
  const isTwoPointers = challengeId === "two-pointers";
  if (challengeId === "sliding-window") {
    const renamed = inputs.map(({ mist, length, k }) => ({ arr: mist, length, target: k }));
    return ARRAY_AND_NUMBER_HARNESSES[language](playerCode, renamed, tag, "findCalmestStretch");
  }
  if (challengeId === "answer-search") {
    const renamed = inputs.map(({ stones, length, shots }) => ({ arr: stones, length, target: shots }));
    return ARRAY_AND_NUMBER_HARNESSES[language](playerCode, renamed, tag, "weakestStrength");
  }
  if (challengeId === "kadane") {
    const renamed = inputs.map(({ strengths, length, shift }) => ({ arr: strengths, length, shift }));
    return ARRAY_AND_NUMBER_HARNESSES[language](playerCode, renamed, tag, "strongestLine");
  }
  if (challengeId === "linked-list" || challengeId === "fast-slow") {
    return LINKED_LIST_HARNESSES[language](playerCode, inputs, tag, challengeId === "fast-slow");
  }
  if (challengeId === "depth-first") return TREE_HARNESSES[language](playerCode, inputs, tag, "rootsInOrder");
  if (challengeId === "common-ancestor") return TREE_HARNESSES[language](playerCode, inputs, tag, "whereTheyMeet");
  if (challengeId === "search-tree") return TREE_HARNESSES[language](playerCode, inputs, tag, "isInOrder");
  if (challengeId === "breadth-first") return TREE_HARNESSES[language](playerCode, inputs, tag, "brightestOfEachRow");
  if (challengeId === "queue" || challengeId === "heap") {
    const renamed = inputs.map(({ calls, length }) => ({ values: calls, length }));
    return LIST_HARNESSES[language](playerCode, renamed, tag, challengeId === "heap" ? SEND_MOST_URGENT : SERVE_IN_ORDER);
  }
  if (challengeId === "monotonic-stack") {
    const renamed = inputs.map(({ heights, length }) => ({ values: heights, length }));
    return LIST_HARNESSES[language](playerCode, renamed, tag, WHO_ANSWERS);
  }
  if (challengeId === "graph-breadth-first") {
    const renamed = inputs.map(({ n, bridges, start, goal, length }) => (
      length ? { length, numbers: [0, length - 1] } : { n, roads: bridges, numbers: [start, goal] }));
    return GRAPH_HARNESSES[language](playerCode, renamed, tag, "fewestBridges");
  }
  if (challengeId === "graph-two-colours") {
    const renamed = inputs.map(({ n, bridges, length }) => (length ? { length, shape: "ring", numbers: [] } : { n, roads: bridges, numbers: [] }));
    return GRAPH_HARNESSES[language](playerCode, renamed, tag, "canBeShared");
  }
  if (challengeId === "graph-order") {
    const renamed = inputs.map(({ n, ribbons, length }) => (length ? { length, shape: "row", numbers: [] } : { n, roads: ribbons, numbers: [] }));
    return GRAPH_HARNESSES[language](playerCode, renamed, tag, "startingOrder");
  }
  if (challengeId === "graph-union-find") {
    const renamed = inputs.map(({ n, calls, length }) => (length ? { length, shape: "calls", numbers: [] } : { n, roads: calls, numbers: [] }));
    return GRAPH_HARNESSES[language](playerCode, renamed, tag, "sameRaft");
  }
  if (challengeId === "graph-spanning-tree") {
    const renamed = inputs.map(({ n, ropes, length }) => (length ? { length, shape: "ropes", numbers: [] } : { n, roads: ropes, numbers: [] }));
    return GRAPH_HARNESSES[language](playerCode, renamed, tag, "leastRope");
  }
  if (challengeId === "graph-dijkstra") {
    const renamed = inputs.map(({ n, roads, start, goal, length }) => (
      length ? { length, shape: "tolls", numbers: [0, length - 1] } : { n, roads, numbers: [start, goal] }));
    return GRAPH_HARNESSES[language](playerCode, renamed, tag, "cheapestWay");
  }
  if (challengeId in ANSWERS_WITH_A_NUMBER) {
    const [name, argumentsOf] = ANSWERS_WITH_A_NUMBER[challengeId];
    return NUMBER_HARNESSES[language](playerCode, inputs.map(argumentsOf), tag, name);
  }
  if (challengeId === "graph-hierholzer") {
    const renamed = inputs.map(({ n, roads, length }) => (length ? { length, shape: "rounds", numbers: [] } : { n, roads, numbers: [] }));
    return GRAPH_HARNESSES[language](playerCode, renamed, tag, "everyRoadOnce");
  }
  if (challengeId === "graph-floyd-warshall") {
    const renamed = inputs.map(({ n, roads, length }) => (length ? { length, shape: "gifts", numbers: [] } : { n, roads, numbers: [] }));
    return GRAPH_HARNESSES[language](playerCode, renamed, tag, "everyPrice");
  }
  if (challengeId === "graph-bellman-ford") {
    const renamed = inputs.map(({ n, roads, length }) => (length ? { length, shape: "gifts", numbers: [] } : { n, roads, numbers: [] }));
    return GRAPH_HARNESSES[language](playerCode, renamed, tag, "pricesWithGifts");
  }
  if (challengeId === "stack") return WORDS_HARNESSES[language](playerCode, inputs, tag);
  if (challengeId === "prefix-sum") return PREFIX_SUM_HARNESSES[language](playerCode, inputs, tag);
  switch (language) {
    case "cpp":
      return isTwoPointers ? buildCppTwoPointersHarness(playerCode, inputs, tag) : buildCppHarness(playerCode, inputs, tag);
    case "java":
      return isTwoPointers ? buildJavaTwoPointersHarness(playerCode, inputs, tag) : buildJavaHarness(playerCode, inputs, tag);
    case "python":
      return isTwoPointers ? buildPythonTwoPointersHarness(playerCode, inputs, tag) : buildPythonHarness(playerCode, inputs, tag);
    case "javascript":
      return isTwoPointers ? buildJsTwoPointersHarness(playerCode, inputs, tag) : buildJsHarness(playerCode, inputs, tag);
    default:
      throw new Error(`Unsupported language for harness construction: ${language}`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// (int[] arr, int target) -> int HARNESSES
// Used by Binary Search (search), Sliding Window (findCalmestStretch), Binary
// Search on Answer (weakestStrength) and Kadane's Algorithm (strongestLine).
// A test without a `target` calls the function with the array alone.
// A test with `length` instead of `arr` builds its array inside the program,
// using the same formula as generateValues in frontend/src/challenges/verify.js.
// ─────────────────────────────────────────────────────────────────────────────

const argumentsFor = ({ target }) => (target === undefined ? "arr" : "arr, target");

const ARRAY_AND_NUMBER_HARNESSES = {
  cpp: buildCppHarness,
  java: buildJavaHarness,
  python: buildPythonHarness,
  javascript: buildJsHarness,
};

function buildCppHarness(playerCode, tests, tag, fn = "search") {
  const callee = hasSolutionClass(playerCode) ? `Solution().${fn}` : fn;
  let testCode = "";
  tests.forEach((t, i) => {
    testCode += `    {\n`;
    testCode += t.arr
      ? `        std::vector<int> arr = { ${t.arr.join(", ")} };\n`
      : `        std::vector<int> arr(${t.length});\n        for (int i = 0; i < ${t.length}; ++i) arr[i] = ((i % 1009) * (i % 1013)) % 97 - ${t.shift ?? 0};\n`;
    if (t.target !== undefined) testCode += `        int target = ${t.target};\n`;
    testCode += `        try {\n`;
    testCode += `            int res = ${callee}(${argumentsFor(t)});\n`;
    testCode += `            std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] " << res << "\\n";\n`;
    testCode += `        } catch (...) {\n`;
    testCode += `            std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION\\n";\n`;
    testCode += `        }\n`;
    testCode += `    }\n`;
  });

  return `#include <iostream>
#include <vector>
#include <string>

using namespace std;

// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

int main() {
${testCode}
    return 0;
}
`;
}

function buildJavaHarness(playerCode, tests, tag, fn = "search") {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  let testCode = "";
  tests.forEach((t, i) => {
    testCode += `        try {\n`;
    testCode += t.arr
      ? `            int[] arr = new int[]{ ${t.arr.join(", ")} };\n`
      : `            int[] arr = new int[${t.length}];\n            for (int i = 0; i < ${t.length}; i++) arr[i] = ((i % 1009) * (i % 1013)) % 97 - ${t.shift ?? 0};\n`;
    if (t.target !== undefined) testCode += `            int target = ${t.target};\n`;
    testCode += `            int res = ${receiver}.${fn}(${argumentsFor(t)});\n`;
    testCode += `            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + res);\n`;
    testCode += `        } catch (Exception e) {\n`;
    testCode += `            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION");\n`;
    testCode += `        }\n`;
  });

  return `import java.util.*;
${imports}

${topLevel}

public class Main {
    // --- PLAYER CODE START ---
    ${member}
    // --- PLAYER CODE END ---

    public static void main(String[] args) {
${testCode}
    }
}
`;
}

function buildPythonHarness(playerCode, tests, tag, fn = "search") {
  const jsonTests = JSON.stringify(tests);
  return `# --- PLAYER CODE START ---
${playerCode}
# --- PLAYER CODE END ---

import json

def _run_harness():
    tests = json.loads('''${jsonTests}''')
    for i, test in enumerate(tests):
        try:
            arr = test["arr"] if "arr" in test else [((i % 1009) * (i % 1013)) % 97 - test.get("shift", 0) for i in range(test["length"])]
            args = [arr, test["target"]] if "target" in test else [arr]
            if "${fn}" in globals():
                res = ${fn}(*args)
            elif "Solution" in globals():
                res = Solution().${fn}(*args)
            else:
                res = -1
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {res}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsHarness(playerCode, tests, tag, fn = "search") {
  const jsonTests = JSON.stringify(tests);
  return `// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _runHarness() {
  const tests = ${jsonTests};
  tests.forEach((test, i) => {
    try {
      const arr = test.arr || Array.from({ length: test.length }, (_, i) => ((i % 1009) * (i % 1013)) % 97 - (test.shift || 0));
      const args = "target" in test ? [arr, test.target] : [arr];
      let res;
      if (typeof ${fn} === "function") {
        res = ${fn}(...args);
      } else if (typeof Solution === "function") {
        const sol = new Solution();
        res = sol.${fn}(...args);
      } else {
        res = -1;
      }
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] \${res}\`);
    } catch (err) {
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] EXCEPTION: \${err.message}\`);
    }
  });
}

_runHarness();
`;
}

// ─────────────────────────────────────────────────────────────────────────────
// TWO POINTERS HARNESSES (findResonancePair)
// ─────────────────────────────────────────────────────────────────────────────

// A test with `length` builds the same runes as generateRunes in frontend/src/challenges/verify.js.
function buildCppTwoPointersHarness(playerCode, tests, tag) {
  const callee = hasSolutionClass(playerCode) ? "Solution().findResonancePair" : "findResonancePair";
  let testCode = "";
  tests.forEach((t, i) => {
    testCode += `    {\n`;
    testCode += t.frequencies
      ? `        std::vector<int> freqs = { ${t.frequencies.join(", ")} };\n`
      : `        std::vector<int> freqs(${t.length});\n        for (int i = 0; i < ${t.length}; ++i) freqs[i] = i * 3;\n`;
    testCode += `        int target = ${t.target};\n`;
    testCode += `        try {\n`;
    testCode += `            std::vector<int> res = ${callee}(freqs, target);\n`;
    testCode += `            std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] " << toJson(res) << "\\n";\n`;
    testCode += `        } catch (...) {\n`;
    testCode += `            std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION\\n";\n`;
    testCode += `        }\n`;
    testCode += `    }\n`;
  });

  return `#include <iostream>
#include <vector>
#include <string>

using namespace std;

// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

string toJson(const vector<int>& v) {
    string s = "[";
    for (size_t i = 0; i < v.size(); ++i) {
        s += to_string(v[i]);
        if (i + 1 < v.size()) s += ", ";
    }
    s += "]";
    return s;
}

int main() {
${testCode}
    return 0;
}
`;
}

function buildJavaTwoPointersHarness(playerCode, tests, tag) {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  let testCode = "";
  tests.forEach((t, i) => {
    testCode += `        {\n`;
    testCode += t.frequencies
      ? `            int[] freqs = new int[]{ ${t.frequencies.join(", ")} };\n`
      : `            int[] freqs = new int[${t.length}];\n            for (int i = 0; i < ${t.length}; i++) freqs[i] = i * 3;\n`;
    testCode += `            int target = ${t.target};\n`;
    testCode += `            try {\n`;
    testCode += `                int[] res = ${receiver}.findResonancePair(freqs, target);\n`;
    testCode += `                System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + toJson(res));\n`;
    testCode += `            } catch (Exception e) {\n`;
    testCode += `                System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION");\n`;
    testCode += `            }\n`;
    testCode += `        }\n`;
  });

  return `import java.util.*;
${imports}

${topLevel}

public class Main {
    // --- PLAYER CODE START ---
    ${member}
    // --- PLAYER CODE END ---

    static String toJson(int[] arr) {
        if (arr == null || arr.length == 0) return "[]";
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < arr.length; i++) {
            sb.append(arr[i]);
            if (i + 1 < arr.length) sb.append(", ");
        }
        sb.append("]");
        return sb.toString();
    }

    public static void main(String[] args) {
${testCode}
    }
}
`;
}

function buildPythonTwoPointersHarness(playerCode, tests, tag) {
  const jsonTests = JSON.stringify(tests);
  return `# --- PLAYER CODE START ---
${playerCode}
# --- PLAYER CODE END ---

import json

def _run_harness():
    tests = json.loads('''${jsonTests}''')
    for i, test in enumerate(tests):
        try:
            freqs = test["frequencies"] if "frequencies" in test else [i * 3 for i in range(test["length"])]
            target = test["target"]
            if "findResonancePair" in globals():
                res = findResonancePair(freqs, target)
            elif "Solution" in globals():
                res = Solution().findResonancePair(freqs, target)
            else:
                res = []
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {json.dumps(res)}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsTwoPointersHarness(playerCode, tests, tag) {
  const jsonTests = JSON.stringify(tests);
  return `// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _runHarness() {
  const tests = ${jsonTests};
  tests.forEach((test, i) => {
    try {
      const runes = test.frequencies || Array.from({ length: test.length }, (_, i) => i * 3);
      let res;
      if (typeof findResonancePair === "function") {
        res = findResonancePair(runes, test.target);
      } else if (typeof Solution === "function" && new Solution().findResonancePair) {
        const sol = new Solution();
        res = sol.findResonancePair(runes, test.target);
      } else {
        res = [];
      }
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] \${JSON.stringify(res)}\`);
    } catch (err) {
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] EXCEPTION: \${err.message}\`);
    }
  });
}

_runHarness();
`;
}

// ─────────────────────────────────────────────────────────────────────────────
// PREFIX SUM HARNESSES (strikeDamage)
// A test with `length` and `strikeCount` builds its input inside the program,
// using the formulas of generateValues and generateStrikes in
// frontend/src/challenges/verify.js, and prints [count, checksum] rather than
// every answer.
// ─────────────────────────────────────────────────────────────────────────────

const PREFIX_SUM_HARNESSES = {
  cpp: buildCppPrefixSumHarness,
  java: buildJavaPrefixSumHarness,
  python: buildPythonPrefixSumHarness,
  javascript: buildJsPrefixSumHarness,
};

const toBraces = (strikes) => strikes.map(([from, to]) => `{${from}, ${to}}`).join(", ");

function buildCppPrefixSumHarness(playerCode, tests, tag) {
  const callee = hasSolutionClass(playerCode) ? "Solution().strikeDamage" : "strikeDamage";
  const testCode = tests.map((t, i) => {
    const field = t.field ? `std::vector<int>{ ${t.field.join(", ")} }` : `_makeField(${t.length})`;
    const strikes = t.field ? `std::vector<std::vector<int>>{ ${toBraces(t.strikes)} }` : `_makeStrikes(${t.length}, ${t.strikeCount})`;
    return `    {
        std::vector<int> field = ${field};
        std::vector<std::vector<int>> strikes = ${strikes};
        try {
            std::vector<int> res = ${callee}(field, strikes);
            std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] " << ${t.field ? "_toJson" : "_summarise"}(res) << "\\n";
        } catch (...) {
            std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION\\n";
        }
    }`;
  }).join("\n");

  return `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <numeric>

using namespace std;

// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

std::vector<int> _makeField(int n) {
    std::vector<int> field(n);
    for (int i = 0; i < n; ++i) field[i] = ((i % 1009) * (i % 1013)) % 97;
    return field;
}

std::vector<std::vector<int>> _makeStrikes(int n, int count) {
    std::vector<std::vector<int>> strikes(count);
    for (int i = 0; i < count; ++i) {
        int a = (int)((i * 5003LL) % n), b = (int)((i * 3001LL) % n);
        strikes[i] = { std::min(a, b), std::max(a, b) };
    }
    return strikes;
}

std::string _toJson(const std::vector<int>& v) {
    std::string s = "[";
    for (size_t i = 0; i < v.size(); ++i) s += (i ? ", " : "") + std::to_string(v[i]);
    return s + "]";
}

std::string _summarise(const std::vector<int>& v) {
    long long sum = 0;
    for (int value : v) sum = (sum * 31 + value) % 1000003;
    return "[" + std::to_string(v.size()) + ", " + std::to_string(sum) + "]";
}

int main() {
${testCode}
    return 0;
}
`;
}

function buildJavaPrefixSumHarness(playerCode, tests, tag) {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  const testCode = tests.map((t, i) => {
    const field = t.field ? `new int[]{ ${t.field.join(", ")} }` : `_makeField(${t.length})`;
    const strikes = t.field ? `new int[][]{ ${toBraces(t.strikes)} }` : `_makeStrikes(${t.length}, ${t.strikeCount})`;
    return `        try {
            int[] res = ${receiver}.strikeDamage(${field}, ${strikes});
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + ${t.field ? "Arrays.toString" : "_summarise"}(res));
        } catch (Exception e) {
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION");
        }`;
  }).join("\n");

  return `import java.util.*;
${imports}

${topLevel}

public class Main {
    // --- PLAYER CODE START ---
    ${member}
    // --- PLAYER CODE END ---

    static int[] _makeField(int n) {
        int[] field = new int[n];
        for (int i = 0; i < n; i++) field[i] = ((i % 1009) * (i % 1013)) % 97;
        return field;
    }

    static int[][] _makeStrikes(int n, int count) {
        int[][] strikes = new int[count][];
        for (int i = 0; i < count; i++) {
            int a = (int) ((i * 5003L) % n), b = (int) ((i * 3001L) % n);
            strikes[i] = new int[]{ Math.min(a, b), Math.max(a, b) };
        }
        return strikes;
    }

    static String _summarise(int[] v) {
        long sum = 0;
        for (int value : v) sum = (sum * 31 + value) % 1000003;
        return "[" + v.length + ", " + sum + "]";
    }

    public static void main(String[] args) {
${testCode}
    }
}
`;
}

function buildPythonPrefixSumHarness(playerCode, tests, tag) {
  return `# --- PLAYER CODE START ---
${playerCode}
# --- PLAYER CODE END ---

import json

def _make_field(n):
    return [((i % 1009) * (i % 1013)) % 97 for i in range(n)]

def _make_strikes(n, count):
    return [sorted(((i * 5003) % n, (i * 3001) % n)) for i in range(count)]

def _summarise(values):
    total = 0
    for value in values:
        total = (total * 31 + value) % 1000003
    return [len(values), total]

def _run_harness():
    tests = json.loads('''${JSON.stringify(tests)}''')
    for i, test in enumerate(tests):
        try:
            is_speed_test = "length" in test
            field = _make_field(test["length"]) if is_speed_test else test["field"]
            strikes = _make_strikes(test["length"], test["strikeCount"]) if is_speed_test else test["strikes"]
            if "strikeDamage" in globals():
                res = strikeDamage(field, strikes)
            else:
                res = Solution().strikeDamage(field, strikes)
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {json.dumps(_summarise(res) if is_speed_test else res)}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsPrefixSumHarness(playerCode, tests, tag) {
  return `// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _makeInput(test) {
  if (test.field) return [test.field, test.strikes];
  const n = test.length;
  const field = Array.from({ length: n }, (_, i) => ((i % 1009) * (i % 1013)) % 97);
  const strikes = Array.from({ length: test.strikeCount }, (_, i) => {
    const a = (i * 5003) % n;
    const b = (i * 3001) % n;
    return [Math.min(a, b), Math.max(a, b)];
  });
  return [field, strikes];
}

function _runHarness() {
  const tests = ${JSON.stringify(tests)};
  tests.forEach((test, i) => {
    try {
      const input = _makeInput(test);
      let res = typeof strikeDamage === "function"
        ? strikeDamage(...input)
        : new Solution().strikeDamage(...input);
      if (!test.field) res = [res.length, res.reduce((sum, value) => (sum * 31 + value) % 1000003, 0)];
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] \${JSON.stringify(res)}\`);
    } catch (err) {
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] EXCEPTION: \${err.message}\`);
    }
  });
}

_runHarness();
`;
}

// ─────────────────────────────────────────────────────────────────────────────
// LINKED LIST HARNESSES (reverseChain, circleStart)
// Tests give a list of values. The program strings them into a chain, and reads
// the answer back into a list, stopping one past the end in case it circles. A
// test with `length` builds its values like generateValues in
// frontend/src/challenges/verify.js, and prints [count, checksum].
// With `isCircle`, the last node leads back to position `loopAt`, and the answer
// is a node, printed as its position (-1 for none).
// ─────────────────────────────────────────────────────────────────────────────

const LINKED_LIST_HARNESSES = {
  cpp: buildCppLinkedListHarness,
  java: buildJavaLinkedListHarness,
  python: buildPythonLinkedListHarness,
  javascript: buildJsLinkedListHarness,
};

function buildCppLinkedListHarness(playerCode, tests, tag, isCircle) {
  const name = isCircle ? "circleStart" : "reverseChain";
  const callee = hasSolutionClass(playerCode) ? `Solution().${name}` : name;
  const testCode = tests.map((t, i) => `    try {
        std::vector<int> values = ${t.values ? `{ ${t.values.join(", ")} }` : `_makeValues(${t.length})`};
${isCircle ? `        std::vector<ListNode*> nodes = _toNodes(values, ${t.loopAt});
        int res = _positionOf(nodes, ${callee}(nodes.empty() ? nullptr : nodes[0]));
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] " << res << "\\n";`
      : `        std::vector<int> res = _toValues(${callee}(_toChain(values)), values.size());
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] " << ${t.values ? "_toJson" : "_summarise"}(res) << "\\n";`}
    } catch (...) {
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION\\n";
    }`).join("\n");

  return `#include <iostream>
#include <vector>
#include <string>

using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int val = 0, ListNode* next = nullptr) : val(val), next(next) {}
};

// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

std::vector<int> _makeValues(int n) {
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) values[i] = ((i % 1009) * (i % 1013)) % 97;
    return values;
}

ListNode* _toChain(const std::vector<int>& values) {
    ListNode* head = nullptr;
    for (size_t i = values.size(); i-- > 0;) head = new ListNode(values[i], head);
    return head;
}

std::vector<ListNode*> _toNodes(const std::vector<int>& values, int loopAt) {
    std::vector<ListNode*> nodes;
    for (int value : values) nodes.push_back(new ListNode(value));
    for (size_t i = 1; i < nodes.size(); ++i) nodes[i - 1]->next = nodes[i];
    if (loopAt >= 0) nodes.back()->next = nodes[loopAt];
    return nodes;
}

int _positionOf(const std::vector<ListNode*>& nodes, ListNode* node) {
    if (node == nullptr) return -1;
    for (size_t i = 0; i < nodes.size(); ++i) if (nodes[i] == node) return (int)i;
    throw 0;
}

std::vector<int> _toValues(ListNode* node, size_t count) {
    std::vector<int> values;
    for (; node != nullptr && values.size() <= count; node = node->next) values.push_back(node->val);
    return values;
}

std::string _toJson(const std::vector<int>& v) {
    std::string s = "[";
    for (size_t i = 0; i < v.size(); ++i) s += (i ? ", " : "") + std::to_string(v[i]);
    return s + "]";
}

std::string _summarise(const std::vector<int>& v) {
    long long sum = 0;
    for (int value : v) sum = (sum * 31 + value) % 1000003;
    return "[" + std::to_string(v.size()) + ", " + std::to_string(sum) + "]";
}

int main() {
${testCode}
    return 0;
}
`;
}

function buildJavaLinkedListHarness(playerCode, tests, tag, isCircle) {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  // StackOverflowError is not an Exception, so a deep recursion needs Throwable
  const testCode = tests.map((t, i) => `        try {
            int[] values = ${t.values ? `new int[]{ ${t.values.join(", ")} }` : `_makeValues(${t.length})`};
${isCircle ? `            ListNode[] nodes = _toNodes(values, ${t.loopAt});
            int res = _positionOf(nodes, ${receiver}.circleStart(nodes.length == 0 ? null : nodes[0]));
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + res);`
      : `            int[] res = _toValues(${receiver}.reverseChain(_toChain(values)), values.length);
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + ${t.values ? "Arrays.toString" : "_summarise"}(res));`}
        } catch (Throwable e) {
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION");
        }`).join("\n");

  return `import java.util.*;
${imports}

class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}

${topLevel}

public class Main {
    // --- PLAYER CODE START ---
    ${member}
    // --- PLAYER CODE END ---

    static int[] _makeValues(int n) {
        int[] values = new int[n];
        for (int i = 0; i < n; i++) values[i] = ((i % 1009) * (i % 1013)) % 97;
        return values;
    }

    static ListNode _toChain(int[] values) {
        ListNode head = null;
        for (int i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
        return head;
    }

    static ListNode[] _toNodes(int[] values, int loopAt) {
        ListNode[] nodes = new ListNode[values.length];
        for (int i = 0; i < nodes.length; i++) nodes[i] = new ListNode(values[i]);
        for (int i = 1; i < nodes.length; i++) nodes[i - 1].next = nodes[i];
        if (loopAt >= 0) nodes[nodes.length - 1].next = nodes[loopAt];
        return nodes;
    }

    static int _positionOf(ListNode[] nodes, ListNode node) {
        if (node == null) return -1;
        for (int i = 0; i < nodes.length; i++) if (nodes[i] == node) return i;
        throw new IllegalStateException();
    }

    static int[] _toValues(ListNode node, int count) {
        int[] values = new int[count + 1];
        int size = 0;
        for (; node != null && size <= count; node = node.next) values[size++] = node.val;
        return Arrays.copyOf(values, size);
    }

    static String _summarise(int[] v) {
        long sum = 0;
        for (int value : v) sum = (sum * 31 + value) % 1000003;
        return "[" + v.length + ", " + sum + "]";
    }

    public static void main(String[] args) {
${testCode}
    }
}
`;
}

function buildPythonLinkedListHarness(playerCode, tests, tag, isCircle) {
  const name = isCircle ? "circleStart" : "reverseChain";
  return `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

# --- PLAYER CODE START ---
${playerCode}
# --- PLAYER CODE END ---

import json

def _to_chain(values):
    head = None
    for value in reversed(values):
        head = ListNode(value, head)
    return head

def _find_circle(call, values, loop_at):
    nodes = [ListNode(value) for value in values]
    for before, after in zip(nodes, nodes[1:]):
        before.next = after
    if loop_at >= 0:
        nodes[-1].next = nodes[loop_at]
    found = call(nodes[0] if nodes else None)
    if found is None:
        return -1
    return next(i for i, node in enumerate(nodes) if node is found)

def _to_values(node, count):
    values = []
    while node is not None and len(values) <= count:
        values.append(node.val)
        node = node.next
    return values

def _summarise(values):
    total = 0
    for value in values:
        total = (total * 31 + value) % 1000003
    return [len(values), total]

def _run_harness():
    tests = json.loads('''${JSON.stringify(tests)}''')
    for i, test in enumerate(tests):
        try:
            is_speed_test = "length" in test
            values = [((i % 1009) * (i % 1013)) % 97 for i in range(test["length"])] if is_speed_test else test["values"]
            call = ${name} if "${name}" in globals() else Solution().${name}
${isCircle ? `            res = _find_circle(call, values, test["loopAt"])`
    : `            res = _to_values(call(_to_chain(values)), len(values))
            if is_speed_test:
                res = _summarise(res)`}
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {json.dumps(res)}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsLinkedListHarness(playerCode, tests, tag, isCircle) {
  const name = isCircle ? "circleStart" : "reverseChain";
  return `${LIST_NODE_JS}
// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _runHarness() {
  const tests = ${JSON.stringify(tests)};
  tests.forEach((test, i) => {
    try {
      const values = test.values || Array.from({ length: test.length }, (_, i) => ((i % 1009) * (i % 1013)) % 97);
      const call = typeof ${name} === "function" ? ${name} : (head) => new Solution().${name}(head);
${isCircle ? "      const res = _findCircle(call, values, test.loopAt);"
    : `      let res = _toValues(call(_toChain(values)), values.length);
      if (!test.values) res = [res.length, res.reduce((sum, value) => (sum * 31 + value) % 1000003, 0)];`}
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] \${JSON.stringify(res)}\`);
    } catch (err) {
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] EXCEPTION: \${err.message}\`);
    }
  });
}

_runHarness();
`;
}

// ─────────────────────────────────────────────────────────────────────────────
// (string words) -> bool HARNESSES (isAnswered)
// A test with `depth` builds its words like nestWords in
// frontend/src/challenges/verify.js.
// ─────────────────────────────────────────────────────────────────────────────

const WORDS_HARNESSES = {
  cpp: buildCppWordsHarness,
  java: buildJavaWordsHarness,
  python: buildPythonWordsHarness,
  javascript: buildJsWordsHarness,
};

const wordsLiteral = ({ words, depth }) => (words === undefined ? `_nestWords(${depth})` : JSON.stringify(words));

function buildCppWordsHarness(playerCode, tests, tag) {
  const callee = hasSolutionClass(playerCode) ? "Solution().isAnswered" : "isAnswered";
  const testCode = tests.map((t, i) => `    try {
        std::string words = ${wordsLiteral(t)};
        bool res = ${callee}(words);
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] " << (res ? "true" : "false") << "\\n";
    } catch (...) {
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION\\n";
    }`).join("\n");

  return `#include <iostream>
#include <vector>
#include <stack>
#include <string>
#include <unordered_map>
#include <map>
#include <algorithm>

using namespace std;

// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

std::string _nestWords(int depth) {
    std::string words;
    for (int i = 0; i < depth; ++i) words += "([{"[i % 3];
    for (int i = depth; i-- > 0;) words += ")]}"[i % 3];
    return words;
}

int main() {
${testCode}
    return 0;
}
`;
}

function buildJavaWordsHarness(playerCode, tests, tag) {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  const testCode = tests.map((t, i) => `        try {
            String words = ${wordsLiteral(t)};
            boolean res = ${receiver}.isAnswered(words);
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + res);
        } catch (Throwable e) {
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION");
        }`).join("\n");

  return `import java.util.*;
${imports}

${topLevel}

public class Main {
    // --- PLAYER CODE START ---
    ${member}
    // --- PLAYER CODE END ---

    static String _nestWords(int depth) {
        StringBuilder words = new StringBuilder();
        for (int i = 0; i < depth; i++) words.append("([{".charAt(i % 3));
        for (int i = depth - 1; i >= 0; i--) words.append(")]}".charAt(i % 3));
        return words.toString();
    }

    public static void main(String[] args) {
${testCode}
    }
}
`;
}

function buildPythonWordsHarness(playerCode, tests, tag) {
  return `# --- PLAYER CODE START ---
${playerCode}
# --- PLAYER CODE END ---

import json

def _nest_words(depth):
    return "".join("([{"[i % 3] for i in range(depth)) + "".join(")]}"[i % 3] for i in reversed(range(depth)))

def _run_harness():
    tests = json.loads('''${JSON.stringify(tests)}''')
    for i, test in enumerate(tests):
        try:
            words = test["words"] if "words" in test else _nest_words(test["depth"])
            call = isAnswered if "isAnswered" in globals() else Solution().isAnswered
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {json.dumps(call(words))}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsWordsHarness(playerCode, tests, tag) {
  return `// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _nestWords(depth) {
  const nested = (marks) => Array.from({ length: depth }, (_, i) => marks[i % 3]);
  return nested("([{").join("") + nested(")]}").reverse().join("");
}

function _runHarness() {
  const tests = ${JSON.stringify(tests)};
  tests.forEach((test, i) => {
    try {
      const words = test.words === undefined ? _nestWords(test.depth) : test.words;
      const call = typeof isAnswered === "function" ? isAnswered : (words) => new Solution().isAnswered(words);
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] \${JSON.stringify(call(words))}\`);
    } catch (err) {
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] EXCEPTION: \${err.message}\`);
    }
  });
}

_runHarness();
`;
}

// ─────────────────────────────────────────────────────────────────────────────
// (int[] values) -> int[] HARNESSES
// Used by Queue (serveInOrder) and Monotonic Stack (whoAnswers).
// A test with `length` builds its values like generateCalls and generateHeights
// in frontend/src/challenges/verify.js, and prints [count, checksum].
// ─────────────────────────────────────────────────────────────────────────────

const SERVE_IN_ORDER = {
  name: "serveInOrder",
  value: "i < n - n / 3 ? i % 9973 + 1 : 0",
  pythonValue: "i % 9973 + 1 if i < n - n // 3 else 0",
};
const SEND_MOST_URGENT = {
  name: "sendMostUrgent",
  value: "i % 3 == 2 ? 0 : i % 9973 * 7919 % 9973 + 1",
  pythonValue: "0 if i % 3 == 2 else i % 9973 * 7919 % 9973 + 1",
};
const WHO_ANSWERS = {
  name: "whoAnswers",
  value: "n - i + i * 5 % 13",
  pythonValue: "n - i + i * 5 % 13",
};

const LIST_HARNESSES = {
  cpp: buildCppListHarness,
  java: buildJavaListHarness,
  python: buildPythonListHarness,
  javascript: buildJsListHarness,
};

function buildCppListHarness(playerCode, tests, tag, { name, value }) {
  const callee = hasSolutionClass(playerCode) ? `Solution().${name}` : name;
  const testCode = tests.map((t, i) => `    try {
        std::vector<int> values = ${t.values ? `{ ${t.values.join(", ")} }` : `_makeValues(${t.length})`};
        std::vector<int> res = ${callee}(values);
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] " << ${t.values ? "_toJson" : "_summarise"}(res) << "\\n";
    } catch (...) {
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION\\n";
    }`).join("\n");

  return `#include <iostream>
#include <vector>
#include <queue>
#include <deque>
#include <stack>
#include <list>
#include <string>
#include <algorithm>

using namespace std;

// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

std::vector<int> _makeValues(int n) {
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) values[i] = ${value};
    return values;
}

std::string _toJson(const std::vector<int>& v) {
    std::string s = "[";
    for (size_t i = 0; i < v.size(); ++i) s += (i ? ", " : "") + std::to_string(v[i]);
    return s + "]";
}

std::string _summarise(const std::vector<int>& v) {
    long long sum = 0;
    for (int value : v) sum = (sum * 31 + value) % 1000003;
    return "[" + std::to_string(v.size()) + ", " + std::to_string(sum) + "]";
}

int main() {
${testCode}
    return 0;
}
`;
}

function buildJavaListHarness(playerCode, tests, tag, { name, value }) {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  const testCode = tests.map((t, i) => `        try {
            int[] values = ${t.values ? `new int[]{ ${t.values.join(", ")} }` : `_makeValues(${t.length})`};
            int[] res = ${receiver}.${name}(values);
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + ${t.values ? "Arrays.toString" : "_summarise"}(res));
        } catch (Throwable e) {
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION");
        }`).join("\n");

  return `import java.util.*;
${imports}

${topLevel}

public class Main {
    // --- PLAYER CODE START ---
    ${member}
    // --- PLAYER CODE END ---

    static int[] _makeValues(int n) {
        int[] values = new int[n];
        for (int i = 0; i < n; i++) values[i] = ${value};
        return values;
    }

    static String _summarise(int[] v) {
        long sum = 0;
        for (int value : v) sum = (sum * 31 + value) % 1000003;
        return "[" + v.length + ", " + sum + "]";
    }

    public static void main(String[] args) {
${testCode}
    }
}
`;
}

function buildPythonListHarness(playerCode, tests, tag, { name, pythonValue }) {
  return `# --- PLAYER CODE START ---
${playerCode}
# --- PLAYER CODE END ---

import json

def _make_values(n):
    return [${pythonValue} for i in range(n)]

def _summarise(values):
    total = 0
    for value in values:
        total = (total * 31 + value) % 1000003
    return [len(values), total]

def _run_harness():
    tests = json.loads('''${JSON.stringify(tests)}''')
    for i, test in enumerate(tests):
        try:
            is_speed_test = "length" in test
            values = _make_values(test["length"]) if is_speed_test else test["values"]
            call = ${name} if "${name}" in globals() else Solution().${name}
            res = call(values)
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {json.dumps(_summarise(res) if is_speed_test else res)}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsListHarness(playerCode, tests, tag, { name, value }) {
  return `// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _makeValues(n) {
  return Array.from({ length: n }, (_, i) => (${value}));
}

function _runHarness() {
  const tests = ${JSON.stringify(tests)};
  tests.forEach((test, i) => {
    try {
      const call = typeof ${name} === "function" ? ${name} : (values) => new Solution().${name}(values);
      let res = call(test.values || _makeValues(test.length));
      if (!test.values) res = [res.length, res.reduce((sum, value) => (sum * 31 + value) % 1000003, 0)];
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] \${JSON.stringify(res)}\`);
    } catch (err) {
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] EXCEPTION: \${err.message}\`);
    }
  });
}

_runHarness();
`;
}

// ─────────────────────────────────────────────────────────────────────────────
// (TreeNode root) -> int[], boolean or int HARNESSES
// Used by Depth First (rootsInOrder), Breadth First (brightestOfEachRow) and
// Search Tree (isInOrder). Common Ancestor (whereTheyMeet) also takes two values, a and b.
// Trees come row by row, with null for a gap. A speed test gives only a length: the
// tree is then one long line, and the answer is printed as a summary.
// ─────────────────────────────────────────────────────────────────────────────

const TREE_HARNESSES = {
  cpp: buildCppTreeHarness,
  java: buildJavaTreeHarness,
  python: buildPythonTreeHarness,
  javascript: buildJsTreeHarness,
};

/** The two values that go after the tree, if the challenge has them. */
const afterTree = ({ a, b }) => (a === undefined ? "" : `, ${a}, ${b}`);

/** An answer of the wrong type should not compile. */
const CPP_ANSWER_TYPES = { isInOrder: "bool", whereTheyMeet: "int" };

function buildCppTreeHarness(playerCode, tests, tag, name) {
  const callee = hasSolutionClass(playerCode) ? `Solution().${name}` : name;
  const type = CPP_ANSWER_TYPES[name] ?? "std::vector<int>";
  const testCode = tests.map(({ tree, length, ...values }, i) => `    try {
        ${type} res = ${callee}(${tree ? `_toTree({ ${tree.map((value) => value ?? "_GAP").join(", ")} })` : `_longTree(${length})`}${afterTree(values)});
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] " << _toJson(${tree ? "res" : "_summary(res)"}) << "\\n";
    } catch (...) {
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION\\n";
    }`).join("\n");

  return `#include <iostream>
#include <vector>
#include <stack>
#include <queue>
#include <string>
#include <climits>
#include <algorithm>
#include <functional>

using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int val = 0, TreeNode* left = nullptr, TreeNode* right = nullptr) : val(val), left(left), right(right) {}
};

// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

const int _GAP = INT_MIN;

TreeNode* _toTree(const std::vector<int>& values) {
    std::vector<TreeNode*> nodes;
    for (int value : values) nodes.push_back(value == _GAP ? nullptr : new TreeNode(value));
    size_t next = 1;
    for (TreeNode* node : nodes) {
        if (node == nullptr) continue;
        if (next < nodes.size()) node->left = nodes[next++];
        if (next < nodes.size()) node->right = nodes[next++];
    }
    return nodes.empty() ? nullptr : nodes[0];
}

std::string _toJson(bool isTrue) { return isTrue ? "true" : "false"; }
std::string _toJson(int value) { return std::to_string(value); }

TreeNode* _longTree(int length) {
    TreeNode* below = nullptr;
    for (int i = length - 1; i >= 0; i--) {
        int value = ((i % 1009) * (i % 1013)) % 97;
        below = i % 2 ? new TreeNode(value, below) : new TreeNode(value, nullptr, below);
    }
    return below;
}

std::vector<int> _summary(const std::vector<int>& v) {
    long long sum = 0;
    for (int value : v) sum = (sum * 31 + value) % 1000003;
    return { (int) v.size(), (int) sum };
}

std::string _toJson(const std::vector<int>& v) {
    std::string s = "[";
    for (size_t i = 0; i < v.size(); ++i) s += (i ? ", " : "") + std::to_string(v[i]);
    return s + "]";
}

int main() {
${testCode}
    return 0;
}
`;
}

function buildJavaTreeHarness(playerCode, tests, tag, name) {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  // The answer may be an int[] or a List<Integer>: _toJson takes either
  const testCode = tests.map(({ tree, length, ...values }, i) => `        try {
            TreeNode root = ${tree ? `_toTree(new Integer[]{ ${tree.map((value) => String(value)).join(", ")} })` : `_longTree(${length})`};
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + ${tree ? "_toJson" : "_summary"}(${receiver}.${name}(root${afterTree(values)})));
        } catch (Throwable e) {
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION");
        }`).join("\n");

  return `import java.util.*;
${imports}

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode() {}
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
}

${topLevel}

public class Main {
    // --- PLAYER CODE START ---
    ${member}
    // --- PLAYER CODE END ---

    static TreeNode _toTree(Integer[] values) {
        TreeNode[] nodes = new TreeNode[values.length];
        for (int i = 0; i < nodes.length; i++) if (values[i] != null) nodes[i] = new TreeNode(values[i]);
        int next = 1;
        for (TreeNode node : nodes) {
            if (node == null) continue;
            if (next < nodes.length) node.left = nodes[next++];
            if (next < nodes.length) node.right = nodes[next++];
        }
        return nodes.length == 0 ? null : nodes[0];
    }

    static TreeNode _longTree(int length) {
        TreeNode below = null;
        for (int i = length - 1; i >= 0; i--) {
            int value = ((i % 1009) * (i % 1013)) % 97;
            below = i % 2 == 1 ? new TreeNode(value, below, null) : new TreeNode(value, null, below);
        }
        return below;
    }

    static String _toJson(int[] values) { return Arrays.toString(values); }
    static String _toJson(List<Integer> values) { return String.valueOf(values); }
    static String _toJson(boolean isTrue) { return String.valueOf(isTrue); }
    static String _toJson(int value) { return String.valueOf(value); }

    static String _summary(int[] values) {
        long sum = 0;
        for (int value : values) sum = (sum * 31 + value) % 1000003;
        return "[" + values.length + ", " + sum + "]";
    }
    static String _summary(List<Integer> values) {
        int[] copy = new int[values.size()];
        int next = 0;
        for (int value : values) copy[next++] = value;
        return _summary(copy);
    }

    public static void main(String[] args) {
${testCode}
    }
}
`;
}

function buildPythonTreeHarness(playerCode, tests, tag, name) {
  return `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

# --- PLAYER CODE START ---
${playerCode}
# --- PLAYER CODE END ---

import json

def _to_tree(values):
    nodes = [None if value is None else TreeNode(value) for value in values]
    below = iter(nodes[1:])
    for node in nodes:
        if node is not None:
            node.left = next(below, None)
            node.right = next(below, None)
    return nodes[0] if nodes else None

def _long_tree(length):
    below = None
    for i in range(length - 1, -1, -1):
        value = ((i % 1009) * (i % 1013)) % 97
        below = TreeNode(value, below) if i % 2 else TreeNode(value, None, below)
    return below

def _summary(values):
    total = 0
    for value in values:
        total = (total * 31 + value) % 1000003
    return [len(values), total]

def _run_harness():
    tests = json.loads('''${JSON.stringify(tests)}''')
    for i, test in enumerate(tests):
        try:
            call = ${name} if "${name}" in globals() else Solution().${name}
            values = [test["a"], test["b"]] if "a" in test else []
            result = call(_to_tree(test["tree"]), *values) if "tree" in test else _summary(call(_long_tree(test["length"])))
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {json.dumps(result)}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsTreeHarness(playerCode, tests, tag, name) {
  return `${TREE_NODE_JS}
// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _runHarness() {
  const tests = ${JSON.stringify(tests)};
  tests.forEach((test, i) => {
    try {
      const call = typeof ${name} === "function" ? ${name} : (...inputs) => new Solution().${name}(...inputs);
      const root = test.tree ? _toTree(test.tree) : _longTree(Array.from({ length: test.length }, (_, i) => ((i % 1009) * (i % 1013)) % 97));
      let res = "a" in test ? call(root, test.a, test.b) : call(root);
      if (!test.tree) res = [res.length, res.reduce((sum, value) => (sum * 31 + value) % 1000003, 0)];
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] \${JSON.stringify(res)}\`);
    } catch (err) {
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] EXCEPTION: \${err.message}\`);
    }
  });
}

_runHarness();
`;
}

// ─────────────────────────────────────────────────────────────────────────────
// (int n, int[][] roads, int...) -> int or boolean HARNESSES
// For challenges on graphs: a number of places, a list of roads, and then any more
// numbers. Used by Breadth First Search on a graph (fewestBridges) and Two Colours
// (canBeShared).
// A speed test gives only a length. Its roads are made inside the program, with the same
// formulas as generateBridges and generateRing in frontend/src/challenges/verify.js.
// ─────────────────────────────────────────────────────────────────────────────

//
// The answer may be a number, true or false, or a list of numbers. For a speed test, only
// [count, checksum] of a list is printed.
const NUMBER_HARNESSES = {
  cpp: buildCppNumberHarness,
  java: buildJavaNumberHarness,
  python: buildPythonNumberHarness,
  javascript: buildJsNumberHarness,
};

/** For each trial of the Long Water: the function, and what it is called with. Every answer is one number. */
const ANSWERS_WITH_A_NUMBER = {
  "step-table": ["fewestHonks", ({ geese, length }) => [geese ?? { length }]],
  "fewest-coins": ["fewestBuckets", ({ sizes, jar }) => [sizes, jar]],
  "knapsack": ["bestPack", ({ limit, weights, worths }) => [limit, weights, worths]],
  "common-subsequence": ["sharedDays", ({ a, b }) => [a, b]],
  "edit-distance": ["fewestChanges", ({ from, to }) => [from, to]],
};

/** How each language writes a list, a long list (see generateValues), a word and a number. */
const written = (value, { list, longList, word }) => {
  if (Array.isArray(value)) return list(value.join(", "));
  if (typeof value === "string") return word(JSON.stringify(value));
  return typeof value === "object" ? longList(value.length) : `${value}`;
};

function buildCppNumberHarness(playerCode, tests, tag, name) {
  const callee = hasSolutionClass(playerCode) ? `Solution().${name}` : name;
  const spelling = { list: (values) => `std::vector<int>{ ${values} }`, longList: (n) => `_makeValues(${n})`, word: (text) => `std::string(${text})` };
  const testCode = tests.map((values, i) => `    try {
${values.map((value, k) => `        auto input${k} = ${written(value, spelling)};`).join("\n")}
        int res = ${callee}(${values.map((_, k) => `input${k}`).join(", ")});
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] " << res << "\\n";
    } catch (...) {
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION\\n";
    }`).join("\n");

  return `#include <iostream>
#include <vector>
#include <string>
#include <map>
#include <unordered_map>
#include <set>
#include <queue>
#include <deque>
#include <climits>
#include <numeric>
#include <functional>
#include <algorithm>

using namespace std;

// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

std::vector<int> _makeValues(int n) {
    std::vector<int> values(n);
    for (int i = 0; i < n; ++i) values[i] = ((i % 1009) * (i % 1013)) % 97;
    return values;
}

int main() {
${testCode}
    return 0;
}
`;
}

function buildJavaNumberHarness(playerCode, tests, tag, name) {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  const spelling = { list: (values) => `new int[]{ ${values} }`, longList: (n) => `_makeValues(${n})`, word: (text) => text };
  // Each test is a method of its own, because Java allows only 64 KB in one
  const testCode = tests.map((values, i) => `    static void _test${i}() {
        try {
            int res = ${receiver}.${name}(${values.map((value) => written(value, spelling)).join(", ")});
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + res);
        } catch (Throwable e) {
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION");
        }
    }`).join("\n");

  return `import java.util.*;
${imports}

${topLevel}

public class Main {
    // --- PLAYER CODE START ---
    ${member}
    // --- PLAYER CODE END ---

    static int[] _makeValues(int n) {
        int[] values = new int[n];
        for (int i = 0; i < n; i++) values[i] = ((i % 1009) * (i % 1013)) % 97;
        return values;
    }

${testCode}

    public static void main(String[] args) {
${tests.map((_, i) => `        _test${i}();`).join("\n")}
    }
}
`;
}

function buildPythonNumberHarness(playerCode, tests, tag, name) {
  return `# --- PLAYER CODE START ---
${playerCode}
# --- PLAYER CODE END ---

import json

def _make_values(n):
    return [((i % 1009) * (i % 1013)) % 97 for i in range(n)]

def _run_harness():
    tests = json.loads('''${JSON.stringify(tests)}''')
    for i, values in enumerate(tests):
        try:
            values = [_make_values(value["length"]) if isinstance(value, dict) else value for value in values]
            call = ${name} if "${name}" in globals() else Solution().${name}
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {json.dumps(call(*values))}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsNumberHarness(playerCode, tests, tag, name) {
  return `// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _makeValues(n) {
  return Array.from({ length: n }, (_, i) => ((i % 1009) * (i % 1013)) % 97);
}

function _runHarness() {
  const tests = ${JSON.stringify(tests)};
  tests.forEach((test, i) => {
    try {
      const values = test.map((value) => (value.length && value.constructor === Object ? _makeValues(value.length) : value));
      const call = typeof ${name} === "function" ? ${name} : (...inputs) => new Solution().${name}(...inputs);
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] \${JSON.stringify(call(...values))}\`);
    } catch (err) {
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] EXCEPTION: \${err.message}\`);
    }
  });
}

_runHarness();
`;
}

const GRAPH_HARNESSES = {
  cpp: buildCppGraphHarness,
  java: buildJavaGraphHarness,
  python: buildPythonGraphHarness,
  javascript: buildJsGraphHarness,
};

/** The roads of a speed test: "net" for a row with short cuts, "ring", "row" for a row in a hidden order, "calls" for ropes and questions, "ropes" for ropes with a length, "tolls" for roads with a price, "gifts" for one-way roads that may pay, or "rounds" for a ring with short cuts, last road first. */
const makeRoads = ({ length, shape = "net" }) => `_makeRoads(${length}, "${shape}")`;

/** What goes after the roads. */
const afterRoads = ({ numbers }) => numbers.map((number) => `, ${number}`).join("");

function buildCppGraphHarness(playerCode, tests, tag, name) {
  const callee = hasSolutionClass(playerCode) ? `Solution().${name}` : name;
  const testCode = tests.map((t, i) => `    try {
        std::vector<std::vector<int>> roads = ${t.length ? makeRoads(t) : `{ ${t.roads.map((road) => `std::vector<int>{ ${road.join(", ")} }`).join(", ")} }`};
        auto res = ${callee}(${t.length ?? t.n}, roads${afterRoads(t)});
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] ";
        _show(res, ${!!t.length});
        std::cout << "\\n";
    } catch (...) {
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION\\n";
    }`).join("\n");

  return `#include <iostream>
#include <vector>
#include <queue>
#include <deque>
#include <stack>
#include <list>
#include <map>
#include <set>
#include <unordered_map>
#include <unordered_set>
#include <string>
#include <climits>
#include <algorithm>

using namespace std;

// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

template <typename T> void _show(const T& answer, bool) { std::cout << std::boolalpha << answer; }
void _show(const std::vector<int>& list, bool isLong) {
    if (isLong) {
        long long sum = 0;
        for (int value : list) sum = (sum * 31 + value) % 1000003;
        std::cout << "[" << list.size() << "," << sum << "]";
        return;
    }
    std::cout << "[";
    for (size_t i = 0; i < list.size(); ++i) std::cout << (i ? "," : "") << list[i];
    std::cout << "]";
}
void _show(const std::vector<std::vector<int>>& table, bool isLong) {
    if (isLong) {
        std::vector<int> all;
        for (const auto& row : table) all.insert(all.end(), row.begin(), row.end());
        _show(all, true);
        return;
    }
    std::cout << "[";
    for (size_t i = 0; i < table.size(); ++i) {
        if (i) std::cout << ",";
        _show(table[i], false);
    }
    std::cout << "]";
}

std::vector<std::vector<int>> _makeRoads(int n, const std::string& shape) {
    std::vector<std::vector<int>> roads;
    if (shape == "gifts") {
        for (int i = n - 1; i > 0; --i) {
            roads.push_back({ i - 1, i, i * 7919 % 5 - 1 });
            if (i > 1) roads.push_back({ i - 2, i, 7 + i % 3 });
        }
        return roads;
    }
    if (shape == "tolls") {
        for (int i = n - 1; i > 0; --i) {
            int other = i * 7919 % i;
            roads.push_back({ 0, i, 5 * i + 1 });
            roads.push_back({ i - 1, i, 1 + i * 7919 % 5 });
            if (i % 2) roads.push_back({ i, other, 5 * (i - other) + 2 });
        }
        return roads;
    }
    if (shape == "ropes") {
        int half = n / 2;
        roads.push_back({ 0, half, half });
        for (int k = 0; k + 1 < half; ++k) {
            int i = (k + half / 2) % (half - 1), length = 1 + i / 8, other = 1 + i * 7919 % (i + 1);
            roads.push_back({ i, i + 1, length });
            roads.push_back({ 0, other, length + 1 });
            roads.push_back({ half + i + 1, half + i, length });
            roads.push_back({ half + other, half, length + 1 });
        }
        return roads;
    }
    if (shape == "calls") {
        int half = n / 2;
        for (int i = 0; i + 1 < half; ++i) {
            int other = (int) (i * 7919LL % half);
            roads.push_back({ 1, i, i + 1 });
            roads.push_back({ 0, 0, other });
            roads.push_back({ 1, half + i + 1, half + i });
            roads.push_back({ 0, half + other, half });
        }
        return roads;
    }
    if (shape == "row") {
        auto place = [n](int i) { return i % 2 ? n - (i + 1) / 2 : i / 2; };
        for (int i = n - 2; i >= 0; --i) roads.push_back({ place(i), place(i + 1) });
        return roads;
    }
    if (shape == "rounds") {
        for (int i = n - 1; i >= 0; --i) {
            roads.push_back({ i, (i + 1) % n });
            roads.push_back({ (i + 2) % n, i });
        }
        return roads;
    }
    if (shape == "ring") {
        for (int first = 0; first < 2; ++first) for (int i = first; i + 1 < n; i += 2) roads.push_back({ i, i + 1 });
        roads.push_back({ n - 1, 0 });
        return roads;
    }
    for (int i = n - 2; i >= 0; --i) {
        roads.push_back({ i + 1, i });
        if (i % 2 == 0 && i + 2 < n) roads.push_back({ i, i + 2 });
    }
    return roads;
}

int main() {
${testCode}
    return 0;
}
`;
}

function buildJavaGraphHarness(playerCode, tests, tag, name) {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  const testCode = tests.map((t, i) => `        try {
            int[][] roads = ${t.length ? makeRoads(t) : `new int[][]{ ${t.roads.map((road) => `{ ${road.join(", ")} }`).join(", ")} }`};
            var res = ${receiver}.${name}(${t.length ?? t.n}, roads${afterRoads(t)});
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + _show(res, ${!!t.length}));
        } catch (Throwable e) {
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] EXCEPTION");
        }`).join("\n");

  return `import java.util.*;
${imports}

${topLevel}

public class Main {
    // --- PLAYER CODE START ---
    ${member}
    // --- PLAYER CODE END ---

    static String _show(Object answer, boolean isLong) {
        if (answer instanceof int[][]) {
            int[][] table = (int[][]) answer;
            return isLong ? _show(Arrays.stream(table).flatMapToInt(Arrays::stream).toArray(), true) : Arrays.deepToString(table);
        }
        if (!(answer instanceof int[])) return String.valueOf(answer);
        int[] list = (int[]) answer;
        if (!isLong) return Arrays.toString(list);
        long sum = 0;
        for (int value : list) sum = (sum * 31 + value) % 1000003;
        return "[" + list.length + "," + sum + "]";
    }

    static int[][] _makeRoads(int n, String shape) {
        List<int[]> roads = new ArrayList<>();
        if (shape.equals("gifts")) {
            for (int i = n - 1; i > 0; i--) {
                roads.add(new int[]{ i - 1, i, i * 7919 % 5 - 1 });
                if (i > 1) roads.add(new int[]{ i - 2, i, 7 + i % 3 });
            }
            return roads.toArray(new int[0][]);
        }
        if (shape.equals("tolls")) {
            for (int i = n - 1; i > 0; i--) {
                int other = i * 7919 % i;
                roads.add(new int[]{ 0, i, 5 * i + 1 });
                roads.add(new int[]{ i - 1, i, 1 + i * 7919 % 5 });
                if (i % 2 == 1) roads.add(new int[]{ i, other, 5 * (i - other) + 2 });
            }
            return roads.toArray(new int[0][]);
        }
        if (shape.equals("ropes")) {
            int half = n / 2;
            roads.add(new int[]{ 0, half, half });
            for (int k = 0; k + 1 < half; k++) {
                int i = (k + half / 2) % (half - 1), length = 1 + i / 8, other = 1 + i * 7919 % (i + 1);
                roads.add(new int[]{ i, i + 1, length });
                roads.add(new int[]{ 0, other, length + 1 });
                roads.add(new int[]{ half + i + 1, half + i, length });
                roads.add(new int[]{ half + other, half, length + 1 });
            }
            return roads.toArray(new int[0][]);
        }
        if (shape.equals("calls")) {
            int half = n / 2;
            for (int i = 0; i + 1 < half; i++) {
                int other = (int) (i * 7919L % half);
                roads.add(new int[]{ 1, i, i + 1 });
                roads.add(new int[]{ 0, 0, other });
                roads.add(new int[]{ 1, half + i + 1, half + i });
                roads.add(new int[]{ 0, half + other, half });
            }
            return roads.toArray(new int[0][]);
        }
        if (shape.equals("row")) {
            for (int i = n - 2; i >= 0; i--) {
                int even = i % 2 == 0 ? i : i + 1, odd = i % 2 == 0 ? i + 1 : i;
                int near = even / 2, far = n - (odd + 1) / 2; // the row runs to and fro between both ends
                roads.add(i % 2 == 0 ? new int[]{ near, far } : new int[]{ far, near });
            }
            return roads.toArray(new int[0][]);
        }
        if (shape.equals("rounds")) {
            for (int i = n - 1; i >= 0; i--) {
                roads.add(new int[]{ i, (i + 1) % n });
                roads.add(new int[]{ (i + 2) % n, i });
            }
            return roads.toArray(new int[0][]);
        }
        if (shape.equals("ring")) {
            for (int first = 0; first < 2; first++) for (int i = first; i + 1 < n; i += 2) roads.add(new int[]{ i, i + 1 });
            roads.add(new int[]{ n - 1, 0 });
            return roads.toArray(new int[0][]);
        }
        for (int i = n - 2; i >= 0; i--) {
            roads.add(new int[]{ i + 1, i });
            if (i % 2 == 0 && i + 2 < n) roads.add(new int[]{ i, i + 2 });
        }
        return roads.toArray(new int[0][]);
    }

    public static void main(String[] args) {
${testCode}
    }
}
`;
}

function buildPythonGraphHarness(playerCode, tests, tag, name) {
  return `# --- PLAYER CODE START ---
${playerCode}
# --- PLAYER CODE END ---

import json

def _make_roads(n, shape):
    if shape == "gifts":
        roads = []
        for i in range(n - 1, 0, -1):
            roads.append([i - 1, i, i * 7919 % 5 - 1])
            if i > 1:
                roads.append([i - 2, i, 7 + i % 3])
        return roads
    if shape == "tolls":
        roads = []
        for i in range(n - 1, 0, -1):
            other = i * 7919 % i
            roads += [[0, i, 5 * i + 1], [i - 1, i, 1 + i * 7919 % 5]]
            if i % 2:
                roads.append([i, other, 5 * (i - other) + 2])
        return roads
    if shape == "ropes":
        half = n // 2
        ropes = [[0, half, half]]
        for k in range(half - 1):
            i = (k + half // 2) % (half - 1)
            length, other = 1 + i // 8, 1 + i * 7919 % (i + 1)
            ropes += [[i, i + 1, length], [0, other, length + 1], [half + i + 1, half + i, length], [half + other, half, length + 1]]
        return ropes
    if shape == "calls":
        half = n // 2
        calls = []
        for i in range(half - 1):
            other = i * 7919 % half
            calls += [[1, i, i + 1], [0, 0, other], [1, half + i + 1, half + i], [0, half + other, half]]
        return calls
    if shape == "row":
        place = lambda i: n - (i + 1) // 2 if i % 2 else i // 2
        return [[place(i), place(i + 1)] for i in range(n - 2, -1, -1)]
    if shape == "rounds":
        return [road for i in range(n - 1, -1, -1) for road in ([i, (i + 1) % n], [(i + 2) % n, i])]
    if shape == "ring":
        return [[i, i + 1] for first in range(2) for i in range(first, n - 1, 2)] + [[n - 1, 0]]
    roads = []
    for i in range(n - 2, -1, -1):
        roads.append([i + 1, i])
        if i % 2 == 0 and i + 2 < n:
            roads.append([i, i + 2])
    return roads

def _run_harness():
    tests = json.loads('''${JSON.stringify(tests)}''')
    for i, test in enumerate(tests):
        try:
            call = ${name} if "${name}" in globals() else Solution().${name}
            if "length" in test:
                res = call(test["length"], _make_roads(test["length"], test.get("shape")), *test["numbers"])
                if isinstance(res, list):
                    if res and isinstance(res[0], list):
                        res = [value for row in res for value in row]
                    total = 0
                    for value in res:
                        total = (total * 31 + value) % 1000003
                    res = [len(res), total]
            else:
                res = call(test["n"], test["roads"], *test["numbers"])
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {json.dumps(res)}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsGraphHarness(playerCode, tests, tag, name) {
  return `// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _makeRoads(n, shape) {
  const roads = [];
  if (shape === "gifts") {
    for (let i = n - 1; i > 0; i--) {
      roads.push([i - 1, i, ((i * 7919) % 5) - 1]);
      if (i > 1) roads.push([i - 2, i, 7 + (i % 3)]);
    }
    return roads;
  }
  if (shape === "tolls") {
    for (let i = n - 1; i > 0; i--) {
      const other = (i * 7919) % i;
      roads.push([0, i, 5 * i + 1], [i - 1, i, 1 + ((i * 7919) % 5)]);
      if (i % 2) roads.push([i, other, 5 * (i - other) + 2]);
    }
    return roads;
  }
  if (shape === "ropes") {
    const half = n / 2;
    roads.push([0, half, half]);
    for (let k = 0; k + 1 < half; k++) {
      const i = (k + half / 2) % (half - 1);
      const length = 1 + Math.floor(i / 8);
      const other = 1 + ((i * 7919) % (i + 1));
      roads.push([i, i + 1, length], [0, other, length + 1], [half + i + 1, half + i, length], [half + other, half, length + 1]);
    }
    return roads;
  }
  if (shape === "calls") {
    const half = n / 2;
    for (let i = 0; i + 1 < half; i++) {
      const other = (i * 7919) % half;
      roads.push([1, i, i + 1], [0, 0, other], [1, half + i + 1, half + i], [0, half + other, half]);
    }
    return roads;
  }
  if (shape === "row") {
    const place = (i) => (i % 2 ? n - (i + 1) / 2 : i / 2);
    for (let i = n - 2; i >= 0; i--) roads.push([place(i), place(i + 1)]);
    return roads;
  }
  if (shape === "rounds") {
    for (let i = n - 1; i >= 0; i--) roads.push([i, (i + 1) % n], [(i + 2) % n, i]);
    return roads;
  }
  if (shape === "ring") {
    for (const first of [0, 1]) for (let i = first; i + 1 < n; i += 2) roads.push([i, i + 1]);
    roads.push([n - 1, 0]);
    return roads;
  }
  for (let i = n - 2; i >= 0; i--) {
    roads.push([i + 1, i]);
    if (i % 2 === 0 && i + 2 < n) roads.push([i, i + 2]);
  }
  return roads;
}

function _runHarness() {
  const tests = ${JSON.stringify(tests)};
  tests.forEach((test, i) => {
    try {
      const call = typeof ${name} === "function" ? ${name} : (...inputs) => new Solution().${name}(...inputs);
      let res = test.length
        ? call(test.length, _makeRoads(test.length, test.shape), ...test.numbers)
        : call(test.n, test.roads, ...test.numbers);
      if (test.length && Array.isArray(res)) res = res.flat();
      if (test.length && Array.isArray(res)) res = [res.length, res.reduce((sum, value) => (sum * 31 + value) % 1000003, 0)];
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] \${JSON.stringify(res)}\`);
    } catch (err) {
      console.log(\`[ALGOVERSE_TEST_RESULT:${tag}:\${i}] EXCEPTION: \${err.message}\`);
    }
  });
}

_runHarness();
`;
}
