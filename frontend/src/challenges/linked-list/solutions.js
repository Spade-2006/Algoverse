/**
 * Reference solutions for Linked List. The Ancient Codex shows them only after
 * the player has passed the trial. DO NOT import from the registry.
 */
export const LINKED_LIST_SOLUTIONS = {
  javascript: `function reverseChain(head) {
    let left = null;
    let here = head;
    while (here !== null) {
        const right = here.next;
        here.next = left;
        left = here;
        here = right;
    }
    return left;
}`,

  python: `def reverseChain(head):
    left = None
    here = head
    while here is not None:
        right = here.next
        here.next = left
        left = here
        here = right
    return left`,

  cpp: `ListNode* reverseChain(ListNode* head) {
    ListNode* left = nullptr;
    ListNode* here = head;
    while (here != nullptr) {
        ListNode* right = here->next;
        here->next = left;
        left = here;
        here = right;
    }
    return left;
}`,

  java: `static ListNode reverseChain(ListNode head) {
    ListNode left = null;
    ListNode here = head;
    while (here != null) {
        ListNode right = here.next;
        here.next = left;
        left = here;
        here = right;
    }
    return left;
}`,
};
