/**
 * Rules for the Soul-Bind Pillars (Plains of Origins, Quest 1).
 *
 * Seven sorted frequencies, one pointer at each end. Each pillar is broken by
 * one resonance. The first shows the current sum; for the second the player has
 * to work it out, so the rule has to be understood rather than followed.
 */

export const RUNE_COUNT = 7;
export const PILLAR_COUNT = 2;

/** Every pair of positions whose values add up to the target. */
export function findPairs(frequencies, target) {
  const pairs = [];
  for (let i = 0; i < frequencies.length; i++) {
    for (let j = i + 1; j < frequencies.length; j++) {
      if (frequencies[i] + frequencies[j] === target) pairs.push([i, j]);
    }
  }
  return pairs;
}

/** A fresh puzzle with exactly one answer that needs both pointers to move. */
export function createResonancePuzzle(pillar = 0) {
  for (;;) {
    const values = new Set();
    while (values.size < RUNE_COUNT) values.add(Math.floor(Math.random() * 181) - 90);
    const frequencies = [...values].sort((a, b) => a - b);

    const left = 1 + Math.floor(Math.random() * (RUNE_COUNT - 3));
    const right = left + 1 + Math.floor(Math.random() * (RUNE_COUNT - 2 - left));
    const moves = left + (RUNE_COUNT - 1 - right);
    const target = frequencies[left] + frequencies[right];

    if (moves >= 3 && findPairs(frequencies, target).length === 1) {
      return { pillar, frequencies, target, leftIndex: 0, rightIndex: RUNE_COUNT - 1, mistake: null };
    }
  }
}

export function currentSum({ frequencies, leftIndex, rightIndex }) {
  return frequencies[leftIndex] + frequencies[rightIndex];
}

export function canMove({ leftIndex, rightIndex }) {
  return rightIndex - leftIndex > 1;
}

/**
 * Moves one pointer inward. The first move that contradicts the current sum is
 * remembered so a failure can explain what actually went wrong.
 */
export function movePointer(puzzle, side) {
  if (!canMove(puzzle)) return puzzle;

  const sum = currentSum(puzzle);
  const correctSide = sum < puzzle.target ? "left" : sum > puzzle.target ? "right" : null;
  const mistake = puzzle.mistake
    || (side === correctSide ? null : { sum, side, matched: correctSide === null });

  return {
    ...puzzle,
    mistake,
    leftIndex: puzzle.leftIndex + (side === "left" ? 1 : 0),
    rightIndex: puzzle.rightIndex - (side === "right" ? 1 : 0),
  };
}

export function explainFailure(puzzle) {
  const { mistake, target } = puzzle;

  if (mistake?.matched) {
    return `You held the answer. The runes already sang ${target}, and you let one go.`;
  }
  if (mistake) {
    return mistake.sum < target
      ? `At ${mistake.sum} the sum was too weak for ${target}. Letting go of the greater rune could only weaken it further.`
      : `At ${mistake.sum} the sum was too strong for ${target}. Letting go of the lesser rune could only strengthen it further.`;
  }
  return currentSum(puzzle) < target
    ? "Too weak. Only a greater rune can raise the sum, and the lesser pointer has greater runes ahead of it."
    : "Too strong. Only a lesser rune can lower the sum, and the greater pointer has lesser runes ahead of it.";
}
