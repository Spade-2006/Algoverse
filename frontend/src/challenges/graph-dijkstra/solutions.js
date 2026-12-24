/**
 * Reference solutions for Dijkstra's algorithm. The Ancient Codex shows them only after the
 * player has passed the trial. DO NOT import from the registry.
 */
export const GRAPH_DIJKSTRA_SOLUTIONS = {
  javascript: `function cheapestWay(n, roads, start, goal) {
    const roadsFrom = Array.from({ length: n }, () => []);
    for (const [a, b, price] of roads) {
        roadsFrom[a].push([b, price]);
        roadsFrom[b].push([a, price]);
    }

    const list = []; // a heap of [price, town]: the cheapest is always on top
    const add = (item) => {
        let i = list.push(item) - 1;
        while (i > 0) {
            const above = (i - 1) >> 1;
            if (list[above][0] <= item[0]) break;
            list[i] = list[above];
            i = above;
        }
        list[i] = item;
    };
    const takeCheapest = () => {
        const top = list[0];
        const item = list.pop();
        if (list.length === 0) return top;
        let i = 0;
        while (2 * i + 1 < list.length) {
            let below = 2 * i + 1;
            if (below + 1 < list.length && list[below + 1][0] < list[below][0]) below++;
            if (list[below][0] >= item[0]) break;
            list[i] = list[below];
            i = below;
        }
        list[i] = item;
        return top;
    };

    const best = new Array(n).fill(Infinity);
    best[start] = 0;
    add([0, start]);
    while (list.length > 0) {
        const [price, town] = takeCheapest();
        if (town === goal) return price; // it was the cheapest, so it can't fall any more
        if (price > best[town]) continue; // an old price, from before it fell
        for (const [next, toll] of roadsFrom[town]) {
            if (price + toll < best[next]) {
                best[next] = price + toll;
                add([best[next], next]);
            }
        }
    }
    return -1;
}`,

  python: `import heapq

def cheapestWay(n, roads, start, goal):
    roads_from = [[] for _ in range(n)]
    for a, b, price in roads:
        roads_from[a].append((b, price))
        roads_from[b].append((a, price))

    best = [float("inf")] * n
    best[start] = 0
    towns = [(0, start)]  # a heap: the cheapest is always on top
    while towns:
        price, town = heapq.heappop(towns)
        if town == goal:
            return price  # it was the cheapest, so it can't fall any more
        if price > best[town]:
            continue  # an old price, from before it fell
        for next_town, toll in roads_from[town]:
            if price + toll < best[next_town]:
                best[next_town] = price + toll
                heapq.heappush(towns, (price + toll, next_town))
    return -1`,

  cpp: `int cheapestWay(int n, vector<vector<int>> roads, int start, int goal) {
    vector<vector<pair<int, int>>> roadsFrom(n);
    for (const auto& road : roads) {
        roadsFrom[road[0]].push_back({road[1], road[2]});
        roadsFrom[road[1]].push_back({road[0], road[2]});
    }

    vector<int> best(n, INT_MAX);
    best[start] = 0;
    // A heap of price and town: the cheapest is always on top
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> list;
    list.push({0, start});
    while (!list.empty()) {
        pair<int, int> top = list.top();
        list.pop();
        int price = top.first, town = top.second;
        if (town == goal) return price; // it was the cheapest, so it can't fall any more
        if (price > best[town]) continue; // an old price, from before it fell
        for (const auto& road : roadsFrom[town]) {
            int next = road.first, toll = road.second;
            if (price + toll < best[next]) {
                best[next] = price + toll;
                list.push({best[next], next});
            }
        }
    }
    return -1;
}`,

  java: `static int cheapestWay(int n, int[][] roads, int start, int goal) {
    List<List<int[]>> roadsFrom = new ArrayList<>();
    for (int i = 0; i < n; i++) roadsFrom.add(new ArrayList<>());
    for (int[] road : roads) {
        roadsFrom.get(road[0]).add(new int[]{ road[1], road[2] });
        roadsFrom.get(road[1]).add(new int[]{ road[0], road[2] });
    }

    int[] best = new int[n];
    Arrays.fill(best, Integer.MAX_VALUE);
    best[start] = 0;
    // A heap of price and town: the cheapest is always on top
    PriorityQueue<int[]> list = new PriorityQueue<>((x, y) -> Integer.compare(x[0], y[0]));
    list.add(new int[]{ 0, start });
    while (!list.isEmpty()) {
        int[] top = list.poll();
        int price = top[0], town = top[1];
        if (town == goal) return price; // it was the cheapest, so it can't fall any more
        if (price > best[town]) continue; // an old price, from before it fell
        for (int[] road : roadsFrom.get(town)) {
            int next = road[0], toll = road[1];
            if (price + toll < best[next]) {
                best[next] = price + toll;
                list.add(new int[]{ best[next], next });
            }
        }
    }
    return -1;
}`,
};
