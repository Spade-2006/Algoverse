/**
 * Reference solutions for Monotonic Stack. The Ancient Codex shows them only
 * after the player has passed the trial. DO NOT import from the registry.
 */
export const MONOTONIC_STACK_SOLUTIONS = {
  javascript: `function whoAnswers(heights) {
    const answers = new Array(heights.length).fill(-1);
    const waiting = [];
    for (let i = 0; i < heights.length; i++) {
        while (waiting.length > 0 && heights[waiting[waiting.length - 1]] < heights[i]) {
            answers[waiting.pop()] = heights[i];
        }
        waiting.push(i);
    }
    return answers;
}`,

  python: `def whoAnswers(heights):
    answers = [-1] * len(heights)
    waiting = []
    for i, height in enumerate(heights):
        while waiting and heights[waiting[-1]] < height:
            answers[waiting.pop()] = height
        waiting.append(i)
    return answers`,

  cpp: `vector<int> whoAnswers(const vector<int>& heights) {
    vector<int> answers(heights.size(), -1);
    vector<int> waiting;
    for (int i = 0; i < (int)heights.size(); i++) {
        while (!waiting.empty() && heights[waiting.back()] < heights[i]) {
            answers[waiting.back()] = heights[i];
            waiting.pop_back();
        }
        waiting.push_back(i);
    }
    return answers;
}`,

  java: `static int[] whoAnswers(int[] heights) {
    int[] answers = new int[heights.length];
    Deque<Integer> waiting = new ArrayDeque<>();
    for (int i = 0; i < heights.length; i++) {
        answers[i] = -1;
        while (!waiting.isEmpty() && heights[waiting.peek()] < heights[i]) {
            answers[waiting.pop()] = heights[i];
        }
        waiting.push(i);
    }
    return answers;
}`,
};
