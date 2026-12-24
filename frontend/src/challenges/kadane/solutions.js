/**
 * Reference solutions for Kadane's Algorithm. The Ancient Codex shows them only
 * after the player has passed the trial. DO NOT import from the registry.
 */
export const KADANE_SOLUTIONS = {
  javascript: `function strongestLine(strengths) {
    let line = strengths[0];
    let best = strengths[0];
    for (let i = 1; i < strengths.length; i++) {
        line = Math.max(line, 0) + strengths[i];
        best = Math.max(best, line);
    }
    return best;
}`,

  python: `def strongestLine(strengths):
    line = best = strengths[0]
    for strength in strengths[1:]:
        line = max(line, 0) + strength
        best = max(best, line)
    return best`,

  cpp: `int strongestLine(const vector<int>& strengths) {
    int line = strengths[0], best = strengths[0];
    for (size_t i = 1; i < strengths.size(); i++) {
        line = max(line, 0) + strengths[i];
        best = max(best, line);
    }
    return best;
}`,

  java: `static int strongestLine(int[] strengths) {
    int line = strengths[0], best = strengths[0];
    for (int i = 1; i < strengths.length; i++) {
        line = Math.max(line, 0) + strengths[i];
        best = Math.max(best, line);
    }
    return best;
}`,
};
