/**
 * Reference solutions for Breadth First Search on a graph. The Ancient Codex shows them
 * only after the player has passed the trial. DO NOT import from the registry.
 */
export const GRAPH_BREADTH_FIRST_SOLUTIONS = {
  javascript: `function fewestBridges(n, bridges, start, goal) {
    const nextTo = Array.from({ length: n }, () => []);
    for (const [a, b] of bridges) {
        nextTo[a].push(b);
        nextTo[b].push(a);
    }

    const stamps = new Array(n).fill(-1);
    stamps[start] = 0;
    const line = [start];
    for (const island of line) { // the line grows while we walk along it
        if (island === goal) break;
        for (const other of nextTo[island]) {
            if (stamps[other] === -1) {
                stamps[other] = stamps[island] + 1;
                line.push(other);
            }
        }
    }
    return stamps[goal];
}`,

  python: `from collections import deque

def fewestBridges(n, bridges, start, goal):
    next_to = [[] for _ in range(n)]
    for a, b in bridges:
        next_to[a].append(b)
        next_to[b].append(a)

    stamps = [-1] * n
    stamps[start] = 0
    line = deque([start])
    while line:
        island = line.popleft()
        if island == goal:
            break
        for other in next_to[island]:
            if stamps[other] == -1:
                stamps[other] = stamps[island] + 1
                line.append(other)
    return stamps[goal]`,

  cpp: `int fewestBridges(int n, const vector<vector<int>>& bridges, int start, int goal) {
    vector<vector<int>> nextTo(n);
    for (const auto& bridge : bridges) {
        nextTo[bridge[0]].push_back(bridge[1]);
        nextTo[bridge[1]].push_back(bridge[0]);
    }

    vector<int> stamps(n, -1);
    stamps[start] = 0;
    queue<int> line;
    line.push(start);
    while (!line.empty()) {
        int island = line.front();
        line.pop();
        if (island == goal) break;
        for (int other : nextTo[island]) {
            if (stamps[other] == -1) {
                stamps[other] = stamps[island] + 1;
                line.push(other);
            }
        }
    }
    return stamps[goal];
}`,

  java: `static int fewestBridges(int n, int[][] bridges, int start, int goal) {
    List<List<Integer>> nextTo = new ArrayList<>();
    for (int i = 0; i < n; i++) nextTo.add(new ArrayList<>());
    for (int[] bridge : bridges) {
        nextTo.get(bridge[0]).add(bridge[1]);
        nextTo.get(bridge[1]).add(bridge[0]);
    }

    int[] stamps = new int[n];
    Arrays.fill(stamps, -1);
    stamps[start] = 0;
    Queue<Integer> line = new ArrayDeque<>();
    line.add(start);
    while (!line.isEmpty()) {
        int island = line.remove();
        if (island == goal) break;
        for (int other : nextTo.get(island)) {
            if (stamps[other] == -1) {
                stamps[other] = stamps[island] + 1;
                line.add(other);
            }
        }
    }
    return stamps[goal];
}`,
};
