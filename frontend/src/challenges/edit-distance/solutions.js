/**
 * Reference solutions for the edit distance. The Ancient Codex shows them only after the
 * player has passed the trial. DO NOT import from the registry.
 */
export const EDIT_DISTANCE_SOLUTIONS = {
  javascript: `function fewestChanges(from, to) {
    // fewest[i][j]: from the first i letters of one word to the first j of the other
    const fewest = Array.from({ length: from.length + 1 }, (_, i) => {
        const row = new Array(to.length + 1).fill(0);
        row[0] = i; // cross out everything
        return row;
    });
    for (let j = 0; j <= to.length; j++) fewest[0][j] = j; // put in everything

    for (let i = 1; i <= from.length; i++) {
        for (let j = 1; j <= to.length; j++) {
            if (from[i - 1] === to[j - 1]) {
                fewest[i][j] = fewest[i - 1][j - 1]; // the same letter costs nothing
            } else {
                fewest[i][j] = 1 + Math.min(
                    fewest[i - 1][j], // cross out
                    fewest[i][j - 1], // put in
                    fewest[i - 1][j - 1], // change
                );
            }
        }
    }
    return fewest[from.length][to.length];
}`,

  python: `def fewestChanges(from_word, to_word):
    above = list(range(len(to_word) + 1))  # put in everything
    for i, letter in enumerate(from_word):
        row = [i + 1]  # cross out everything
        for j, wanted in enumerate(to_word):
            if letter == wanted:
                row.append(above[j])  # the same letter costs nothing
            else:
                # cross out, put in, or change
                row.append(1 + min(above[j + 1], row[j], above[j]))
        above = row
    return above[-1]`,

  cpp: `int fewestChanges(string from, string to) {
    // fewest[i][j]: from the first i letters of one word to the first j of the other
    vector<vector<int>> fewest(from.size() + 1, vector<int>(to.size() + 1, 0));
    for (size_t i = 0; i <= from.size(); i++) fewest[i][0] = i; // cross out everything
    for (size_t j = 0; j <= to.size(); j++) fewest[0][j] = j;   // put in everything

    for (size_t i = 1; i <= from.size(); i++) {
        for (size_t j = 1; j <= to.size(); j++) {
            if (from[i - 1] == to[j - 1]) {
                fewest[i][j] = fewest[i - 1][j - 1]; // the same letter costs nothing
            } else {
                // cross out, put in, or change
                fewest[i][j] = 1 + min(fewest[i - 1][j], min(fewest[i][j - 1], fewest[i - 1][j - 1]));
            }
        }
    }
    return fewest[from.size()][to.size()];
}`,

  java: `static int fewestChanges(String from, String to) {
    // fewest[i][j]: from the first i letters of one word to the first j of the other
    int[][] fewest = new int[from.length() + 1][to.length() + 1];
    for (int i = 0; i <= from.length(); i++) fewest[i][0] = i; // cross out everything
    for (int j = 0; j <= to.length(); j++) fewest[0][j] = j;   // put in everything

    for (int i = 1; i <= from.length(); i++) {
        for (int j = 1; j <= to.length(); j++) {
            if (from.charAt(i - 1) == to.charAt(j - 1)) {
                fewest[i][j] = fewest[i - 1][j - 1]; // the same letter costs nothing
            } else {
                // cross out, put in, or change
                fewest[i][j] = 1 + Math.min(fewest[i - 1][j], Math.min(fewest[i][j - 1], fewest[i - 1][j - 1]));
            }
        }
    }
    return fewest[from.length()][to.length()];
}`,
};
