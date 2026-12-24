/**
 * Reference solutions for Topological Sort. The Ancient Codex shows them only after the
 * player has passed the trial. DO NOT import from the registry.
 */
export const GRAPH_ORDER_SOLUTIONS = {
  javascript: `function startingOrder(n, ribbons) {
    const lets = Array.from({ length: n }, () => []); // who is waiting for each clerk
    const numbers = new Array(n).fill(0);             // how many each clerk is waiting for
    for (const [a, b] of ribbons) {
        lets[a].push(b);
        numbers[b]++;
    }

    const line = [];
    for (let i = 0; i < n; i++) if (numbers[i] === 0) line.push(i);
    for (const clerk of line) { // the line grows while we walk along it
        for (const other of lets[clerk]) {
            numbers[other]--;
            if (numbers[other] === 0) line.push(other);
        }
    }
    return line.length === n ? line : []; // somebody missing means a circle
}`,

  python: `def startingOrder(n, ribbons):
    lets = [[] for _ in range(n)]  # who is waiting for each clerk
    numbers = [0] * n              # how many each clerk is waiting for
    for a, b in ribbons:
        lets[a].append(b)
        numbers[b] += 1

    line = [i for i in range(n) if numbers[i] == 0]
    for clerk in line:  # the line grows while we walk along it
        for other in lets[clerk]:
            numbers[other] -= 1
            if numbers[other] == 0:
                line.append(other)
    return line if len(line) == n else []  # somebody missing means a circle`,

  cpp: `vector<int> startingOrder(int n, const vector<vector<int>>& ribbons) {
    vector<vector<int>> lets(n); // who is waiting for each clerk
    vector<int> numbers(n, 0);   // how many each clerk is waiting for
    for (const auto& ribbon : ribbons) {
        lets[ribbon[0]].push_back(ribbon[1]);
        numbers[ribbon[1]]++;
    }

    vector<int> line;
    for (int i = 0; i < n; i++) if (numbers[i] == 0) line.push_back(i);
    for (size_t next = 0; next < line.size(); next++) { // the line grows while we walk along it
        int clerk = line[next];
        for (int other : lets[clerk]) {
            numbers[other]--;
            if (numbers[other] == 0) line.push_back(other);
        }
    }
    if ((int) line.size() < n) return {}; // somebody missing means a circle
    return line;
}`,

  java: `static int[] startingOrder(int n, int[][] ribbons) {
    List<List<Integer>> lets = new ArrayList<>(); // who is waiting for each clerk
    for (int i = 0; i < n; i++) lets.add(new ArrayList<>());
    int[] numbers = new int[n];                   // how many each clerk is waiting for
    for (int[] ribbon : ribbons) {
        lets.get(ribbon[0]).add(ribbon[1]);
        numbers[ribbon[1]]++;
    }

    int[] line = new int[n];
    int size = 0;
    for (int i = 0; i < n; i++) if (numbers[i] == 0) line[size++] = i;
    for (int next = 0; next < size; next++) { // the line grows while we walk along it
        for (int other : lets.get(line[next])) {
            numbers[other]--;
            if (numbers[other] == 0) line[size++] = other;
        }
    }
    return size == n ? line : new int[0]; // somebody missing means a circle
}`,
};
