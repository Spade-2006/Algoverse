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

/** A row that mostly falls, so that many statues have nobody taller after them. */
export function generateHeights(length) {
  return Array.from({ length }, (_, i) => length - i + ((i * 5) % 13));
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
