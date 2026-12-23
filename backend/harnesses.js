import { LIST_NODE_JS } from "../frontend/src/challenges/linked-list/listNode.js";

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
  if (challengeId === "linked-list") return LINKED_LIST_HARNESSES[language](playerCode, inputs, tag);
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

function buildCppTwoPointersHarness(playerCode, tests, tag) {
  const callee = hasSolutionClass(playerCode) ? "Solution().findResonancePair" : "findResonancePair";
  let testCode = "";
  tests.forEach((t, i) => {
    const freqsVals = t.frequencies.join(", ");
    testCode += `    {\n`;
    testCode += `        std::vector<int> freqs = { ${freqsVals} };\n`;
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
    const freqsVals = t.frequencies.join(", ");
    testCode += `        {\n`;
    testCode += `            int[] freqs = new int[]{ ${freqsVals} };\n`;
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
            freqs = test["frequencies"]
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
      let res;
      if (typeof findResonancePair === "function") {
        res = findResonancePair(test.frequencies, test.target);
      } else if (typeof Solution === "function" && new Solution().findResonancePair) {
        const sol = new Solution();
        res = sol.findResonancePair(test.frequencies, test.target);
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
// LINKED LIST HARNESSES (reverseChain)
// Tests give a list of values. The program strings them into a chain, and reads
// the answer back into a list, stopping one past the end in case it circles. A
// test with `length` builds its values like generateValues in
// frontend/src/challenges/verify.js, and prints [count, checksum].
// ─────────────────────────────────────────────────────────────────────────────

const LINKED_LIST_HARNESSES = {
  cpp: buildCppLinkedListHarness,
  java: buildJavaLinkedListHarness,
  python: buildPythonLinkedListHarness,
  javascript: buildJsLinkedListHarness,
};

function buildCppLinkedListHarness(playerCode, tests, tag) {
  const callee = hasSolutionClass(playerCode) ? "Solution().reverseChain" : "reverseChain";
  const testCode = tests.map((t, i) => `    try {
        std::vector<int> values = ${t.values ? `{ ${t.values.join(", ")} }` : `_makeValues(${t.length})`};
        std::vector<int> res = _toValues(${callee}(_toChain(values)), values.size());
        std::cout << "[ALGOVERSE_TEST_RESULT:${tag}:${i}] " << ${t.values ? "_toJson" : "_summarise"}(res) << "\\n";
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

function buildJavaLinkedListHarness(playerCode, tests, tag) {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  // StackOverflowError is not an Exception, so a deep recursion needs Throwable
  const testCode = tests.map((t, i) => `        try {
            int[] values = ${t.values ? `new int[]{ ${t.values.join(", ")} }` : `_makeValues(${t.length})`};
            int[] res = _toValues(${receiver}.reverseChain(_toChain(values)), values.length);
            System.out.println("[ALGOVERSE_TEST_RESULT:${tag}:${i}] " + ${t.values ? "Arrays.toString" : "_summarise"}(res));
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

function buildPythonLinkedListHarness(playerCode, tests, tag) {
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
            turn = reverseChain if "reverseChain" in globals() else Solution().reverseChain
            res = _to_values(turn(_to_chain(values)), len(values))
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {json.dumps(_summarise(res) if is_speed_test else res)}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsLinkedListHarness(playerCode, tests, tag) {
  return `${LIST_NODE_JS}
// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _runHarness() {
  const tests = ${JSON.stringify(tests)};
  tests.forEach((test, i) => {
    try {
      const values = test.values || Array.from({ length: test.length }, (_, i) => ((i % 1009) * (i % 1013)) % 97);
      const turn = typeof reverseChain === "function" ? reverseChain : (head) => new Solution().reverseChain(head);
      let res = _toValues(turn(_toChain(values)), values.length);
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
