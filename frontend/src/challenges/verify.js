/**
 * Answer checking shared by the backend and the browser's offline fallback.
 * Answers are checked against the problem statement rather than one stored
 * value, because some inputs have several correct answers.
 */

const isInt = (v) => typeof v === "number" && Number.isInteger(v);

/**
 * Speed tests give only a length: a million values would not fit in a request,
 * or in a Java array literal. The backend harnesses build the same array inside
 * the submitted program, so this formula must match theirs.
 */
export function generateValues(length, shift = 0) {
  return Array.from({ length }, (_, i) => ((i % 1009) * (i % 1013)) % 97 - shift);
}

/** Strikes for a speed test. The backend harnesses use the same formula. */
export function generateStrikes(length, count) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i * 5003) % length;
    const b = (i * 3001) % length;
    return [Math.min(a, b), Math.max(a, b)];
  });
}

/** Questions to a given depth and then every answer, for a speed test. */
export function nestWords(depth) {
  const nested = (marks) => Array.from({ length: depth }, (_, i) => marks[i % 3]);
  return nested("([{").join("") + nested(")]}").reverse().join("");
}

/** A long line, and then calls for the first half of it, for a speed test. */
export function generateCalls(length) {
  return Array.from({ length }, (_, i) => (i < length - Math.floor(length / 3) ? (i % 9973) + 1 : 0));
}

/** Two letters, then a call, over and over, for a speed test. Sorting once is not enough. */
export function generateLetters(length) {
  return Array.from({ length }, (_, i) => (i % 3 === 2 ? 0 : (((i % 9973) * 7919) % 9973) + 1));
}

/** The largest number so far at every zero, each used once, or -1. */
function largestAtEachCall(calls) {
  // Counts per number, kept in order, so that this does not repeat the heap it checks
  const numbers = [...new Set(calls.filter((call) => call > 0))].sort((a, b) => a - b);
  const places = new Map(numbers.map((number, i) => [number, i]));
  const counts = numbers.map(() => 0);
  const answers = [];
  let top = -1; // no number above this place is waiting
  for (const call of calls) {
    if (call > 0) {
      const place = places.get(call);
      counts[place]++;
      top = Math.max(top, place);
      continue;
    }
    while (top >= 0 && counts[top] === 0) top--;
    answers.push(top < 0 ? -1 : numbers[top]);
    if (top >= 0) counts[top]--;
  }
  return answers;
}

/** A row that mostly falls, so that many statues have nobody taller after them. */
export function generateHeights(length) {
  return Array.from({ length }, (_, i) => length - i + ((i * 5) % 13));
}

/** A long line of islands with short cuts, last bridge first. The backend harnesses use the same formula. */
export function generateBridges(length) {
  const bridges = [];
  for (let i = length - 2; i >= 0; i--) {
    bridges.push([i + 1, i]);
    if (i % 2 === 0 && i + 2 < length) bridges.push([i, i + 2]);
  }
  return bridges;
}

/**
 * One long ring of islands: every second bridge, then the others, then the one that closes it.
 * In this order, no walk along the list goes round the ring. The backend harnesses use the same formula.
 */
export function generateRing(length) {
  const bridges = [];
  for (const first of [0, 1]) for (let i = first; i + 1 < length; i += 2) bridges.push([i, i + 1]);
  bridges.push([length - 1, 0]);
  return bridges;
}

/** Whether every bridge can have two colours. Joins islands into groups, and keeps for each its side of the group. */
function haveTwoSides(n, bridges) {
  const above = Array.from({ length: n }, (_, i) => i);
  const side = new Array(n).fill(0); // against the island above
  const size = new Array(n).fill(1);
  const find = (island) => {
    let top = island;
    let total = 0;
    while (above[top] !== top) {
      total ^= side[top];
      top = above[top];
    }
    return [top, total];
  };
  return bridges.every(([a, b]) => {
    const [[topA, sideA], [topB, sideB]] = [find(a), find(b)];
    if (topA === topB) return sideA !== sideB;
    const [small, large] = size[topA] < size[topB] ? [topA, topB] : [topB, topA];
    above[small] = large;
    side[small] = sideA ^ sideB ^ 1;
    size[large] += size[small];
    return true;
  });
}

/** The fewest bridges from one island to another, ring by ring, or -1. */
function bridgesBetween(n, bridges, start, goal) {
  const nextTo = Array.from({ length: n }, () => new Set());
  bridges.forEach(([a, b]) => {
    nextTo[a].add(b);
    nextTo[b].add(a);
  });
  const found = new Set([start]);
  for (let count = 0, ring = [start]; ring.length > 0; count++) {
    if (ring.includes(goal)) return count;
    ring = [...new Set(ring.flatMap((island) => [...nextTo[island]]))].filter((island) => !found.has(island));
    ring.forEach((island) => found.add(island));
  }
  return -1;
}

const sameList = (received, expected) =>
  Array.isArray(received) && received.length === expected.length && received.every((value, i) => value === expected[i]);

/** Speed tests print this instead of hundreds of thousands of answers. */
const summarise = (totals) => [totals.length, totals.reduce((sum, total) => (sum * 31 + total) % 1000003, 0)];

/** Where the knots of a tree given row by row are listed: left side, knot, right side. */
export function placesInOrder(tree) {
  // Where each knot's two sides are, since a gap has nothing below it
  let next = 1;
  const sides = tree.map((value) => (value === null ? [] : [next++, next++]));
  const places = [];
  const walk = (i) => {
    if ((tree[i] ?? null) === null) return;
    walk(sides[i][0]);
    places.push(i);
    walk(sides[i][1]);
  };
  walk(0);
  return places;
}

const valuesInOrder = (tree) => placesInOrder(tree).map((place) => tree[place]);

/** The largest value in each row of a tree given row by row. */
function largestInRows(tree) {
  const largest = [];
  for (let start = 0, places = 1; start < tree.length;) {
    const row = tree.slice(start, start + places).filter((value) => value !== null);
    if (row.length === 0) break;
    largest.push(row.reduce((a, b) => Math.max(a, b)));
    start += places;
    places = row.length * 2; // a gap has nothing below it
  }
  return largest;
}

/** The way up from one value of a tree given row by row, ending at the top. */
function valuesUpFrom(tree, value) {
  const parents = [];
  let next = 1;
  tree.forEach((knot, i) => {
    if (knot !== null) parents[next++] = parents[next++] = i; // both sides
  });
  const way = [];
  for (let i = tree.indexOf(value); i !== undefined; i = parents[i]) way.push(tree[i]);
  return way;
}

const VERIFIERS = {
  "graph-two-colours": ({ length, n, bridges }, received) => received === haveTwoSides(length ?? n, bridges ?? generateRing(length)),

  "graph-breadth-first": ({ length, n, bridges, start, goal }, received) =>
    received === (length ? bridgesBetween(length, generateBridges(length), 0, length - 1) : bridgesBetween(n, bridges, start, goal)),

  "common-ancestor": ({ tree, a, b }, received) => {
    const aboveA = valuesUpFrom(tree, a);
    return received === valuesUpFrom(tree, b).find((value) => aboveA.includes(value));
  },

  "search-tree": ({ tree }, received) =>
    received === valuesInOrder(tree).every((value, i, values) => i === 0 || values[i - 1] < value),

  // The speed test has one lantern in every row
  "breadth-first": ({ tree, length }, received) =>
    sameList(received, tree ? largestInRows(tree) : summarise(generateValues(length))),

  "depth-first": ({ tree }, received) => sameList(received, valuesInOrder(tree)),

  "binary-search": ({ arr, target }, received) => {
    if (!isInt(received)) return false;
    return received === -1 ? !arr.includes(target) : arr[received] === target;
  },

  "two-pointers": ({ frequencies, target }, received) => {
    if (!Array.isArray(received)) return false;

    if (received.length === 0) {
      return !frequencies.some((a, i) => frequencies.slice(i + 1).some((b) => a + b === target));
    }

    if (received.length !== 2 || !received.every(isInt)) return false;
    const [a, b] = received;
    if (a + b !== target) return false;

    // Both values must come from different positions in the input.
    const rest = [...frequencies];
    const firstIndex = rest.indexOf(a);
    if (firstIndex === -1) return false;
    rest.splice(firstIndex, 1);
    return rest.includes(b);
  },

  "sliding-window": ({ mist, length, k }, received) => {
    const values = mist ?? generateValues(length);
    let total = 0;
    let best = Infinity;
    values.forEach((value, i) => {
      total += value - (i >= k ? values[i - k] : 0);
      if (i >= k - 1) best = Math.min(best, total);
    });
    return received === best;
  },

  "prefix-sum": ({ field, strikes, length, strikeCount }, received) => {
    const sums = [0];
    (field ?? generateValues(length)).forEach((value, i) => sums.push(sums[i] + value));
    const totals = (strikes ?? generateStrikes(length, strikeCount)).map(([from, to]) => sums[to + 1] - sums[from]);
    const expected = field ? totals : summarise(totals);
    return sameList(received, expected);
  },

  "answer-search": ({ stones, length, shots }, received) => {
    const weights = stones ?? generateValues(length);
    const countShots = (strength) => {
      let used = 1;
      let carried = 0;
      weights.forEach((weight) => {
        if (carried + weight > strength) {
          used++;
          carried = 0;
        }
        carried += weight;
      });
      return used;
    };
    // The weakest that works: it works, and one less does not
    const heaviest = weights.reduce((max, weight) => Math.max(max, weight), 0);
    return isInt(received) && received >= heaviest && countShots(received) <= shots
      && (received === heaviest || countShots(received - 1) > shots);
  },

  "linked-list": ({ values, length }, received) => {
    const turned = [...(values ?? generateValues(length))].reverse();
    return sameList(received, values ? turned : summarise(turned));
  },

  "fast-slow": ({ loopAt }, received) => received === loopAt,

  "stack": ({ words, depth }, received) => {
    const asks = { ")": "(", "]": "[", "}": "{" };
    const pile = [];
    const isSettled = [...(words ?? nestWords(depth))].every((word) => (asks[word] ? pile.pop() === asks[word] : pile.push(word)));
    return received === (isSettled && pile.length === 0);
  },

  "queue": ({ calls, length }, received) => {
    const line = [];
    const served = [];
    let front = 0;
    (calls ?? generateCalls(length)).forEach((ticket) => {
      if (ticket > 0) line.push(ticket);
      else served.push(front < line.length ? line[front++] : -1);
    });
    return sameList(received, calls ? served : summarise(served));
  },

  "heap": ({ calls, length }, received) => {
    const sent = largestAtEachCall(calls ?? generateLetters(length));
    return sameList(received, calls ? sent : summarise(sent));
  },

  "monotonic-stack": ({ heights, length }, received) => {
    const row = heights ?? generateHeights(length);
    const answers = row.map(() => -1);
    const waiting = [];
    row.forEach((height, i) => {
      while (waiting.length > 0 && row[waiting.at(-1)] < height) answers[waiting.pop()] = height;
      waiting.push(i);
    });
    return sameList(received, heights ? answers : summarise(answers));
  },

  "kadane": ({ strengths, length, shift }, received) => {
    let line = -Infinity;
    let best = -Infinity;
    (strengths ?? generateValues(length, shift)).forEach((strength) => {
      line = Math.max(line, 0) + strength;
      best = Math.max(best, line);
    });
    return received === best;
  },
};

export function isCorrectAnswer(challengeId, input, received) {
  const verify = VERIFIERS[challengeId];
  return verify ? verify(input, received) : false;
}
