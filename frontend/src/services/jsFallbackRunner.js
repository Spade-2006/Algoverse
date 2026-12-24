import { LIST_NODE_JS } from "../challenges/linked-list/listNode";
import { TREE_NODE_JS } from "../challenges/depth-first/treeNode";
import { generateBridges, generateCalls, generateRing, generateHeights, generateLetters, generateStrikes, generateValues, isCorrectAnswer, nestWords, placesInOrder } from "../challenges/verify";

/**
 * Runs JavaScript submissions in the browser when the execution service is
 * unavailable. Code runs in a Web Worker so an infinite loop can be stopped
 * instead of freezing the game, and random extra inputs stop hardcoded answers
 * from passing.
 */

const TIME_LIMIT_MS = 3000;
const RANDOM_TEST_COUNT = 8;

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/** Islands with up to `extra` more bridges than islands. */
function randomIslands(extra) {
  const n = randomInt(2, 12);
  const island = () => randomInt(0, n - 1);
  return { n, bridges: Array.from({ length: randomInt(0, n + extra) }, () => [island(), island()]).filter(([a, b]) => a !== b) };
}

/** Row by row: a gap has nothing below it, so only real knots add two more places. */
function randomTree() {
  const tree = [randomInt(-50, 50)];
  for (let i = 0; i < tree.length && tree.length < 24; i++) {
    if (tree[i] === null) continue;
    for (let side = 0; side < 2; side++) tree.push(Math.random() < 0.35 ? null : randomInt(-50, 50));
  }
  return tree;
}

function randomSortedArray(length) {
  const values = new Set();
  while (values.size < length) values.add(randomInt(-200, 200));
  return [...values].sort((a, b) => a - b);
}

const INPUT_GENERATORS = {
  "binary-search": (i) => {
    const arr = randomSortedArray(randomInt(2, 20));
    // Alternate between present targets and (almost always) absent ones.
    const target = i % 2 === 0 ? arr[randomInt(0, arr.length - 1)] : randomInt(-200, 200);
    return { arr, target };
  },
  "two-pointers": (i) => {
    const frequencies = randomSortedArray(randomInt(4, 15));
    const left = randomInt(0, frequencies.length - 2);
    const right = randomInt(left + 1, frequencies.length - 1);
    const target = i % 4 === 3 ? 1000 : frequencies[left] + frequencies[right];
    return { frequencies, target };
  },
  "sliding-window": (i) => {
    // One long input that re-adding every stretch can't finish in time
    if (i === 0) return { mist: generateValues(300_000), k: 150_000 };
    const mist = Array.from({ length: randomInt(3, 20) }, () => randomInt(-50, 50));
    return { mist, k: randomInt(1, mist.length) };
  },
  "prefix-sum": (i) => {
    // One long field that walking again for every strike can't finish in time
    if (i === 0) return { field: generateValues(300_000), strikes: generateStrikes(300_000, 100_000) };
    const field = Array.from({ length: randomInt(1, 20) }, () => randomInt(-50, 50));
    const strikes = Array.from({ length: randomInt(1, 6) }, () => {
      const from = randomInt(0, field.length - 1);
      return [from, randomInt(from, field.length - 1)];
    });
    return { field, strikes };
  },
  "answer-search": (i) => {
    // One long wall that trying every strength can't finish in time
    if (i === 0) return { stones: generateValues(300_000), shots: 2 };
    const stones = Array.from({ length: randomInt(1, 15) }, () => randomInt(1, 40));
    return { stones, shots: randomInt(1, stones.length) };
  },
  "linked-list": (i) => {
    // One long chain that walking to the end again each time can't finish in time
    if (i === 0) return { values: generateValues(300_000) };
    return { values: Array.from({ length: randomInt(0, 20) }, () => randomInt(-50, 50)) };
  },
  "fast-slow": (i) => {
    // One long path that looking back through every room can't finish in time
    if (i === 0) return { values: generateValues(300_000), loopAt: 150_000 };
    const values = Array.from({ length: randomInt(0, 20) }, () => randomInt(-9, 9));
    return { values, loopAt: i % 3 === 0 ? -1 : randomInt(0, values.length) - 1 };
  },
  "stack": (i) => {
    // One deep argument that crossing out pairs can't finish in time
    if (i === 0) return { words: nestWords(300_000) };
    // Settled ones, half of them with a single word changed
    const words = [...nestWords(randomInt(1, 5)) + nestWords(randomInt(0, 4))];
    if (i % 2 === 0) words[randomInt(0, words.length - 1)] = "()[]{}"[randomInt(0, 5)];
    return { words: words.join("") };
  },
  "queue": (i) => {
    // One long line that moving everyone up a place can't finish in time
    if (i === 0) return { calls: generateCalls(600_000) };
    return { calls: Array.from({ length: randomInt(1, 20) }, () => (Math.random() < 0.45 ? 0 : randomInt(1, 50))) };
  },
  "heap": (i) => {
    // One long list that looking through every letter can't finish in time
    if (i === 0) return { calls: generateLetters(450_000) };
    return { calls: Array.from({ length: randomInt(1, 30) }, () => (Math.random() < 0.4 ? 0 : randomInt(1, 50))) };
  },
  "graph-breadth-first": (i) => {
    // One long line of islands that looking through every bridge can't finish in time
    if (i === 0) return { n: 200_000, bridges: generateBridges(200_000), start: 0, goal: 199_999 };
    const { n, bridges } = randomIslands(4);
    return { n, bridges, start: randomInt(0, n - 1), goal: randomInt(0, n - 1) };
  },
  "graph-two-colours": (i) => (i === 0 ? { n: 200_001, bridges: generateRing(200_001) } : randomIslands(-1)),
  "monotonic-stack": (i) => {
    // One long row that looking along it for each statue can't finish in time
    if (i === 0) return { heights: generateHeights(600_000) };
    return { heights: Array.from({ length: randomInt(1, 20) }, () => randomInt(0, 12)) };
  },
  "depth-first": () => ({ tree: randomTree() }),
  "common-ancestor": () => {
    const tree = randomTree();
    const places = placesInOrder(tree);
    if (places.length === 1) { // two travellers need two places
      places.push(1);
    }
    // Different values in no order
    const values = Array.from({ length: 101 }, (_, i) => i - 50).sort(() => Math.random() - 0.5);
    places.forEach((place, i) => { tree[place] = values[i]; });
    const first = randomInt(0, places.length - 1);
    const second = (first + randomInt(1, places.length - 1)) % places.length;
    return { tree, a: values[first], b: values[second] };
  },
  // Every other tree has one value moved, which usually puts it out of order
  "search-tree": (i) => {
    const tree = randomTree();
    let value = randomInt(-50, 0);
    const places = placesInOrder(tree);
    places.forEach((place) => {
      tree[place] = value;
      value += randomInt(1, 9);
    });
    if (i % 2) tree[places[randomInt(0, places.length - 1)]] += randomInt(5, 40) * (Math.random() < 0.5 ? -1 : 1);
    return { tree };
  },
  // One long line first, which starting from the top for every row can't finish in time
  "breadth-first": (i) => ({ tree: i === 0 ? generateValues(100_000).flatMap((value) => [value, null]) : randomTree() }),
  "kadane": (i) => {
    // One long rank that trying every line can't finish in time
    if (i === 0) return { strengths: generateValues(300_000, 48) };
    // Then one where everyone is tired: the answer is below zero
    const strongest = i === 1 ? -1 : 50;
    return { strengths: Array.from({ length: randomInt(1, 20) }, () => randomInt(-50, strongest)) };
  },
};

/** For inputs that are not plain values: code to put first, and how to call. */
const ADAPTERS = {
  "linked-list": {
    prelude: LIST_NODE_JS,
    call: "_toValues(call(_toChain(input.values)), input.values.length)",
  },
  "fast-slow": { prelude: LIST_NODE_JS, call: "_findCircle(call, input.values, input.loopAt)" },
  "depth-first": { prelude: TREE_NODE_JS, call: "call(_toTree(input.tree))" },
  "common-ancestor": { prelude: TREE_NODE_JS, call: "call(_toTree(input.tree), input.a, input.b)" },
  "search-tree": { prelude: TREE_NODE_JS, call: "call(_toTree(input.tree))" },
  "breadth-first": { prelude: TREE_NODE_JS, call: "call(_toTree(input.tree))" },
};
const PLAIN = { prelude: "", call: "call(...Object.values(input))" };

function runInWorker({ id, functionName }, sourceCode, inputs) {
  const adapter = ADAPTERS[id] ?? PLAIN;
  const program = `
${adapter.prelude}
${sourceCode}
;(() => {
  const inputs = ${JSON.stringify(inputs)};
  const call = typeof ${functionName} === "function"
    ? ${functionName}
    : (...args) => new Solution().${functionName}(...args);
  const results = inputs.map((input) => {
    try {
      return { value: JSON.stringify(${adapter.call}) };
    } catch (err) {
      return { error: String(err && err.message || err) };
    }
  });
  self.postMessage(results);
})();
`;

  const url = URL.createObjectURL(new Blob([program], { type: "text/javascript" }));
  const worker = new Worker(url);

  return new Promise((resolve) => {
    const finish = (outcome) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(outcome);
    };
    const timer = setTimeout(() => finish({ timedOut: true }), TIME_LIMIT_MS);
    worker.onmessage = (e) => finish({ results: e.data });
    worker.onerror = (e) => {
      e.preventDefault();
      finish({ error: e.message || "Your code could not be run." });
    };
  });
}

export async function runJsFallback(challenge, sourceCode) {
  const generate = INPUT_GENERATORS[challenge.id];
  const randomInputs = Array.from({ length: RANDOM_TEST_COUNT }, (_, i) => generate(i));
  const inputs = [...challenge.visibleTests.map((t) => t.input), ...randomInputs];

  const outcome = await runInWorker(challenge, sourceCode, inputs);

  if (outcome.timedOut) {
    return {
      isConfigured: true,
      status: "TIME_LIMIT_EXCEEDED",
      errorTitle: "TIME LIMIT EXCEEDED",
      errorMessage: "Execution exceeded time limits.",
    };
  }
  if (outcome.error || !Array.isArray(outcome.results)) {
    return {
      isConfigured: true,
      status: "RUNTIME_ERROR",
      errorTitle: "EXECUTION ERROR",
      errorMessage: outcome.error || "Your code did not finish normally.",
    };
  }

  const graded = inputs.map((input, i) => {
    const { value, error } = outcome.results[i] || {};
    const received = value === undefined ? undefined : JSON.parse(value);
    return {
      received: error ?? received ?? "undefined",
      passed: error === undefined && isCorrectAnswer(challenge.id, input, received),
    };
  });

  const visibleCount = challenge.visibleTests.length;
  const allPassed = graded.every((r) => r.passed);
  return {
    isConfigured: true,
    status: allPassed ? "ALL_PASSED" : "TESTS_FAILED",
    allPassed,
    visibleResults: challenge.visibleTests.map((t, i) => ({ ...t, ...graded[i] })),
    hiddenResults: graded.slice(visibleCount).map((r, i) => ({ id: `random-${i + 1}`, passed: r.passed })),
  };
}
