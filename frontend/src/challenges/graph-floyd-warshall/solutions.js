/**
 * Reference solutions for the Floyd-Warshall algorithm. The Ancient Codex shows them only after
 * the player has passed the trial. DO NOT import from the registry.
 */
export const GRAPH_FLOYD_WARSHALL_SOLUTIONS = {
  javascript: `function everyPrice(n, roads) {
    const NO_WAY = 1000000;
    const table = Array.from({ length: n }, () => new Array(n).fill(NO_WAY));
    for (let town = 0; town < n; town++) table[town][town] = 0;
    for (const [from, to, price] of roads) {
        table[from][to] = Math.min(table[from][to], price);
    }
    for (let open = 0; open < n; open++) { // the open town has to be the outer loop
        for (let from = 0; from < n; from++) {
            if (table[from][open] === NO_WAY) continue;
            for (let to = 0; to < n; to++) {
                if (table[open][to] === NO_WAY) continue;
                table[from][to] = Math.min(table[from][to], table[from][open] + table[open][to]);
            }
        }
    }
    return table;
}`,

  python: `def everyPrice(n, roads):
    NO_WAY = 1000000
    table = [[NO_WAY] * n for _ in range(n)]
    for town in range(n):
        table[town][town] = 0
    for start, end, price in roads:
        table[start][end] = min(table[start][end], price)
    for stop in range(n):  # the open town has to be the outer loop
        onward = table[stop]
        for row in table:
            there = row[stop]
            if there == NO_WAY:
                continue
            for end in range(n):
                if onward[end] != NO_WAY and there + onward[end] < row[end]:
                    row[end] = there + onward[end]
    return table`,

  cpp: `vector<vector<int>> everyPrice(int n, vector<vector<int>> roads) {
    const int NO_WAY = 1000000;
    vector<vector<int>> table(n, vector<int>(n, NO_WAY));
    for (int town = 0; town < n; town++) table[town][town] = 0;
    for (const auto& road : roads) {
        table[road[0]][road[1]] = min(table[road[0]][road[1]], road[2]);
    }
    for (int open = 0; open < n; open++) { // the open town has to be the outer loop
        for (int from = 0; from < n; from++) {
            if (table[from][open] == NO_WAY) continue;
            for (int to = 0; to < n; to++) {
                if (table[open][to] == NO_WAY) continue;
                table[from][to] = min(table[from][to], table[from][open] + table[open][to]);
            }
        }
    }
    return table;
}`,

  java: `static int[][] everyPrice(int n, int[][] roads) {
    final int NO_WAY = 1000000;
    int[][] table = new int[n][n];
    for (int town = 0; town < n; town++) {
        Arrays.fill(table[town], NO_WAY);
        table[town][town] = 0;
    }
    for (int[] road : roads) {
        table[road[0]][road[1]] = Math.min(table[road[0]][road[1]], road[2]);
    }
    for (int open = 0; open < n; open++) { // the open town has to be the outer loop
        for (int from = 0; from < n; from++) {
            if (table[from][open] == NO_WAY) continue;
            for (int to = 0; to < n; to++) {
                if (table[open][to] == NO_WAY) continue;
                table[from][to] = Math.min(table[from][to], table[from][open] + table[open][to]);
            }
        }
    }
    return table;
}`,
};
