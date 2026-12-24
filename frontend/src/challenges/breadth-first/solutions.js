/**
 * Reference solutions for Breadth First. The Ancient Codex shows them only after
 * the player has passed the trial. DO NOT import from the registry.
 */
export const BREADTH_FIRST_SOLUTIONS = {
  javascript: `function brightestOfEachRow(root) {
    const brightest = [];
    let row = root === null ? [] : [root];
    while (row.length > 0) {
        const below = [];
        let best = -Infinity;
        for (const lantern of row) {
            best = Math.max(best, lantern.val);
            if (lantern.left !== null) below.push(lantern.left);
            if (lantern.right !== null) below.push(lantern.right);
        }
        brightest.push(best);
        row = below;
    }
    return brightest;
}`,

  python: `from collections import deque

def brightestOfEachRow(root):
    brightest = []
    line = deque([root] if root else [])
    while line:
        best = line[0].val
        for _ in range(len(line)):  # everyone in line now is one row
            lantern = line.popleft()
            best = max(best, lantern.val)
            if lantern.left:
                line.append(lantern.left)
            if lantern.right:
                line.append(lantern.right)
        brightest.append(best)
    return brightest`,

  cpp: `vector<int> brightestOfEachRow(TreeNode* root) {
    vector<int> brightest;
    queue<TreeNode*> line;
    if (root != nullptr) line.push(root);
    while (!line.empty()) {
        int best = line.front()->val;
        // Everyone in line now is one row
        for (int left = line.size(); left > 0; left--) {
            TreeNode* lantern = line.front();
            line.pop();
            best = max(best, lantern->val);
            if (lantern->left != nullptr) line.push(lantern->left);
            if (lantern->right != nullptr) line.push(lantern->right);
        }
        brightest.push_back(best);
    }
    return brightest;
}`,

  java: `static List<Integer> brightestOfEachRow(TreeNode root) {
    List<Integer> brightest = new ArrayList<>();
    Queue<TreeNode> line = new ArrayDeque<>();
    if (root != null) line.add(root);
    while (!line.isEmpty()) {
        int best = line.peek().val;
        // Everyone in line now is one row
        for (int left = line.size(); left > 0; left--) {
            TreeNode lantern = line.remove();
            best = Math.max(best, lantern.val);
            if (lantern.left != null) line.add(lantern.left);
            if (lantern.right != null) line.add(lantern.right);
        }
        brightest.add(best);
    }
    return brightest;
}`,
};
