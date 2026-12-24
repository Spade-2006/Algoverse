/**
 * Reference solutions for Hierholzer's algorithm. The Ancient Codex shows them only after the
 * player has passed the trial. DO NOT import from the registry.
 */
export const GRAPH_HIERHOLZER_SOLUTIONS = {
  javascript: `function everyRoadOnce(n, roads) {
    const roadsAt = Array.from({ length: n }, () => []);
    roads.forEach(([a, b], i) => {
        roadsAt[a].push([b, i]);
        roadsAt[b].push([a, i]);
    });
    // The largest first, so that the smallest can be taken off the end
    for (const list of roadsAt) list.sort((x, y) => y[0] - x[0]);

    const odd = [];
    roadsAt.forEach((list, town) => { if (list.length % 2 === 1) odd.push(town); });
    if (odd.length > 2) return [];

    const walked = new Array(roads.length).fill(false);
    const string = [odd.length > 0 ? odd[0] : 0];
    const round = [];
    while (string.length > 0) {
        const open = roadsAt[string[string.length - 1]];
        while (open.length > 0 && walked[open[open.length - 1][1]]) open.pop();
        if (open.length === 0) {
            round.push(string.pop()); // stuck: write it down and go back
        } else {
            const [next, road] = open.pop();
            walked[road] = true;
            string.push(next);
        }
    }
    // Too short means that some roads can't be reached
    return round.length === roads.length + 1 ? round.reverse() : [];
}`,

  python: `def everyRoadOnce(n, roads):
    roads_at = [[] for _ in range(n)]
    for i, (a, b) in enumerate(roads):
        roads_at[a].append((b, i))
        roads_at[b].append((a, i))
    # The largest first, so that the smallest can be taken off the end
    for ways in roads_at:
        ways.sort(reverse=True)

    odd = [town for town in range(n) if len(roads_at[town]) % 2 == 1]
    if len(odd) > 2:
        return []

    walked = [False] * len(roads)
    string = [odd[0] if odd else 0]
    round_ = []
    while string:
        ways = roads_at[string[-1]]
        while ways and walked[ways[-1][1]]:
            ways.pop()
        if not ways:
            round_.append(string.pop())  # stuck: write it down and go back
        else:
            next_town, road = ways.pop()
            walked[road] = True
            string.append(next_town)
    # Too short means that some roads can't be reached
    return round_[::-1] if len(round_) == len(roads) + 1 else []`,

  cpp: `vector<int> everyRoadOnce(int n, vector<vector<int>> roads) {
    vector<vector<pair<int, int>>> roadsAt(n);
    for (int i = 0; i < (int)roads.size(); i++) {
        roadsAt[roads[i][0]].push_back({roads[i][1], i});
        roadsAt[roads[i][1]].push_back({roads[i][0], i});
    }
    // The largest first, so that the smallest can be taken off the end
    for (auto& ways : roadsAt) sort(ways.rbegin(), ways.rend());

    vector<int> odd;
    for (int town = 0; town < n; town++) if (roadsAt[town].size() % 2 == 1) odd.push_back(town);
    if (odd.size() > 2) return {};

    vector<bool> walked(roads.size(), false);
    vector<int> way = {odd.empty() ? 0 : odd[0]}; // the string
    vector<int> round;
    while (!way.empty()) {
        auto& open = roadsAt[way.back()];
        while (!open.empty() && walked[open.back().second]) open.pop_back();
        if (open.empty()) {
            round.push_back(way.back()); // stuck: write it down and go back
            way.pop_back();
        } else {
            pair<int, int> next = open.back();
            open.pop_back();
            walked[next.second] = true;
            way.push_back(next.first);
        }
    }
    // Too short means that some roads can't be reached
    if (round.size() != roads.size() + 1) return {};
    reverse(round.begin(), round.end());
    return round;
}`,

  java: `static int[] everyRoadOnce(int n, int[][] roads) {
    List<List<int[]>> roadsAt = new ArrayList<>();
    for (int i = 0; i < n; i++) roadsAt.add(new ArrayList<>());
    for (int i = 0; i < roads.length; i++) {
        roadsAt.get(roads[i][0]).add(new int[]{ roads[i][1], i });
        roadsAt.get(roads[i][1]).add(new int[]{ roads[i][0], i });
    }
    int start = 0, odd = 0;
    for (int town = n - 1; town >= 0; town--) {
        // The largest first, so that the smallest can be taken off the end
        roadsAt.get(town).sort((x, y) -> Integer.compare(y[0], x[0]));
        if (roadsAt.get(town).size() % 2 == 1) {
            start = town;
            odd++;
        }
    }
    if (odd > 2) return new int[0];

    boolean[] walked = new boolean[roads.length];
    int[] string = new int[roads.length + 1];
    int[] round = new int[roads.length + 1];
    int length = 1;
    int place = roads.length; // the round is filled from its end
    string[0] = start;
    while (length > 0) {
        List<int[]> open = roadsAt.get(string[length - 1]);
        while (!open.isEmpty() && walked[open.get(open.size() - 1)[1]]) open.remove(open.size() - 1);
        if (open.isEmpty()) {
            round[place--] = string[--length]; // stuck: write it down and go back
        } else {
            int[] next = open.remove(open.size() - 1);
            walked[next[1]] = true;
            string[length++] = next[0];
        }
    }
    // Places left over mean that some roads can't be reached
    return place == -1 ? round : new int[0];
}`,
};
