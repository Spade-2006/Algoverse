/**
 * Reference solutions for the 0/1 knapsack. The Ancient Codex shows them only after the
 * player has passed the trial. DO NOT import from the registry.
 */
export const KNAPSACK_SOLUTIONS = {
  javascript: `function bestPack(limit, weights, worths) {
    const best = new Array(limit + 1).fill(0); // the best pack for every limit, so far
    for (let i = 0; i < weights.length; i++) {
        // From the largest limit down, so that nothing is packed twice
        for (let room = limit; room >= weights[i]; room--) {
            best[room] = Math.max(best[room], best[room - weights[i]] + worths[i]);
        }
    }
    return best[limit];
}`,

  python: `def bestPack(limit, weights, worths):
    best = [0] * (limit + 1)  # the best pack for every limit, so far
    for weight, worth in zip(weights, worths):
        # From the largest limit down, so that nothing is packed twice
        for room in range(limit, weight - 1, -1):
            taken = best[room - weight] + worth
            if taken > best[room]:
                best[room] = taken
    return best[limit]`,

  cpp: `int bestPack(int limit, vector<int> weights, vector<int> worths) {
    vector<int> best(limit + 1, 0); // the best pack for every limit, so far
    for (size_t i = 0; i < weights.size(); i++) {
        // From the largest limit down, so that nothing is packed twice
        for (int room = limit; room >= weights[i]; room--) {
            best[room] = max(best[room], best[room - weights[i]] + worths[i]);
        }
    }
    return best[limit];
}`,

  java: `static int bestPack(int limit, int[] weights, int[] worths) {
    int[] best = new int[limit + 1]; // the best pack for every limit, so far
    for (int i = 0; i < weights.length; i++) {
        // From the largest limit down, so that nothing is packed twice
        for (int room = limit; room >= weights[i]; room--) {
            best[room] = Math.max(best[room], best[room - weights[i]] + worths[i]);
        }
    }
    return best[limit];
}`,
};
