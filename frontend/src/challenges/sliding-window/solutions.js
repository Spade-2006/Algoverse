/**
 * Reference solutions for Sliding Window. The Ancient Codex shows them only
 * after the player has passed the trial. DO NOT import from the registry.
 */
export const SLIDING_WINDOW_SOLUTIONS = {
  javascript: `function findCalmestStretch(mist, k) {
    let total = 0;
    for (let i = 0; i < k; i++) {
        total += mist[i];
    }

    let best = total;
    for (let i = k; i < mist.length; i++) {
        total += mist[i] - mist[i - k];
        best = Math.min(best, total);
    }

    return best;
}`,

  python: `def findCalmestStretch(mist, k):
    total = sum(mist[:k])
    best = total

    for i in range(k, len(mist)):
        total += mist[i] - mist[i - k]
        best = min(best, total)

    return best`,

  cpp: `int findCalmestStretch(const vector<int>& mist, int k) {
    int total = 0;
    for (int i = 0; i < k; i++) {
        total += mist[i];
    }

    int best = total;
    for (int i = k; i < (int)mist.size(); i++) {
        total += mist[i] - mist[i - k];
        if (total < best) best = total;
    }

    return best;
}`,

  java: `static int findCalmestStretch(int[] mist, int k) {
    int total = 0;
    for (int i = 0; i < k; i++) {
        total += mist[i];
    }

    int best = total;
    for (int i = k; i < mist.length; i++) {
        total += mist[i] - mist[i - k];
        best = Math.min(best, total);
    }

    return best;
}`,
};
