/**
 * Reference solutions for Prefix Sum. The Ancient Codex shows them only after
 * the player has passed the trial. DO NOT import from the registry.
 */
export const PREFIX_SUM_SOLUTIONS = {
  javascript: `function strikeDamage(field, strikes) {
    const totals = [0];
    for (let i = 0; i < field.length; i++) {
        totals.push(totals[i] + field[i]);
    }

    return strikes.map(([from, to]) => totals[to + 1] - totals[from]);
}`,

  python: `def strikeDamage(field, strikes):
    totals = [0]
    for damage in field:
        totals.append(totals[-1] + damage)

    return [totals[end + 1] - totals[start] for start, end in strikes]`,

  cpp: `vector<int> strikeDamage(const vector<int>& field, const vector<vector<int>>& strikes) {
    vector<int> totals(field.size() + 1, 0);
    for (size_t i = 0; i < field.size(); i++) {
        totals[i + 1] = totals[i] + field[i];
    }

    vector<int> result;
    for (const auto& strike : strikes) {
        result.push_back(totals[strike[1] + 1] - totals[strike[0]]);
    }
    return result;
}`,

  java: `static int[] strikeDamage(int[] field, int[][] strikes) {
    int[] totals = new int[field.length + 1];
    for (int i = 0; i < field.length; i++) {
        totals[i + 1] = totals[i] + field[i];
    }

    int[] result = new int[strikes.length];
    for (int i = 0; i < strikes.length; i++) {
        result[i] = totals[strikes[i][1] + 1] - totals[strikes[i][0]];
    }
    return result;
}`,
};
