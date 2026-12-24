import { LIST_NODE_JS } from "../challenges/linked-list/listNode";
import { TREE_NODE_JS } from "../challenges/depth-first/treeNode";
import { generateBridges, generateCalls, generateGifts, generateRing, generateHeights, generateLetters, generateMeasuredRopes, generateRopes, generateRounds, generateRow, generateRunes, generateStrikes, generateTolls, generateValues, isCorrectAnswer, nestWords, placesInOrder } from "../challenges/verify";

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

const randomList = (length, min, max) => Array.from({ length }, () => randomInt(min, max));
const randomWord = (length) => randomList(length, 0, 4).map((i) => "aehrs"[i]).join("");

// In each of these, the first input is so long that trying everything can't finish in time
const INPUT_GENERATORS = {
  "step-table": (i) => ({ geese: i === 0 ? generateValues(1_000_000) : randomList(randomInt(1, 14), 0, 9) }),
  "fewest-coins": (i) => (i === 0
    ? { sizes: [97, 41, 230, 7], jar: 50_000 }
    : { sizes: [...new Set(randomList(randomInt(1, 4), 2, 11))], jar: randomInt(0, 40) }),
  "knapsack": (i) => {
    if (i === 0) return { limit: 5000, weights: randomList(80, 30, 190), worths: randomList(80, 1, 99) };
    const count = randomInt(0, 8);
    return { limit: randomInt(0, 24), weights: randomList(count, 1, 12), worths: randomList(count, 0, 20) };
  },
  "common-subsequence": (i) => (i === 0
    ? { a: randomList(1200, 1, 9), b: randomList(1200, 1, 9) }
    : { a: randomList(randomInt(0, 10), 1, 4), b: randomList(randomInt(0, 10), 1, 4) }),
  "edit-distance": (i) => (i === 0
    ? { from: randomWord(1200), to: randomWord(1200) }
    : { from: randomWord(randomInt(0, 8)), to: randomWord(randomInt(0, 8)) }),
  "binary-search": (i) => {
    const arr = randomSortedArray(randomInt(2, 20));
    // Alternate between present targets and (almost always) absent ones.
    const target = i % 2 === 0 ? arr[randomInt(0, arr.length - 1)] : randomInt(-200, 200);
    return { arr, target };
  },
  "two-pointers": (i) => {
    // One long row that trying every pair can't finish in time
    if (i === 0) return { frequencies: generateRunes(300_000), target: 900_001 };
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
  "graph-order": (i) => {
    // One long row that looking through everybody again can't finish in time
    if (i === 0) return { n: 200_000, ribbons: generateRow(200_000) };
    const n = i === 1 ? randomInt(1, 3) : randomInt(5, 12);
    const places = Array.from({ length: n }, Math.random); // a hidden order
    const ribbons = Array.from({ length: randomInt(n - 1, n + 4) }, () => [randomInt(0, n - 1), randomInt(0, n - 1)])
      .filter(([a, b]) => a !== b);
    const inOrder = ribbons.map(([a, b]) => (places[a] < places[b] ? [a, b] : [b, a]));
    // Every other time all ribbons follow the hidden order, so there is no circle. Once there surely is one.
    if (i % 2) return { n, ribbons: inOrder };
    return { n, ribbons: i === 4 ? [...inOrder, ...inOrder.slice(0, 1).map(([a, b]) => [b, a])] : ribbons };
  },
  "graph-union-find": (i) => {
    // Two long rafts that tying without a rule can't finish in time
    if (i === 0) return { n: 200_000, calls: generateRopes(200_000) };
    // Few islands once. After that enough calls to climb over several ropes.
    const n = i === 1 ? randomInt(1, 3) : randomInt(6, 12);
    return { n, calls: Array.from({ length: i === 1 ? 6 : randomInt(20, 40) }, () => [randomInt(0, 1), randomInt(0, n - 1), randomInt(0, n - 1)]) };
  },
  "graph-hierholzer": (i) => {
    // Where looking through all roads at every step can't finish in time
    if (i === 0) return { n: 100_000, roads: generateRounds(100_000) };
    const n = randomInt(4, 8);
    // A walk through all towns, so that there is a round
    const walk = Array.from({ length: n }, (_, town) => town).sort(() => Math.random() - 0.5);
    for (let k = randomInt(1, 6); k > 0; k--) walk.push((walk.at(-1) + randomInt(1, n - 1)) % n);
    const roads = walk.slice(1).map((town, k) => (Math.random() < 0.5 ? [walk[k], town] : [town, walk[k]]));
    if (i % 4 === 1) roads.pop(); // may leave a town without a road
    if (i % 4 === 2) roads.push([walk[0], walk[1]], [walk[1], walk[2]], [walk[2], walk[3]]);
    const isEveryTownOn = walk.every((town) => roads.some((road) => road.includes(town)));
    return { n, roads: (isEveryTownOn ? roads : [...roads, [walk.at(-2), walk.at(-1)]]).sort(() => Math.random() - 0.5) };
  },
  "graph-floyd-warshall": (i) => {
    // Where trying every way can't finish in time
    if (i === 0) return { n: 200, roads: generateGifts(200) };
    const n = randomInt(6, 9);
    // Every town has a height, and going down pays. So no circle can pay.
    const heights = Array.from({ length: n }, () => randomInt(-9, 9));
    const road = (from, to, extra) => [from, to, heights[to] - heights[from] + extra];
    const row = Array.from({ length: n }, (_, town) => town).sort(() => Math.random() - 0.5);
    // One long way in a random order. At its first town nobody ever arrives
    const roads = row.slice(1).map((town, k) => road(row[k], town, randomInt(0, 2)));
    for (let k = 0; k < n; k++) {
      const [from, to] = [randomInt(0, n - 1), randomInt(1, n - 1)];
      if (row[to] !== from) roads.push(road(from, row[to], randomInt(1, 9)));
    }
    const [from, to, price] = roads[randomInt(0, n - 2)];
    roads.push([from, to, price + randomInt(1, 5)]); // the same road once more, and dearer
    return { n, roads };
  },
  "graph-bellman-ford": (i) => {
    // The tickets in the worst order, where trying every way can't finish in time
    if (i === 0) return { n: 1500, roads: generateGifts(1500) };
    const n = randomInt(6, 9);
    const row = [0, ...Array.from({ length: n - 1 }, (_, town) => town + 1).sort(() => Math.random() - 0.5)];
    // Every town has a height, and going down pays. So no circle can pay, except for the one added below.
    const heights = Array.from({ length: n }, () => randomInt(-9, 9));
    const road = (from, to, extra) => [from, to, heights[to] - heights[from] + extra];
    const roads = row.slice(1).map((town, k) => road(row[k], town, randomInt(0, 1))).reverse();
    const inRow = [...roads].reverse();
    for (let k = 0; k < n; k++) {
      const [from, to] = [randomInt(0, n - 1), randomInt(0, n - 1)];
      if (from !== to) roads.push(road(from, to, randomInt(2, 6)));
    }
    if (i <= 3) {
      // Back along the row: once this gives back exactly what was paid, and twice it gives a little more
      const from = randomInt(3, n - 1);
      const to = randomInt(0, from - 2);
      const paid = inRow.slice(to, from).reduce((sum, [, , price]) => sum + price, 0);
      roads.push([row[from], row[to], -paid - (i === 1 ? 0 : 1)]);
    }
    return { n, roads: i % 2 ? roads : roads.sort(() => Math.random() - 0.5) };
  },
  "graph-dijkstra": (i) => {
    // A long list that looking through every town can't finish in time
    if (i === 0) return { n: 100_000, roads: generateTolls(100_000), start: 0, goal: 99_999 };
    if (i === 1) return { n: 3, roads: [[0, 1, randomInt(0, 9)]], start: 0, goal: randomInt(0, 2) };
    // A row in a hidden order that is cheap to follow, and dearer roads that skip a part of it
    const n = randomInt(6, 10);
    const row = Array.from({ length: n }, (_, town) => town).sort(() => Math.random() - 0.5);
    const roads = row.slice(1).map((town, k) => (Math.random() < 0.5 ? [row[k], town] : [town, row[k]])).map(([a, b]) => [a, b, randomInt(0, 4)]);
    for (let k = 0; k < n; k++) {
      const from = randomInt(0, n - 3);
      const to = randomInt(from + 2, n - 1);
      roads.push([row[from], row[to], randomInt(1, 4 * (to - from))]);
    }
    if (i === 4) return { n: n + 1, roads, start: row[0], goal: n }; // nothing leads there
    return { n, roads: roads.sort(() => Math.random() - 0.5), start: row[0], goal: row[n - 1] };
  },
  "graph-spanning-tree": (i) => {
    // Two long rafts, and many ropes that go round in a circle
    if (i === 0) return { n: 200_000, ropes: generateMeasuredRopes(200_000) };
    const n = i === 1 ? randomInt(1, 3) : randomInt(5, 9);
    const rope = (a, b) => [a, b, randomInt(1, 15)];
    const ropes = Array.from({ length: randomInt(n - 1, 2 * n) }, () => rope(randomInt(0, n - 1), randomInt(0, n - 1))).filter(([a, b]) => a !== b);
    if (i === 4) return { n: n + 1, ropes }; // nothing reaches the last island
    // Every other time there surely is a way to join everybody
    const joins = i % 2 ? Array.from({ length: n - 1 }, (_, a) => rope(a + 1, randomInt(0, a))) : [];
    return { n, ropes: [...ropes, ...joins] };
  },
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
