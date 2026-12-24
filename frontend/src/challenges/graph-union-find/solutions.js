/**
 * Reference solutions for Union-Find. The Ancient Codex shows them only after the player
 * has passed the trial. DO NOT import from the registry.
 */
export const GRAPH_UNION_FIND_SOLUTIONS = {
  javascript: `function sameRaft(n, calls) {
    const above = Array.from({ length: n }, (_, i) => i); // a captain is above themselves
    const sizes = new Array(n).fill(1);

    const findCaptain = (island) => {
        let captain = island;
        while (above[captain] !== captain) captain = above[captain];
        while (above[island] !== captain) { // tie everybody we asked straight to the captain
            const next = above[island];
            above[island] = captain;
            island = next;
        }
        return captain;
    };

    const answers = [];
    for (const [isRope, a, b] of calls) {
        let small = findCaptain(a);
        let large = findCaptain(b);
        if (!isRope) {
            answers.push(small === large ? 1 : 0);
        } else if (small !== large) {
            if (sizes[small] > sizes[large]) [small, large] = [large, small];
            above[small] = large;
            sizes[large] += sizes[small];
        }
    }
    return answers;
}`,

  python: `def sameRaft(n, calls):
    above = list(range(n))  # a captain is above themselves
    sizes = [1] * n

    def find_captain(island):
        captain = island
        while above[captain] != captain:
            captain = above[captain]
        while above[island] != captain:  # tie everybody we asked straight to the captain
            above[island], island = captain, above[island]
        return captain

    answers = []
    for is_rope, a, b in calls:
        small, large = find_captain(a), find_captain(b)
        if not is_rope:
            answers.append(1 if small == large else 0)
        elif small != large:
            if sizes[small] > sizes[large]:
                small, large = large, small
            above[small] = large
            sizes[large] += sizes[small]
    return answers`,

  cpp: `vector<int> sameRaft(int n, const vector<vector<int>>& calls) {
    vector<int> above(n), sizes(n, 1);
    for (int i = 0; i < n; i++) above[i] = i; // a captain is above themselves

    auto findCaptain = [&](int island) {
        int captain = island;
        while (above[captain] != captain) captain = above[captain];
        while (above[island] != captain) { // tie everybody we asked straight to the captain
            int next = above[island];
            above[island] = captain;
            island = next;
        }
        return captain;
    };

    vector<int> answers;
    for (const auto& call : calls) {
        int small = findCaptain(call[1]);
        int large = findCaptain(call[2]);
        if (call[0] == 0) {
            answers.push_back(small == large ? 1 : 0);
        } else if (small != large) {
            if (sizes[small] > sizes[large]) swap(small, large);
            above[small] = large;
            sizes[large] += sizes[small];
        }
    }
    return answers;
}`,

  java: `static int[] above;

static int findCaptain(int island) {
    int captain = island;
    while (above[captain] != captain) captain = above[captain];
    while (above[island] != captain) { // tie everybody we asked straight to the captain
        int next = above[island];
        above[island] = captain;
        island = next;
    }
    return captain;
}

static int[] sameRaft(int n, int[][] calls) {
    above = new int[n];
    int[] sizes = new int[n];
    for (int i = 0; i < n; i++) {
        above[i] = i; // a captain is above themselves
        sizes[i] = 1;
    }

    int[] answers = new int[calls.length];
    int count = 0;
    for (int[] call : calls) {
        int small = findCaptain(call[1]);
        int large = findCaptain(call[2]);
        if (call[0] == 0) {
            answers[count++] = small == large ? 1 : 0;
        } else if (small != large) {
            if (sizes[small] > sizes[large]) {
                int swap = small;
                small = large;
                large = swap;
            }
            above[small] = large;
            sizes[large] += sizes[small];
        }
    }
    return Arrays.copyOf(answers, count);
}`,
};
