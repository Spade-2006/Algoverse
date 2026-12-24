/** Goes before a JavaScript submission, on the server and in the browser. */
export const TREE_NODE_JS = `class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

// Reads a tree row by row. null is a gap, and a gap has nothing below it.
function _toTree(values) {
  const nodes = values.map((val) => (val === null ? null : new TreeNode(val)));
  let next = 1;
  for (const node of nodes) {
    if (node === null) continue;
    node.left = nodes[next++] || null;
    node.right = nodes[next++] || null;
  }
  return nodes[0] || null;
}

// One knot in every row, for a speed test
function _longTree(values) {
  return values.reduceRight((below, val, i) => (i % 2 ? new TreeNode(val, below) : new TreeNode(val, null, below)), null);
}
`;
