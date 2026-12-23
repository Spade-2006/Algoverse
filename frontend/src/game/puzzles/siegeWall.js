/**
 * Rules for the Titan-Breaker Siege (Plains of Origins, Quest 4).
 *
 * A wall is a row of stones. The catapult takes them from the left: each shot
 * takes as many whole stones as its strength can carry. The player must name the
 * weakest strength that clears the wall in the shots allowed, with only enough
 * tests to halve the range each time.
 *
 * The first wall shows its weights, and the player counts the shots of every
 * test: that is the check. The second hides them, which leaves only the search.
 */

export const WALL_COUNT = 2;
export const COUNT_CHANCES = 2; // wrong counts it takes to lose the first wall

const WALLS = [
  { stoneCount: 6, shots: 3, top: 16, tests: 4, weakest: 5, heaviest: 9 },
  { stoneCount: 8, shots: 4, top: 64, tests: 6, weakest: 6, heaviest: 40 },
];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

/** The shot that takes each stone, from 1, or null if one is too heavy to move. */
export function assignShots(stones, strength) {
  if (Math.max(...stones) > strength) return null;
  let shot = 1;
  let carried = 0;
  return stones.map((weight) => {
    if (carried + weight > strength) {
      shot++;
      carried = 0;
    }
    carried += weight;
    return shot;
  });
}

export const countShots = (stones, strength) => assignShots(stones, strength)?.at(-1) ?? Infinity;

export const isEnough = ({ stones, shots }, strength) => countShots(stones, strength) <= shots;

export function weakestStrength(wall) {
  let strength = 1;
  while (!isEnough(wall, strength)) strength++;
  return strength;
}

export function createWall(wall = 0) {
  const { stoneCount, shots, top, tests, weakest, heaviest } = WALLS[wall];

  // Choosing the answer first makes every strength equally likely
  const answer = randomInt(weakest, top - 1);
  let stones;
  do {
    const limit = randomInt(2, Math.min(answer - 1, heaviest));
    stones = Array.from({ length: stoneCount }, () => randomInt(1, limit));
  } while (weakestStrength({ stones, shots }) !== answer);

  return {
    wall,
    stones,
    shots,
    top,
    testsLeft: tests,
    tested: [],        // { strength, isEnough }, in the order they were tried
    counting: null,    // the strength whose shots are being counted
    chances: COUNT_CHANCES,
    phase: "aim",      // "aim" | "count" | "opened" | "lost"
    mistake: null,
  };
}

/** What the tests have shown: `weak` is too weak, `enough` is enough. */
export function knownRange({ tested, top }) {
  return {
    weak: Math.max(0, ...tested.filter((t) => !t.isEnough).map((t) => t.strength)),
    enough: Math.min(top, ...tested.filter((t) => t.isEnough).map((t) => t.strength)),
  };
}

const record = (state, strength) => ({
  ...state,
  tested: [...state.tested, { strength, isEnough: isEnough(state, strength) }],
  counting: null,
  phase: "aim",
  mistake: null,
});

export function testStrength(state, strength) {
  const { phase, testsLeft, top, tested, wall, stones } = state;
  const isKnown = tested.some((t) => t.strength === strength);
  if (phase !== "aim" || testsLeft === 0 || strength < 1 || strength >= top || isKnown) return state;

  const next = { ...state, testsLeft: testsLeft - 1 };
  // Nothing to count if the shot can't move one of the stones
  const needsCounting = wall === 0 && assignShots(stones, strength) !== null;
  return needsCounting ? { ...next, counting: strength, phase: "count" } : record(next, strength);
}

export function submitCount(state, count) {
  const { phase, stones, counting, chances } = state;
  if (phase !== "count") return state;
  if (count === countShots(stones, counting)) return record(state, counting);

  const total = stones.reduce((sum, weight) => sum + weight, 0);
  return {
    ...state,
    chances: chances - 1,
    mistake: count === Math.ceil(total / counting) ? "divided" : "miscount",
    phase: chances === 1 ? "lost" : "count",
  };
}

function diagnoseShot(state, strength) {
  const { weak, enough } = knownRange(state);
  const steps = state.tested.slice(1).map((t, i) => Math.abs(t.strength - state.tested[i].strength));

  if (strength <= weak) return "known-weak";
  if (strength > enough) return "known-stronger";
  if (steps.length >= 2 && steps.every((step) => step <= 2)) return "one-by-one";
  return isEnough(state, strength) ? "too-strong" : "too-weak";
}

/** The real shot. Only the weakest strength that is enough opens the wall. */
export function fire(state, strength) {
  if (state.phase !== "aim" || strength < 1 || strength > state.top) return state;
  if (strength === weakestStrength(state)) return { ...state, phase: "opened", mistake: null };
  return { ...state, phase: "lost", fired: strength, mistake: diagnoseShot(state, strength) };
}

export function explainMistake(state) {
  const { mistake, counting, fired, stones, shots } = state;
  const { weak, enough } = knownRange(state);
  const unasked = enough - weak - 1;

  switch (mistake) {
    case "divided":
      return "You shared the weight out evenly. A shot will not take half a stone. I have asked it.";
    case "miscount": {
      const first = assignShots(stones, counting).filter((shot) => shot === 1).length;
      return `Start from the left. At strength ${counting}, the first shot takes ${first} ${first === 1 ? "stone" : "stones"}. Then begin again from nothing.`;
    }
    case "known-weak":
      return `You had already seen ${weak} fail. ${fired} was not going to surprise us.`;
    case "known-stronger":
      return `You knew ${enough} was enough, and still chose ${fired}. That was not caution. That was enthusiasm.`;
    case "one-by-one":
      return "You tried them one after another, like someone tasting every soup. Ask a question that throws half of them away.";
    case "too-strong":
      return `${fired} was enough. So was something weaker. You left ${unasked} strengths unasked.`;
    default:
      return `At ${fired}, the wall needs more than ${shots} shots. You left ${unasked} strengths unasked.`;
  }
}
