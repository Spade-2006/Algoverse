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
`;
