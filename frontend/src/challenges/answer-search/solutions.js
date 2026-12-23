/**
 * Reference solutions for Binary Search on Answer. The Ancient Codex shows them
 * only after the player has passed the trial. DO NOT import from the registry.
 */
export const ANSWER_SEARCH_SOLUTIONS = {
  javascript: `function weakestStrength(stones, shots) {
    function isEnough(strength) {
        let used = 1;
        let carried = 0;
        for (const weight of stones) {
            if (carried + weight > strength) {
                used++;
                carried = 0;
            }
            carried += weight;
        }
        return used <= shots;
    }

    let low = 0;
    let high = 0;
    for (const weight of stones) {
        low = Math.max(low, weight);
        high += weight;
    }

    while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (isEnough(middle)) high = middle;
        else low = middle + 1;
    }
    return low;
}`,

  python: `def weakestStrength(stones, shots):
    def is_enough(strength):
        used, carried = 1, 0
        for weight in stones:
            if carried + weight > strength:
                used += 1
                carried = 0
            carried += weight
        return used <= shots

    low, high = max(stones), sum(stones)
    while low < high:
        middle = (low + high) // 2
        if is_enough(middle):
            high = middle
        else:
            low = middle + 1
    return low`,

  cpp: `bool isEnough(const vector<int>& stones, int shots, int strength) {
    int used = 1, carried = 0;
    for (int weight : stones) {
        if (carried + weight > strength) {
            used++;
            carried = 0;
        }
        carried += weight;
    }
    return used <= shots;
}

int weakestStrength(const vector<int>& stones, int shots) {
    int low = 0, high = 0;
    for (int weight : stones) {
        low = max(low, weight);
        high += weight;
    }

    while (low < high) {
        int middle = low + (high - low) / 2;
        if (isEnough(stones, shots, middle)) high = middle;
        else low = middle + 1;
    }
    return low;
}`,

  java: `static boolean isEnough(int[] stones, int shots, int strength) {
    int used = 1, carried = 0;
    for (int weight : stones) {
        if (carried + weight > strength) {
            used++;
            carried = 0;
        }
        carried += weight;
    }
    return used <= shots;
}

static int weakestStrength(int[] stones, int shots) {
    int low = 0, high = 0;
    for (int weight : stones) {
        low = Math.max(low, weight);
        high += weight;
    }

    while (low < high) {
        int middle = low + (high - low) / 2;
        if (isEnough(stones, shots, middle)) high = middle;
        else low = middle + 1;
    }
    return low;
}`,
};
