/**
 * Reference solutions for Stack. The Ancient Codex shows them only after the
 * player has passed the trial. DO NOT import from the registry.
 */
export const STACK_SOLUTIONS = {
  javascript: `function isAnswered(words) {
    const asks = { ")": "(", "]": "[", "}": "{" };
    const pile = [];
    for (const word of words) {
        if (!(word in asks)) {
            pile.push(word);
        } else if (pile.pop() !== asks[word]) {
            return false;
        }
    }
    return pile.length === 0;
}`,

  python: `def isAnswered(words):
    asks = {")": "(", "]": "[", "}": "{"}
    pile = []
    for word in words:
        if word not in asks:
            pile.append(word)
        elif not pile or pile.pop() != asks[word]:
            return False
    return not pile`,

  cpp: `bool isAnswered(const string& words) {
    vector<char> pile;
    for (char word : words) {
        if (word == '(' || word == '[' || word == '{') {
            pile.push_back(word);
            continue;
        }
        char asked = word == ')' ? '(' : word == ']' ? '[' : '{';
        if (pile.empty() || pile.back() != asked) return false;
        pile.pop_back();
    }
    return pile.empty();
}`,

  java: `static boolean isAnswered(String words) {
    Deque<Character> pile = new ArrayDeque<>();
    for (char word : words.toCharArray()) {
        if (word == '(' || word == '[' || word == '{') {
            pile.push(word);
            continue;
        }
        char asked = word == ')' ? '(' : word == ']' ? '[' : '{';
        if (pile.isEmpty() || pile.pop() != asked) return false;
    }
    return pile.isEmpty();
}`,
};
