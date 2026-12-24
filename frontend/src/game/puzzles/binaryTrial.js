/**
 * Rules for the Dungeon's fifteen-stone trial.
 *
 * Reading a stone reveals its mark and spends one of four looks. Four looks is
 * exactly what halving fifteen stones needs, and nothing less careful is enough:
 * the trigger isn't fixed in advance but always stays in the larger group of
 * stones that could still hold it, consistent with every mark shown so far. A
 * lucky guess can't win, and halving can't lose.
 */

export const STONE_COUNT = 15;
export const MAX_LOOKS = 4;

const MAX_MARK = 100;

const randomInt = (random, min, max) => Math.floor(random() * (max - min + 1)) + min;

export function createBinaryTrial() {
  return {
    // Mid-range, so the size of the mark gives no clue about where to begin
    target: randomInt(Math.random, 35, 65),
    looksRemaining: MAX_LOOKS,
    marks: Array(STONE_COUNT).fill(null), // null = unread
    low: 0,                               // stones low..high may hold the trigger
    high: STONE_COUNT - 1,
    status: "active",                     // "active" | "won" | "lost"
  };
}

/** Picks an unread stone's mark so the whole row can still be strictly sorted. */
function pickMark(trial, index, low, high, random) {
  const { marks, target } = trial;
  let min = index + 1;
  let max = MAX_MARK - (STONE_COUNT - 1 - index);

  marks.forEach((mark, i) => {
    if (mark === null) return;
    if (i < index) min = Math.max(min, mark + (index - i));
    if (i > index) max = Math.min(max, mark - (i - index));
  });

  // Leave room for the trigger anywhere in its remaining range
  if (index < low) max = Math.min(max, target - (high - index));
  if (index > high) min = Math.max(min, target + (index - low));

  return randomInt(random, min, max);
}

/**
 * Reads one stone. Returns the next trial state and never changes the input.
 * Reading a stone twice, or after the trial has ended, does nothing.
 */
export function readStone(trial, index, random = Math.random) {
  if (trial.status !== "active" || trial.marks[index] !== null) return trial;

  let { low, high } = trial;
  const marks = [...trial.marks];
  const looksRemaining = trial.looksRemaining - 1;

  if (index === low && index === high) {
    marks[index] = trial.target;
    return { ...trial, marks, looksRemaining, status: "won" };
  }

  if (index >= low && index <= high) {
    const leftCount = index - low;
    const rightCount = high - index;
    const goRight = rightCount > leftCount || (rightCount === leftCount && random() < 0.5);
    if (goRight) low = index + 1;
    else high = index - 1;
  }

  marks[index] = pickMark(trial, index, low, high, random);
  return { ...trial, marks, low, high, looksRemaining, status: looksRemaining === 0 ? "lost" : "active" };
}

/** Hints get more direct with each failed attempt. */
export function getFailureHint(failedAttempts) {
  const hints = [
    "Fifteen stones, and not one placed at random. Look at the marks you read. They only ever grow.",
    "A mark does not speak for one stone alone. If it is too small, every stone before it is too small as well.",
    "Begin where the row divides evenly. Then divide what remains. Then again.",
  ];
  return hints[Math.min(failedAttempts, hints.length) - 1];
}
