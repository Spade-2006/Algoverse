/**
 * Rules for the Well (Temple of Echoes, Quest 10).
 *
 * Statues stand in a row, and a voice rises from each. It travels on along the
 * row until a taller statue stops it. The hero walks the row once, and finds out
 * for every voice who stops it.
 *
 * Voices that nobody has stopped yet wait on a pile. At each statue there are two
 * moves: let it stop the voice on top, or add its own voice and walk on. The
 * hero should add only when it can stop no more, which keeps the pile
 * shortest on top. That is why the top is all they ever need to see.
 */

const STAGES = [
  { heights: [4, 2, 3, 1, 5] },
  { heights: [6, 3, 3, 5, 2, 4, 6] },
  { count: 9, isDark: true },
  { count: 12, isDark: true },
];
export const STAGE_COUNT = STAGES.length;
export const TALLEST = 9;
const MAX_PILE = 6; // as many voices as fit on the screen

/** What happens on the way along a row when nothing is done wrong. */
function walkRow(heights) {
  const pile = [];
  const row = { mostStopped: 0, tallestPile: 0, hasEqual: false, unstopped: 0 };
  for (const height of heights) {
    let stopped = 0;
    while (pile.length > 0 && pile.at(-1) < height) {
      pile.pop();
      stopped++;
    }
    if (pile.at(-1) === height) row.hasEqual = true;
    pile.push(height);
    row.mostStopped = Math.max(row.mostStopped, stopped);
    row.tallestPile = Math.max(row.tallestPile, pile.length);
  }
  row.unstopped = pile.length;
  return row;
}

/**
 * A random row where shortcuts fail: one statue stops three voices or more, two
 * of the same height meet, and some voices are never stopped.
 */
function createHeights(count) {
  for (;;) {
    const heights = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * TALLEST));
    const { mostStopped, tallestPile, hasEqual, unstopped } = walkRow(heights);
    if (mostStopped >= 3 && tallestPile <= MAX_PILE && hasEqual && unstopped >= 2) return heights;
  }
}

export function createRow(stage = 0) {
  const { heights, count, isDark = false } = STAGES[stage];
  const row = heights ?? createHeights(count);
  return {
    stage,
    isDark,                            // only the statue in front and the top voice can be seen
    heights: row,
    index: 0,                          // the statue the hero stands at
    pile: [],                          // statues whose voices nobody has stopped, by index
    stoppedBy: row.map(() => null),
    phase: "walking",                  // "walking" | "done" | "lost"
    slip: null,
  };
}

const lose = (state, kind) => ({
  ...state,
  phase: "lost",
  slip: { kind, height: state.heights[state.index], voice: state.heights[state.pile.at(-1)] },
});

/** The statue in front stops the voice on top of the pile. */
export function stopVoice(state) {
  const { heights, index, pile, phase } = state;
  if (phase !== "walking" || pile.length === 0) return state;
  const top = pile.at(-1);
  if (heights[index] === heights[top]) return lose(state, "same");
  if (heights[index] < heights[top]) return lose(state, "shorter");
  return {
    ...state,
    pile: pile.slice(0, -1),
    stoppedBy: state.stoppedBy.map((by, i) => (i === top ? index : by)),
  };
}

/** The voice of the statue in front goes on the pile, and the hero walks on. */
export function addVoice(state) {
  const { heights, index, pile, phase } = state;
  if (phase !== "walking") return state;
  if (pile.length > 0 && heights[pile.at(-1)] < heights[index]) return lose(state, "passed");
  const next = index + 1;
  return { ...state, pile: [...pile, index], index: next, phase: next === heights.length ? "done" : "walking" };
}

export function explainMistake({ slip: { kind, height, voice } }) {
  if (kind === "same") return `Both are ${height} high. The voice goes straight over. Only a taller statue can stop it.`;
  if (kind === "shorter") return `That statue is ${height} high, and the voice comes from ${voice}. It did not even slow down.`;
  return `You walked on, but this statue is ${height} high, and the voice on top came from ${voice}. It would have been stopped right here.`;
}
