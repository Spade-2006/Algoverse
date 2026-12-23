/** Goes before a JavaScript submission, on the server and in the browser. */
export const LIST_NODE_JS = `class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}

function _toChain(values) {
  return values.reduceRight((next, val) => new ListNode(val, next), null);
}

// Stops one past the end, in case the chain circles
function _toValues(node, count) {
  const values = [];
  for (; node && values.length <= count; node = node.next) values.push(node.val);
  return values;
}

// The nodes in order, with the last leading back to position loopAt (-1: nowhere)
function _toNodes(values, loopAt) {
  const nodes = values.map((val) => new ListNode(val));
  nodes.forEach((node, i) => { node.next = nodes[i + 1] ?? nodes[loopAt] ?? null; });
  return nodes;
}

// Hands over the first node, and turns the node that comes back into its position
function _findCircle(call, values, loopAt) {
  const nodes = _toNodes(values, loopAt);
  const found = call(nodes[0] ?? null);
  if (found === null) return -1;
  const position = nodes.indexOf(found);
  if (position === -1) throw new Error("The answer is not one of the rooms.");
  return position;
}
`;
