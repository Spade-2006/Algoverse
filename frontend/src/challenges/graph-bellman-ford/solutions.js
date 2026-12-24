/**
 * Reference solutions for the Bellman-Ford algorithm. The Ancient Codex shows them only after
 * the player has passed the trial. DO NOT import from the registry.
 */
export const GRAPH_BELLMAN_FORD_SOLUTIONS = {
  javascript: `function pricesWithGifts(n, roads) {
    const prices = new Array(n).fill(Infinity); // nobody has got there yet
    prices[0] = 0;
    for (let round = 1; round <= n; round++) {
        let hasFallen = false;
        for (const [from, to, price] of roads) {
            if (prices[from] + price < prices[to]) {
                prices[to] = prices[from] + price;
                hasFallen = true;
            }
        }
        if (!hasFallen) return prices; // the next round would be exactly the same
    }
    return []; // n rounds, and something still fell: a circle pays for ever
}`,

  python: `def pricesWithGifts(n, roads):
    prices = [float("inf")] * n  # nobody has got there yet
    prices[0] = 0
    for _ in range(n):
        has_fallen = False
        for start, end, price in roads:
            if prices[start] + price < prices[end]:
                prices[end] = prices[start] + price
                has_fallen = True
        if not has_fallen:
            return prices  # the next round would be exactly the same
    return []  # n rounds, and something still fell: a circle pays for ever`,

  cpp: `vector<int> pricesWithGifts(int n, vector<vector<int>> roads) {
    const int NOBODY = INT_MAX; // nobody has got there yet
    vector<int> prices(n, NOBODY);
    prices[0] = 0;
    for (int round = 1; round <= n; round++) {
        bool hasFallen = false;
        for (const auto& road : roads) {
            int from = road[0], to = road[1], price = road[2];
            if (prices[from] == NOBODY) continue; // one can't leave from there
            if (prices[from] + price < prices[to]) {
                prices[to] = prices[from] + price;
                hasFallen = true;
            }
        }
        if (!hasFallen) return prices; // the next round would be exactly the same
    }
    return {}; // n rounds, and something still fell: a circle pays for ever
}`,

  java: `static int[] pricesWithGifts(int n, int[][] roads) {
    final int NOBODY = Integer.MAX_VALUE; // nobody has got there yet
    int[] prices = new int[n];
    Arrays.fill(prices, NOBODY);
    prices[0] = 0;
    for (int round = 1; round <= n; round++) {
        boolean hasFallen = false;
        for (int[] road : roads) {
            int from = road[0], to = road[1], price = road[2];
            if (prices[from] == NOBODY) continue; // one can't leave from there
            if (prices[from] + price < prices[to]) {
                prices[to] = prices[from] + price;
                hasFallen = true;
            }
        }
        if (!hasFallen) return prices; // the next round would be exactly the same
    }
    return new int[0]; // n rounds, and something still fell: a circle pays for ever
}`,
};
