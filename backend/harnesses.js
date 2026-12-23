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
// BINARY SEARCH HARNESSES (search)
// ─────────────────────────────────────────────────────────────────────────────

function buildCppHarness(playerCode, tests, tag) {
  const callee = hasSolutionClass(playerCode) ? "Solution().search" : "search";
  let testCode = "";
  tests.forEach((t, i) => {
    const arrVals = t.arr.join(", ");
    testCode += `    {\n`;
    testCode += `        std::vector<int> arr = { ${arrVals} };\n`;
    testCode += `        int target = ${t.target};\n`;
    testCode += `        try {\n`;
    testCode += `            int res = ${callee}(arr, target);\n`;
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

function buildJavaHarness(playerCode, tests, tag) {
  const { imports, topLevel, member, receiver } = splitJavaCode(playerCode);
  let testCode = "";
  tests.forEach((t, i) => {
    const arrVals = t.arr.join(", ");
    testCode += `        try {\n`;
    testCode += `            int[] arr = new int[]{ ${arrVals} };\n`;
    testCode += `            int target = ${t.target};\n`;
    testCode += `            int res = ${receiver}.search(arr, target);\n`;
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

function buildPythonHarness(playerCode, tests, tag) {
  const jsonTests = JSON.stringify(tests);
  return `# --- PLAYER CODE START ---
${playerCode}
# --- PLAYER CODE END ---

import json

def _run_harness():
    tests = json.loads('''${jsonTests}''')
    for i, test in enumerate(tests):
        try:
            arr = test["arr"]
            target = test["target"]
            if "search" in globals():
                res = search(arr, target)
            elif "Solution" in globals():
                res = Solution().search(arr, target)
            else:
                res = -1
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] {res}")
        except Exception as e:
            print(f"[ALGOVERSE_TEST_RESULT:${tag}:{i}] EXCEPTION: {e}")

if __name__ == "__main__":
    _run_harness()
`;
}

function buildJsHarness(playerCode, tests, tag) {
  const jsonTests = JSON.stringify(tests);
  return `// --- PLAYER CODE START ---
${playerCode}
// --- PLAYER CODE END ---

function _runHarness() {
  const tests = ${jsonTests};
  tests.forEach((test, i) => {
    try {
      let res;
      if (typeof search === "function") {
        res = search(test.arr, test.target);
      } else if (typeof Solution === "function") {
        const sol = new Solution();
        res = sol.search(test.arr, test.target);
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
