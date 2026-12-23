/**
 * Reference solutions for Queue, with the two piles from the Waiting Hall. The
 * Ancient Codex shows them only after the player has passed the trial. DO NOT
 * import from the registry.
 */
export const QUEUE_SOLUTIONS = {
  javascript: `function serveInOrder(calls) {
    const arriving = [];
    const serving = [];
    const served = [];
    for (const ticket of calls) {
        if (ticket > 0) {
            arriving.push(ticket);
            continue;
        }
        if (serving.length === 0) {
            while (arriving.length > 0) serving.push(arriving.pop());
        }
        served.push(serving.length > 0 ? serving.pop() : -1);
    }
    return served;
}`,

  python: `def serveInOrder(calls):
    arriving, serving, served = [], [], []
    for ticket in calls:
        if ticket > 0:
            arriving.append(ticket)
            continue
        if not serving:
            while arriving:
                serving.append(arriving.pop())
        served.append(serving.pop() if serving else -1)
    return served`,

  cpp: `vector<int> serveInOrder(const vector<int>& calls) {
    vector<int> arriving, serving, served;
    for (int ticket : calls) {
        if (ticket > 0) {
            arriving.push_back(ticket);
            continue;
        }
        if (serving.empty()) {
            serving.assign(arriving.rbegin(), arriving.rend());
            arriving.clear();
        }
        if (serving.empty()) {
            served.push_back(-1);
        } else {
            served.push_back(serving.back());
            serving.pop_back();
        }
    }
    return served;
}`,

  java: `static int[] serveInOrder(int[] calls) {
    Deque<Integer> arriving = new ArrayDeque<>();
    Deque<Integer> serving = new ArrayDeque<>();
    List<Integer> served = new ArrayList<>();
    for (int ticket : calls) {
        if (ticket > 0) {
            arriving.push(ticket);
            continue;
        }
        if (serving.isEmpty()) {
            while (!arriving.isEmpty()) serving.push(arriving.pop());
        }
        served.add(serving.isEmpty() ? -1 : serving.pop());
    }
    int[] result = new int[served.size()];
    for (int i = 0; i < result.length; i++) result[i] = served.get(i);
    return result;
}`,
};
