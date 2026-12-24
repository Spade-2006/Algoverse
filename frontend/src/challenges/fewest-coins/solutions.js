/**
 * Reference solutions for the fewest coins. The Ancient Codex shows them only after the
 * player has passed the trial. DO NOT import from the registry.
 */
export const FEWEST_COINS_SOLUTIONS = {
  javascript: `function fewestBuckets(sizes, jar) {
    const fewest = new Array(jar + 1).fill(Infinity);
    fewest[0] = 0;
    for (let amount = 1; amount <= jar; amount++) {
        // Which bucket was the last one?
        for (const size of sizes) {
            if (size <= amount) fewest[amount] = Math.min(fewest[amount], fewest[amount - size] + 1);
        }
    }
    return fewest[jar] === Infinity ? -1 : fewest[jar];
}`,

  python: `def fewestBuckets(sizes, jar):
    NEVER = jar + 1  # more than any real answer
    fewest = [0] + [NEVER] * jar
    for amount in range(1, jar + 1):
        # Which bucket was the last one?
        for size in sizes:
            if size <= amount and fewest[amount - size] + 1 < fewest[amount]:
                fewest[amount] = fewest[amount - size] + 1
    return -1 if fewest[jar] == NEVER else fewest[jar]`,

  cpp: `int fewestBuckets(vector<int> sizes, int jar) {
    const int NEVER = jar + 1; // more than any real answer
    vector<int> fewest(jar + 1, NEVER);
    fewest[0] = 0;
    for (int amount = 1; amount <= jar; amount++) {
        // Which bucket was the last one?
        for (int size : sizes) {
            if (size <= amount) fewest[amount] = min(fewest[amount], fewest[amount - size] + 1);
        }
    }
    return fewest[jar] == NEVER ? -1 : fewest[jar];
}`,

  java: `static int fewestBuckets(int[] sizes, int jar) {
    int never = jar + 1; // more than any real answer
    int[] fewest = new int[jar + 1];
    Arrays.fill(fewest, never);
    fewest[0] = 0;
    for (int amount = 1; amount <= jar; amount++) {
        // Which bucket was the last one?
        for (int size : sizes) {
            if (size <= amount) fewest[amount] = Math.min(fewest[amount], fewest[amount - size] + 1);
        }
    }
    return fewest[jar] == never ? -1 : fewest[jar];
}`,
};
