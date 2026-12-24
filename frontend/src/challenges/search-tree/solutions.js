/**
 * Reference solutions for the Search Tree. The Ancient Codex shows them only after
 * the player has passed the trial. DO NOT import from the registry.
 */
export const SEARCH_TREE_SOLUTIONS = {
  javascript: `function isInOrder(root) {
    function fits(nest, above, below) {
        if (nest === null) return true;
        if (nest.val <= above || nest.val >= below) return false;
        return fits(nest.left, above, nest.val) && fits(nest.right, nest.val, below);
    }
    return fits(root, -Infinity, Infinity);
}`,

  python: `def isInOrder(root):
    def fits(nest, above, below):
        if nest is None:
            return True
        if not above < nest.val < below:
            return False
        return fits(nest.left, above, nest.val) and fits(nest.right, nest.val, below)
    return fits(root, float("-inf"), float("inf"))`,

  cpp: `// long long, so that the limits lie outside every int
bool fits(TreeNode* nest, long long above, long long below) {
    if (nest == nullptr) return true;
    if (nest->val <= above || nest->val >= below) return false;
    return fits(nest->left, above, nest->val) && fits(nest->right, nest->val, below);
}

bool isInOrder(TreeNode* root) {
    return fits(root, LLONG_MIN, LLONG_MAX);
}`,

  java: `// long, so that the limits lie outside every int
static boolean fits(TreeNode nest, long above, long below) {
    if (nest == null) return true;
    if (nest.val <= above || nest.val >= below) return false;
    return fits(nest.left, above, nest.val) && fits(nest.right, nest.val, below);
}

static boolean isInOrder(TreeNode root) {
    return fits(root, Long.MIN_VALUE, Long.MAX_VALUE);
}`,
};
