/**
 * Reference solutions for the longest common subsequence. The Ancient Codex shows them only after the
 * player has passed the trial. DO NOT import from the registry.
 */
export const COMMON_SUBSEQUENCE_SOLUTIONS = {
  javascript: `function sharedDays(a, b) {
    // most[i][j]: for the first i days of one diary and the first j of the other
    const most = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            most[i][j] = a[i - 1] === b[j - 1]
                ? most[i - 1][j - 1] + 1
                : Math.max(most[i - 1][j], most[i][j - 1]);
        }
    }
    return most[a.length][b.length];
}`,

  python: `def sharedDays(a, b):
    above = [0] * (len(b) + 1)  # the row for one day less
    for day in a:
        row = [0]
        for j, other in enumerate(b):
            if day == other:
                row.append(above[j] + 1)
            else:
                row.append(above[j + 1] if above[j + 1] > row[j] else row[j])
        above = row
    return above[-1]`,

  cpp: `int sharedDays(vector<int> a, vector<int> b) {
    // most[i][j]: for the first i days of one diary and the first j of the other
    vector<vector<int>> most(a.size() + 1, vector<int>(b.size() + 1, 0));
    for (size_t i = 1; i <= a.size(); i++) {
        for (size_t j = 1; j <= b.size(); j++) {
            most[i][j] = a[i - 1] == b[j - 1]
                ? most[i - 1][j - 1] + 1
                : max(most[i - 1][j], most[i][j - 1]);
        }
    }
    return most[a.size()][b.size()];
}`,

  java: `static int sharedDays(int[] a, int[] b) {
    // most[i][j]: for the first i days of one diary and the first j of the other
    int[][] most = new int[a.length + 1][b.length + 1];
    for (int i = 1; i <= a.length; i++) {
        for (int j = 1; j <= b.length; j++) {
            most[i][j] = a[i - 1] == b[j - 1]
                ? most[i - 1][j - 1] + 1
                : Math.max(most[i - 1][j], most[i][j - 1]);
        }
    }
    return most[a.length][b.length];
}`,
};
