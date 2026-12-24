/**
 * Reference solutions for Two Colours (Depth First Search on a graph). The Ancient Codex
 * shows them only after the player has passed the trial. DO NOT import from the registry.
 */
export const GRAPH_TWO_COLOURS_SOLUTIONS = {
  javascript: `function canBeShared(n, bridges) {
    const nextTo = Array.from({ length: n }, () => []);
    for (const [a, b] of bridges) {
        nextTo[a].push(b);
        nextTo[b].push(a);
    }

    const flags = new Array(n).fill(0); // 0 is no flag, and 1 and -1 are the two colours
    for (let first = 0; first < n; first++) {
        if (flags[first] !== 0) continue;
        flags[first] = 1;
        const string = [first];
        while (string.length > 0) {
            const island = string.pop();
            for (const other of nextTo[island]) {
                if (flags[other] === flags[island]) return false;
                if (flags[other] === 0) {
                    flags[other] = -flags[island];
                    string.push(other);
                }
            }
        }
    }
    return true;
}`,

  python: `def canBeShared(n, bridges):
    next_to = [[] for _ in range(n)]
    for a, b in bridges:
        next_to[a].append(b)
        next_to[b].append(a)

    flags = [0] * n  # 0 is no flag, and 1 and -1 are the two colours
    for first in range(n):
        if flags[first] != 0:
            continue
        flags[first] = 1
        string = [first]
        while string:
            island = string.pop()
            for other in next_to[island]:
                if flags[other] == flags[island]:
                    return False
                if flags[other] == 0:
                    flags[other] = -flags[island]
                    string.append(other)
    return True`,

  cpp: `bool canBeShared(int n, const vector<vector<int>>& bridges) {
    vector<vector<int>> nextTo(n);
    for (const auto& bridge : bridges) {
        nextTo[bridge[0]].push_back(bridge[1]);
        nextTo[bridge[1]].push_back(bridge[0]);
    }

    vector<int> flags(n, 0); // 0 is no flag, and 1 and -1 are the two colours
    for (int first = 0; first < n; first++) {
        if (flags[first] != 0) continue;
        flags[first] = 1;
        vector<int> string = {first};
        while (!string.empty()) {
            int island = string.back();
            string.pop_back();
            for (int other : nextTo[island]) {
                if (flags[other] == flags[island]) return false;
                if (flags[other] == 0) {
                    flags[other] = -flags[island];
                    string.push_back(other);
                }
            }
        }
    }
    return true;
}`,

  java: `static boolean canBeShared(int n, int[][] bridges) {
    List<List<Integer>> nextTo = new ArrayList<>();
    for (int i = 0; i < n; i++) nextTo.add(new ArrayList<>());
    for (int[] bridge : bridges) {
        nextTo.get(bridge[0]).add(bridge[1]);
        nextTo.get(bridge[1]).add(bridge[0]);
    }

    int[] flags = new int[n]; // 0 is no flag, and 1 and -1 are the two colours
    for (int first = 0; first < n; first++) {
        if (flags[first] != 0) continue;
        flags[first] = 1;
        Deque<Integer> string = new ArrayDeque<>();
        string.push(first);
        while (!string.isEmpty()) {
            int island = string.pop();
            for (int other : nextTo.get(island)) {
                if (flags[other] == flags[island]) return false;
                if (flags[other] == 0) {
                    flags[other] = -flags[island];
                    string.push(other);
                }
            }
        }
    }
    return true;
}`,
};
