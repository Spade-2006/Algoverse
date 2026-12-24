/**
 * Reference solutions for the Common Ancestor. The Ancient Codex shows them only
 * after the player has passed the trial. DO NOT import from the registry.
 */
export const COMMON_ANCESTOR_SOLUTIONS = {
  javascript: `function whereTheyMeet(root, a, b) {
    // Says who is here or below: nobody (null), one of them, or the place they meet
    function ask(place) {
        if (place === null || place.val === a || place.val === b) return place;
        const left = ask(place.left);
        const right = ask(place.right);
        if (left !== null && right !== null) return place;
        return left !== null ? left : right;
    }
    return ask(root).val;
}`,

  python: `def whereTheyMeet(root, a, b):
    # Says who is here or below: nobody (None), one of them, or the place they meet
    def ask(place):
        if place is None or place.val in (a, b):
            return place
        left = ask(place.left)
        right = ask(place.right)
        if left and right:
            return place
        return left or right
    return ask(root).val`,

  cpp: `// Says who is here or below: nobody (nullptr), one of them, or the place they meet
TreeNode* ask(TreeNode* place, int a, int b) {
    if (place == nullptr || place->val == a || place->val == b) return place;
    TreeNode* left = ask(place->left, a, b);
    TreeNode* right = ask(place->right, a, b);
    if (left != nullptr && right != nullptr) return place;
    return left != nullptr ? left : right;
}

int whereTheyMeet(TreeNode* root, int a, int b) {
    return ask(root, a, b)->val;
}`,

  java: `// Says who is here or below: nobody (null), one of them, or the place they meet
static TreeNode ask(TreeNode place, int a, int b) {
    if (place == null || place.val == a || place.val == b) return place;
    TreeNode left = ask(place.left, a, b);
    TreeNode right = ask(place.right, a, b);
    if (left != null && right != null) return place;
    return left != null ? left : right;
}

static int whereTheyMeet(TreeNode root, int a, int b) {
    return ask(root, a, b).val;
}`,
};
