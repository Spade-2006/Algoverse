/**
 * Reference solutions for the Minimum Spanning Tree. The Ancient Codex shows them only after
 * the player has passed the trial. DO NOT import from the registry.
 */
export const GRAPH_SPANNING_TREE_SOLUTIONS = {
  javascript: `function leastRope(n, ropes) {
    const above = Array.from({ length: n }, (_, i) => i); // a captain is above themselves
    const findCaptain = (island) => {
        while (above[island] !== island) {
            above[island] = above[above[island]]; // everybody we ask moves one step up
            island = above[island];
        }
        return island;
    };

    let total = 0;
    let left = n - 1; // how many ropes are still needed
    for (const [a, b, length] of [...ropes].sort((x, y) => x[2] - y[2])) {
        const first = findCaptain(a);
        const second = findCaptain(b);
        if (first === second) continue; // it would only go round in a circle
        above[first] = second;
        total += length;
        left--;
    }
    return left === 0 ? total : -1;
}`,

  python: `def leastRope(n, ropes):
    above = list(range(n))  # a captain is above themselves

    def find_captain(island):
        while above[island] != island:
            above[island] = above[above[island]]  # everybody we ask moves one step up
            island = above[island]
        return island

    total = 0
    left = n - 1  # how many ropes are still needed
    for a, b, length in sorted(ropes, key=lambda rope: rope[2]):
        first, second = find_captain(a), find_captain(b)
        if first == second:
            continue  # it would only go round in a circle
        above[first] = second
        total += length
        left -= 1
    return total if left == 0 else -1`,

  cpp: `int leastRope(int n, vector<vector<int>> ropes) {
    vector<int> above(n);
    for (int i = 0; i < n; i++) above[i] = i; // a captain is above themselves
    auto findCaptain = [&](int island) {
        while (above[island] != island) {
            above[island] = above[above[island]]; // everybody we ask moves one step up
            island = above[island];
        }
        return island;
    };

    sort(ropes.begin(), ropes.end(), [](const vector<int>& x, const vector<int>& y) { return x[2] < y[2]; });
    int total = 0;
    int left = n - 1; // how many ropes are still needed
    for (const auto& rope : ropes) {
        int first = findCaptain(rope[0]);
        int second = findCaptain(rope[1]);
        if (first == second) continue; // it would only go round in a circle
        above[first] = second;
        total += rope[2];
        left--;
    }
    return left == 0 ? total : -1;
}`,

  java: `static int[] above;

static int findCaptain(int island) {
    while (above[island] != island) {
        above[island] = above[above[island]]; // everybody we ask moves one step up
        island = above[island];
    }
    return island;
}

static int leastRope(int n, int[][] ropes) {
    above = new int[n];
    for (int i = 0; i < n; i++) above[i] = i; // a captain is above themselves

    Arrays.sort(ropes, (x, y) -> Integer.compare(x[2], y[2]));
    int total = 0;
    int left = n - 1; // how many ropes are still needed
    for (int[] rope : ropes) {
        int first = findCaptain(rope[0]);
        int second = findCaptain(rope[1]);
        if (first == second) continue; // it would only go round in a circle
        above[first] = second;
        total += rope[2];
        left--;
    }
    return left == 0 ? total : -1;
}`,
};
