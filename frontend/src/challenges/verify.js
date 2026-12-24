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

/** Sorted runes that are all multiples of three, so that no two add up to any other number. */
export function generateRunes(length) {
  return Array.from({ length }, (_, i) => i * 3);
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

/** Who comes where in the long row of a speed test: the first, the last, the second, the last but one, and so on. */
const placeInRow = (length, i) => (i % 2 ? length - (i + 1) / 2 : i / 2);

/**
 * One long row of clerks who wait for each other, last ribbon first. Looking for the next one
 * from either end takes ages. The backend harnesses use the same formula.
 */
export function generateRow(length) {
  return Array.from({ length: length - 1 }, (_, i) => [placeInRow(length, length - 2 - i), placeInRow(length, length - 1 - i)]);
}

/** Whether a list has everybody once, and nobody before someone they wait for. */
function isInOrder(n, ribbons, order) {
  if (!Array.isArray(order) || order.length !== n) return false;
  const places = new Map(order.map((clerk, place) => [clerk, place]));
  return Array.from({ length: n }, (_, i) => i).every((i) => places.has(i)) && ribbons.every(([a, b]) => places.get(a) < places.get(b));
}

/** Whether some clerks wait for each other. Takes away everybody for whom nobody is waiting, until nobody can be taken. */
function hasCircle(n, ribbons) {
  const waiting = new Array(n).fill(0); // how many wait for each clerk
  const waitsFor = Array.from({ length: n }, () => []);
  for (const [a, b] of ribbons) {
    waiting[a]++;
    waitsFor[b].push(a);
  }
  const free = waiting.flatMap((count, i) => (count === 0 ? [i] : []));
  for (const clerk of free) for (const other of waitsFor[clerk]) if (--waiting[other] === 0) free.push(other);
  return free.length < n;
}

/**
 * Ropes and questions for a speed test. The first half of the islands is tied from one side and
 * the second half from the other, so tying without a rule makes one of them very long. The
 * backend harnesses use the same formula.
 */
export function generateRopes(length) {
  const half = length / 2;
  return Array.from({ length: half - 1 }, (_, i) => {
    const other = (i * 7919) % half;
    return [[1, i, i + 1], [0, 0, other], [1, half + i + 1, half + i], [0, half + other, half]];
  }).flat();
}

/** Ropes with a length, in no order, for a speed test: two long rafts, many ropes that go round in a circle, and one that joins the two. */
export function generateMeasuredRopes(length) {
  const half = length / 2;
  const ropes = [[0, half, half]];
  for (let k = 0; k + 1 < half; k++) {
    const i = (k + half / 2) % (half - 1);
    const size = 1 + Math.floor(i / 8);
    const other = 1 + ((i * 7919) % (i + 1));
    ropes.push([i, i + 1, size], [0, other, size + 1], [half + i + 1, half + i, size], [half + other, half, size + 1]);
  }
  return ropes;
}

/** Islands that can be tied together. Keeps a list of every raft, and moves the shorter one. */
function makeRafts(n) {
  const rafts = Array.from({ length: n }, (_, i) => [i]); // the raft of each island
  return {
    isOne: (a, b) => rafts[a] === rafts[b],
    join(a, b) {
      const [short, long] = rafts[a].length < rafts[b].length ? [rafts[a], rafts[b]] : [rafts[b], rafts[a]];
      for (const island of short) {
        long.push(island);
        rafts[island] = long;
      }
    },
  };
}

/** The answer to every question about rafts. */
function answerRafts(n, calls) {
  const rafts = makeRafts(n);
  const answers = [];
  for (const [isRope, a, b] of calls) {
    if (!isRope) answers.push(rafts.isOne(a, b) ? 1 : 0);
    else if (!rafts.isOne(a, b)) rafts.join(a, b);
  }
  return answers;
}

/** The least rope that joins everybody, or -1. */
function leastRopeFor(n, ropes) {
  const rafts = makeRafts(n);
  let [total, left] = [0, n - 1];
  for (const [a, b, length] of [...ropes].sort((x, y) => x[2] - y[2])) {
    if (rafts.isOne(a, b)) continue;
    rafts.join(a, b);
    total += length;
    left--;
  }
  return left === 0 ? total : -1;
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

/** Roads with a price for a speed test. One leads from town 0 to every other, and a long row of cheap ones is a little cheaper each time. */
export function generateTolls(length) {
  const roads = [];
  for (let i = length - 1; i > 0; i--) {
    const other = (i * 7919) % i;
    roads.push([0, i, 5 * i + 1], [i - 1, i, 1 + ((i * 7919) % 5)]);
    if (i % 2) roads.push([i, other, 5 * (i - other) + 2]);
  }
  return roads;
}

/** The lowest price from one town to another, or -1. Goes over all roads, back and forth, until no price falls any more. */
function lowestPrice(n, roads, start, goal) {
  const prices = new Array(n).fill(Infinity);
  prices[start] = 0;
  const back = [...roads].reverse();
  for (let hasFallen = true; hasFallen;) {
    hasFallen = false;
    for (const list of [back, roads]) {
      for (const [a, b, price] of list) {
        for (const [from, to] of [[a, b], [b, a]]) {
          if (prices[from] + price >= prices[to]) continue;
          prices[to] = prices[from] + price;
          hasFallen = true;
        }
      }
    }
  }
  return prices[goal] === Infinity ? -1 : prices[goal];
}

/** One-way roads for a speed test, from the last to the first. So each round gets the price of only one more town right. */
export function generateGifts(length) {
  const roads = [];
  for (let i = length - 1; i > 0; i--) {
    roads.push([i - 1, i, ((i * 7919) % 5) - 1]);
    if (i > 1) roads.push([i - 2, i, 7 + (i % 3)]);
  }
  return roads;
}

/** The lowest price of each town from `start` when some roads pay, or an empty list. Follows whatever fell, town by town. */
function pricesFromGate(n, roads, start = 0) {
  const roadsFrom = Array.from({ length: n }, () => []);
  roads.forEach(([from, to, price]) => roadsFrom[from].push([to, price]));
  const prices = new Array(n).fill(Infinity);
  const steps = new Array(n).fill(0); // how many roads the way to each town has
  prices[start] = 0;
  const line = new Set([start]);
  for (const town of line) {
    line.delete(town); // it goes to the end of the line if it falls again
    for (const [to, price] of roadsFrom[town]) {
      if (prices[town] + price >= prices[to]) continue;
      prices[to] = prices[town] + price;
      steps[to] = steps[town] + 1;
      if (steps[to] >= n) return []; // some town is on this way twice
      line.add(to);
    }
  }
  return prices;
}

/** The lowest price from every town to every other, each row on its own. 1000000 where there is no way. */
const tableOfPrices = (n, roads) =>
  Array.from({ length: n }, (_, start) => pricesFromGate(n, roads, start).map((price) => (price === Infinity ? 1000000 : price)));

/** A ring of towns with a short cut past each of them, last road first. The backend harnesses use the same formula. */
export function generateRounds(length) {
  const roads = [];
  for (let i = length - 1; i >= 0; i--) roads.push([i, (i + 1) % length], [(i + 2) % length, i]);
  return roads;
}

/**
 * The round with the smallest numbers first that goes down every road once, or an empty list.
 * Puts each detour into the round where it leaves it, so that nothing has to be read backwards.
 */
function smallestRound(n, roads) {
  const ways = Array.from({ length: n }, () => []);
  roads.forEach(([a, b], i) => {
    ways[a].push([b, i]);
    ways[b].push([a, i]);
  });
  ways.forEach((list) => list.sort((x, y) => x[0] - y[0]));
  const odd = ways.flatMap((list, town) => (list.length % 2 ? [town] : []));
  if (odd.length > 2) return [];

  const next = new Array(n).fill(0); // the first of its roads that may still be open
  const isWalked = new Array(roads.length).fill(false);
  const walkFrom = (town) => {
    const steps = [{ town, after: null }];
    for (let at = town; ;) {
      while (next[at] < ways[at].length && isWalked[ways[at][next[at]][1]]) next[at]++;
      if (next[at] === ways[at].length) return steps;
      const [to, road] = ways[at][next[at]];
      isWalked[road] = true;
      steps.at(-1).after = { town: to, after: null };
      steps.push(steps.at(-1).after);
      at = to;
    }
  };
  const open = walkFrom(odd[0] ?? 0);
  const [first] = open;
  while (open.length > 0) {
    const step = open.pop();
    const { after } = step;
    const detour = walkFrom(step.town);
    if (detour.length === 1) continue;
    step.after = detour[1];
    detour.at(-1).after = after;
    for (const added of detour.slice(1)) open.push(added);
  }
  const round = [];
  for (let step = first; step; step = step.after) round.push(step.town);
  return round.length === roads.length + 1 ? round : [];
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

/** The fewest geese on the way up, worked out from the landing down. */
function quietestClimb(geese) {
  let [above, twoAbove] = [0, 0]; // the fewest from one step higher, and from two
  for (let i = geese.length - 1; i >= 0; i--) [above, twoAbove] = [geese[i] + Math.min(above, twoAbove), above];
  return Math.min(above, twoAbove);
}

/** The fewest buckets for a jar, or -1. Finds everything that takes one bucket, then two, and so on. */
function bucketsFor(sizes, jar) {
  const found = new Set([0]);
  for (let count = 0, last = [0]; last.length > 0; count++) {
    if (found.has(jar)) return count;
    const next = [];
    for (const amount of last) {
      for (const size of sizes) {
        if (amount + size > jar || found.has(amount + size)) continue;
        found.add(amount + size);
        next.push(amount + size);
      }
    }
    last = next;
  }
  return -1;
}

/** The highest worth within a limit. Keeps the best worth for each weight that some pack really has. */
function worthOfBestPack(limit, weights, worths) {
  let packs = new Map([[0, 0]]);
  weights.forEach((weight, i) => {
    const next = new Map(packs);
    for (const [total, worth] of packs) {
      if (total + weight <= limit) next.set(total + weight, Math.max(next.get(total + weight) ?? 0, worth + worths[i]));
    }
    packs = next;
  });
  return Math.max(...packs.values());
}

/** The most threads between two diaries. Keeps, for each number of threads, how early the last one can end. */
function mostThreads(a, b) {
  const places = new Map();
  b.forEach((day, j) => places.set(day, [j, ...(places.get(day) ?? [])])); // the last place first
  const ends = [];
  for (const day of a) {
    for (const j of places.get(day) ?? []) {
      let [low, high] = [0, ends.length];
      while (low < high) {
        const middle = (low + high) >> 1;
        if (ends[middle] < j) low = middle + 1;
        else high = middle;
      }
      ends[low] = j;
    }
  }
  return ends.length;
}

/** The fewest changes between two words. Asks how far one, two, three... changes can get. */
function changesBetween(from, to) {
  const goal = to.length - from.length;
  // On each diagonal (letters used of `to` minus letters used of `from`): the most letters used of `from`
  let furthest = new Map([[0, 0]]);
  const slide = (used, diagonal) => {
    while (used < from.length && used + diagonal < to.length && from[used] === to[used + diagonal]) used++;
    return used;
  };
  furthest.set(0, slide(0, 0));
  for (let count = 0; ; count++) {
    if (furthest.get(goal) === from.length) return count;
    const next = new Map();
    for (let diagonal = -count - 1; diagonal <= count + 1; diagonal++) {
      const used = Math.min(from.length, to.length - diagonal, Math.max(
        (furthest.get(diagonal) ?? -Infinity) + 1, // change
        furthest.get(diagonal - 1) ?? -Infinity, // put in
        (furthest.get(diagonal + 1) ?? -Infinity) + 1, // cross out
      ));
      if (used < 0 || used + diagonal < 0) continue;
      next.set(diagonal, slide(used, diagonal));
    }
    furthest = next;
  }
}

const VERIFIERS = {
  "step-table": ({ geese, length }, received) => received === quietestClimb(geese ?? generateValues(length)),
  "fewest-coins": ({ sizes, jar }, received) => received === bucketsFor(sizes, jar),
  "knapsack": ({ limit, weights, worths }, received) => received === worthOfBestPack(limit, weights, worths),
  "common-subsequence": ({ a, b }, received) => received === mostThreads(a, b),
  "edit-distance": ({ from, to }, received) => received === changesBetween(from, to),

  "graph-two-colours": ({ length, n, bridges }, received) => received === haveTwoSides(length ?? n, bridges ?? generateRing(length)),

  "graph-union-find": ({ length, n, calls }, received) =>
    sameList(received, length ? summarise(answerRafts(length, generateRopes(length))) : answerRafts(n, calls)),

  "graph-hierholzer": ({ length, n, roads }, received) =>
    sameList(received, length ? summarise(smallestRound(length, generateRounds(length))) : smallestRound(n, roads)),

  "graph-floyd-warshall": ({ length, n, roads }, received) => {
    if (length) return sameList(received, summarise(tableOfPrices(length, generateGifts(length)).flat()));
    return Array.isArray(received) && received.length === n && tableOfPrices(n, roads).every((row, i) => sameList(received[i], row));
  },

  "graph-bellman-ford": ({ length, n, roads }, received) =>
    sameList(received, length ? summarise(pricesFromGate(length, generateGifts(length))) : pricesFromGate(n, roads)),

  "graph-dijkstra": ({ length, n, roads, start, goal }, received) =>
    received === (length ? lowestPrice(length, generateTolls(length), 0, length - 1) : lowestPrice(n, roads, start, goal)),

  "graph-spanning-tree": ({ length, n, ropes }, received) => received === leastRopeFor(length ?? n, ropes ?? generateMeasuredRopes(length)),

  "graph-order": ({ length, n, ribbons }, received) => {
    if (length) return sameList(received, summarise(Array.from({ length }, (_, i) => placeInRow(length, i))));
    return hasCircle(n, ribbons) ? sameList(received, []) : isInOrder(n, ribbons, received);
  },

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

  "two-pointers": ({ length, frequencies = generateRunes(length), target }, received) => {
    if (!Array.isArray(received)) return false;

    if (received.length === 0) {
      const seen = new Set();
      return !frequencies.some((value) => seen.has(target - value) || !seen.add(value));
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
