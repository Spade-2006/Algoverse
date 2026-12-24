/**
 * Reference solutions for Depth First. The Ancient Codex shows them only after
 * the player has passed the trial. DO NOT import from the registry.
 */
export const DEPTH_FIRST_SOLUTIONS = {
  javascript: `function rootsInOrder(root) {
    const values = [];
    function walk(knot) {
        if (knot === null) return;
        walk(knot.left);
        values.push(knot.val);
        walk(knot.right);
    }
    walk(root);
    return values;
}`,

  python: `def rootsInOrder(root):
    values = []
    def walk(knot):
        if knot is None:
            return
        walk(knot.left)
        values.append(knot.val)
        walk(knot.right)
    walk(root)
    return values`,

  cpp: `void walk(TreeNode* knot, vector<int>& values) {
    if (knot == nullptr) return;
    walk(knot->left, values);
    values.push_back(knot->val);
    walk(knot->right, values);
}

vector<int> rootsInOrder(TreeNode* root) {
    vector<int> values;
    walk(root, values);
    return values;
}`,

  java: `static void walk(TreeNode knot, List<Integer> values) {
    if (knot == null) return;
    walk(knot.left, values);
    values.add(knot.val);
    walk(knot.right, values);
}

static List<Integer> rootsInOrder(TreeNode root) {
    List<Integer> values = new ArrayList<>();
    walk(root, values);
    return values;
}`,
};
