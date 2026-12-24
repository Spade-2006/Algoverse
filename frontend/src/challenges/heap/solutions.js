/**
 * Reference solutions for Heap. JavaScript has no heap of its own, so its version shows
 * the rising and sinking from the Last Letters; the others use the one that comes with
 * the language. The Ancient Codex shows them only after the player has passed the trial.
 * DO NOT import from the registry.
 */
export const HEAP_SOLUTIONS = {
  javascript: `function sendMostUrgent(calls) {
    const heap = [];
    const sent = [];

    function rise(i) {
        while (i > 0) {
            const above = (i - 1) >> 1;
            if (heap[above] >= heap[i]) return;
            [heap[above], heap[i]] = [heap[i], heap[above]];
            i = above;
        }
    }

    function sink(i) {
        while (true) {
            const left = 2 * i + 1;
            const right = left + 1;
            let most = i;
            if (left < heap.length && heap[left] > heap[most]) most = left;
            if (right < heap.length && heap[right] > heap[most]) most = right;
            if (most === i) return;
            [heap[most], heap[i]] = [heap[i], heap[most]];
            i = most;
        }
    }

    for (const urgency of calls) {
        if (urgency > 0) {
            heap.push(urgency);
            rise(heap.length - 1);
        } else if (heap.length === 0) {
            sent.push(-1);
        } else {
            sent.push(heap[0]);
            const last = heap.pop();
            if (heap.length > 0) {
                heap[0] = last;
                sink(0);
            }
        }
    }
    return sent;
}`,

  python: `import heapq

def sendMostUrgent(calls):
    heap = []  # heapq keeps the smallest on top, so store the numbers negated
    sent = []
    for urgency in calls:
        if urgency > 0:
            heapq.heappush(heap, -urgency)
        else:
            sent.append(-heapq.heappop(heap) if heap else -1)
    return sent`,

  cpp: `vector<int> sendMostUrgent(const vector<int>& calls) {
    priority_queue<int> heap; // the largest is on top
    vector<int> sent;
    for (int urgency : calls) {
        if (urgency > 0) {
            heap.push(urgency);
        } else if (heap.empty()) {
            sent.push_back(-1);
        } else {
            sent.push_back(heap.top());
            heap.pop();
        }
    }
    return sent;
}`,

  java: `static int[] sendMostUrgent(int[] calls) {
    // PriorityQueue keeps the smallest on top, so turn the order around
    PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
    List<Integer> sent = new ArrayList<>();
    for (int urgency : calls) {
        if (urgency > 0) heap.add(urgency);
        else sent.add(heap.isEmpty() ? -1 : heap.poll());
    }
    int[] result = new int[sent.size()];
    for (int i = 0; i < result.length; i++) result[i] = sent.get(i);
    return result;
}`,
};
