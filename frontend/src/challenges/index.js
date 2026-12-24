import binarySearchMeta from "./binary-search/challenge.json";
import binarySearchTests from "./binary-search/tests/tests.json";
import twoPointersMeta from "./two-pointers/challenge.json";
import twoPointersTests from "./two-pointers/tests/tests.json";
import slidingWindowMeta from "./sliding-window/challenge.json";
import slidingWindowTests from "./sliding-window/tests/tests.json";
import prefixSumMeta from "./prefix-sum/challenge.json";
import prefixSumTests from "./prefix-sum/tests/tests.json";
import answerSearchMeta from "./answer-search/challenge.json";
import answerSearchTests from "./answer-search/tests/tests.json";
import kadaneMeta from "./kadane/challenge.json";
import kadaneTests from "./kadane/tests/tests.json";
import commonAncestorMeta from "./common-ancestor/challenge.json";
import commonAncestorTests from "./common-ancestor/tests/tests.json";
import searchTreeMeta from "./search-tree/challenge.json";
import searchTreeTests from "./search-tree/tests/tests.json";
import breadthFirstMeta from "./breadth-first/challenge.json";
import breadthFirstTests from "./breadth-first/tests/tests.json";
import depthFirstMeta from "./depth-first/challenge.json";
import depthFirstTests from "./depth-first/tests/tests.json";
import monotonicStackMeta from "./monotonic-stack/challenge.json";
import monotonicStackTests from "./monotonic-stack/tests/tests.json";
import heapMeta from "./heap/challenge.json";
import heapTests from "./heap/tests/tests.json";
import graphBreadthFirstMeta from "./graph-breadth-first/challenge.json";
import graphBreadthFirstTests from "./graph-breadth-first/tests/tests.json";
import graphBellmanFordMeta from "./graph-bellman-ford/challenge.json";
import graphBellmanFordTests from "./graph-bellman-ford/tests/tests.json";
import stepTableMeta from "./step-table/challenge.json";
import stepTableTests from "./step-table/tests/tests.json";
import fewestCoinsMeta from "./fewest-coins/challenge.json";
import fewestCoinsTests from "./fewest-coins/tests/tests.json";
import knapsackMeta from "./knapsack/challenge.json";
import knapsackTests from "./knapsack/tests/tests.json";
import commonSubsequenceMeta from "./common-subsequence/challenge.json";
import commonSubsequenceTests from "./common-subsequence/tests/tests.json";
import editDistanceMeta from "./edit-distance/challenge.json";
import editDistanceTests from "./edit-distance/tests/tests.json";
import graphHierholzerMeta from "./graph-hierholzer/challenge.json";
import graphHierholzerTests from "./graph-hierholzer/tests/tests.json";
import graphFloydWarshallMeta from "./graph-floyd-warshall/challenge.json";
import graphFloydWarshallTests from "./graph-floyd-warshall/tests/tests.json";
import graphDijkstraMeta from "./graph-dijkstra/challenge.json";
import graphDijkstraTests from "./graph-dijkstra/tests/tests.json";
import graphSpanningTreeMeta from "./graph-spanning-tree/challenge.json";
import graphSpanningTreeTests from "./graph-spanning-tree/tests/tests.json";
import graphUnionFindMeta from "./graph-union-find/challenge.json";
import graphUnionFindTests from "./graph-union-find/tests/tests.json";
import graphOrderMeta from "./graph-order/challenge.json";
import graphOrderTests from "./graph-order/tests/tests.json";
import graphTwoColoursMeta from "./graph-two-colours/challenge.json";
import graphTwoColoursTests from "./graph-two-colours/tests/tests.json";
import queueMeta from "./queue/challenge.json";
import queueTests from "./queue/tests/tests.json";
import stackMeta from "./stack/challenge.json";
import stackTests from "./stack/tests/tests.json";
import fastSlowMeta from "./fast-slow/challenge.json";
import fastSlowTests from "./fast-slow/tests/tests.json";
import linkedListMeta from "./linked-list/challenge.json";
import linkedListTests from "./linked-list/tests/tests.json";

const CHALLENGE_REGISTRY = {
  "binary-search": {
    meta: binarySearchMeta,
    tests: binarySearchTests,
    starters: {
      cpp: `int search(const vector<int>& arr, int target) {\n    // Write your solution\n}`,
      java: `static int search(int[] arr, int target) {\n    // Write your solution\n}`,
      python: `def search(arr, target):\n    # Write your solution\n    pass`,
      javascript: `function search(arr, target) {\n    // Write your solution\n}`,
    },
  },
  "two-pointers": {
    meta: twoPointersMeta,
    tests: twoPointersTests,
    starters: {
      cpp: `vector<int> findResonancePair(const vector<int>& frequencies, int target) {\n    // Write your Two Pointer solution here\n    \n}`,
      java: `static int[] findResonancePair(int[] frequencies, int target) {\n    // Write your Two Pointer solution here\n    \n}`,
      python: `def findResonancePair(frequencies, target):\n    # Write your Two Pointer solution here\n    pass`,
      javascript: `function findResonancePair(frequencies, target) {\n    // Write your Two Pointer solution here\n    \n}`,
    },
  },
  "sliding-window": {
    meta: slidingWindowMeta,
    tests: slidingWindowTests,
    starters: {
      cpp: `int findCalmestStretch(const vector<int>& mist, int k) {\n    // Write your Sliding Window solution here\n    \n}`,
      java: `static int findCalmestStretch(int[] mist, int k) {\n    // Write your Sliding Window solution here\n    \n}`,
      python: `def findCalmestStretch(mist, k):\n    # Write your Sliding Window solution here\n    pass`,
      javascript: `function findCalmestStretch(mist, k) {\n    // Write your Sliding Window solution here\n    \n}`,
    },
  },
  "prefix-sum": {
    meta: prefixSumMeta,
    tests: prefixSumTests,
    starters: {
      cpp: `vector<int> strikeDamage(const vector<int>& field, const vector<vector<int>>& strikes) {\n    // Write your Prefix Sum solution here\n    \n}`,
      java: `static int[] strikeDamage(int[] field, int[][] strikes) {\n    // Write your Prefix Sum solution here\n    \n}`,
      python: `def strikeDamage(field, strikes):\n    # Write your Prefix Sum solution here\n    pass`,
      javascript: `function strikeDamage(field, strikes) {\n    // Write your Prefix Sum solution here\n    \n}`,
    },
  },
  "answer-search": {
    meta: answerSearchMeta,
    tests: answerSearchTests,
    starters: {
      cpp: `int weakestStrength(const vector<int>& stones, int shots) {\n    // Write your Binary Search on Answer solution here\n    \n}`,
      java: `static int weakestStrength(int[] stones, int shots) {\n    // Write your Binary Search on Answer solution here\n    \n}`,
      python: `def weakestStrength(stones, shots):\n    # Write your Binary Search on Answer solution here\n    pass`,
      javascript: `function weakestStrength(stones, shots) {\n    // Write your Binary Search on Answer solution here\n    \n}`,
    },
  },
  "common-ancestor": {
    meta: commonAncestorMeta,
    tests: commonAncestorTests,
    starters: {
      cpp: `// struct TreeNode { int val; TreeNode* left; TreeNode* right; };\n\nint whereTheyMeet(TreeNode* root, int a, int b) {\n    // Write your Common Ancestor solution here\n    \n}`,
      java: `// class TreeNode { int val; TreeNode left; TreeNode right; }\n\nstatic int whereTheyMeet(TreeNode root, int a, int b) {\n    // Write your Common Ancestor solution here\n    \n}`,
      python: `# class TreeNode:\n#     val, left, right\n\ndef whereTheyMeet(root, a, b):\n    # Write your Common Ancestor solution here\n    pass`,
      javascript: `// class TreeNode { val; left; right; }\n\nfunction whereTheyMeet(root, a, b) {\n    // Write your Common Ancestor solution here\n    \n}`,
    },
  },
  "search-tree": {
    meta: searchTreeMeta,
    tests: searchTreeTests,
    starters: {
      cpp: `// struct TreeNode { int val; TreeNode* left; TreeNode* right; };\n\nbool isInOrder(TreeNode* root) {\n    // Write your Search Tree solution here\n    \n}`,
      java: `// class TreeNode { int val; TreeNode left; TreeNode right; }\n\nstatic boolean isInOrder(TreeNode root) {\n    // Write your Search Tree solution here\n    \n}`,
      python: `# class TreeNode:\n#     val, left, right\n\ndef isInOrder(root):\n    # Write your Search Tree solution here\n    pass`,
      javascript: `// class TreeNode { val; left; right; }\n\nfunction isInOrder(root) {\n    // Write your Search Tree solution here\n    \n}`,
    },
  },
  "breadth-first": {
    meta: breadthFirstMeta,
    tests: breadthFirstTests,
    starters: {
      cpp: `// struct TreeNode { int val; TreeNode* left; TreeNode* right; };\n\nvector<int> brightestOfEachRow(TreeNode* root) {\n    // Write your Breadth First solution here\n    \n}`,
      java: `// class TreeNode { int val; TreeNode left; TreeNode right; }\n\nstatic List<Integer> brightestOfEachRow(TreeNode root) {\n    // Write your Breadth First solution here\n    \n}`,
      python: `# class TreeNode:\n#     val, left, right\n\ndef brightestOfEachRow(root):\n    # Write your Breadth First solution here\n    pass`,
      javascript: `// class TreeNode { val; left; right; }\n\nfunction brightestOfEachRow(root) {\n    // Write your Breadth First solution here\n    \n}`,
    },
  },
  "depth-first": {
    meta: depthFirstMeta,
    tests: depthFirstTests,
    starters: {
      cpp: `// struct TreeNode { int val; TreeNode* left; TreeNode* right; };\n\nvector<int> rootsInOrder(TreeNode* root) {\n    // Write your Depth First solution here\n    \n}`,
      java: `// class TreeNode { int val; TreeNode left; TreeNode right; }\n\nstatic List<Integer> rootsInOrder(TreeNode root) {\n    // Write your Depth First solution here\n    \n}`,
      python: `# class TreeNode:\n#     val, left, right\n\ndef rootsInOrder(root):\n    # Write your Depth First solution here\n    pass`,
      javascript: `// class TreeNode { val; left; right; }\n\nfunction rootsInOrder(root) {\n    // Write your Depth First solution here\n    \n}`,
    },
  },
  "monotonic-stack": {
    meta: monotonicStackMeta,
    tests: monotonicStackTests,
    starters: {
      cpp: `vector<int> whoAnswers(const vector<int>& heights) {\n    // Write your Monotonic Stack solution here\n    \n}`,
      java: `static int[] whoAnswers(int[] heights) {\n    // Write your Monotonic Stack solution here\n    \n}`,
      python: `def whoAnswers(heights):\n    # Write your Monotonic Stack solution here\n    pass`,
      javascript: `function whoAnswers(heights) {\n    // Write your Monotonic Stack solution here\n    \n}`,
    },
  },
  "step-table": {
    meta: stepTableMeta,
    tests: stepTableTests,
    starters: {
      cpp: `int fewestHonks(vector<int> geese) {\n    // The last two steps are all you need\n    \n}`,
      java: `static int fewestHonks(int[] geese) {\n    // The last two steps are all you need\n    \n}`,
      python: `def fewestHonks(geese):\n    # The last two steps are all you need\n    pass`,
      javascript: `function fewestHonks(geese) {\n    // The last two steps are all you need\n    \n}`,
    },
  },
  "fewest-coins": {
    meta: fewestCoinsMeta,
    tests: fewestCoinsTests,
    starters: {
      cpp: `int fewestBuckets(vector<int> sizes, int jar) {\n    // Fill the smaller jars first\n    \n}`,
      java: `static int fewestBuckets(int[] sizes, int jar) {\n    // Fill the smaller jars first\n    \n}`,
      python: `def fewestBuckets(sizes, jar):\n    # Fill the smaller jars first\n    pass`,
      javascript: `function fewestBuckets(sizes, jar) {\n    // Fill the smaller jars first\n    \n}`,
    },
  },
  "knapsack": {
    meta: knapsackMeta,
    tests: knapsackTests,
    starters: {
      cpp: `int bestPack(int limit, vector<int> weights, vector<int> worths) {\n    // Take it, or leave it?\n    \n}`,
      java: `static int bestPack(int limit, int[] weights, int[] worths) {\n    // Take it, or leave it?\n    \n}`,
      python: `def bestPack(limit, weights, worths):\n    # Take it, or leave it?\n    pass`,
      javascript: `function bestPack(limit, weights, worths) {\n    // Take it, or leave it?\n    \n}`,
    },
  },
  "common-subsequence": {
    meta: commonSubsequenceMeta,
    tests: commonSubsequenceTests,
    starters: {
      cpp: `int sharedDays(vector<int> a, vector<int> b) {\n    // Compare the last day of each\n    \n}`,
      java: `static int sharedDays(int[] a, int[] b) {\n    // Compare the last day of each\n    \n}`,
      python: `def sharedDays(a, b):\n    # Compare the last day of each\n    pass`,
      javascript: `function sharedDays(a, b) {\n    // Compare the last day of each\n    \n}`,
    },
  },
  "edit-distance": {
    meta: editDistanceMeta,
    tests: editDistanceTests,
    starters: {
      cpp: `int fewestChanges(string from, string to) {\n    // Put in, cross out, or change\n    \n}`,
      java: `static int fewestChanges(String from, String to) {\n    // Put in, cross out, or change\n    \n}`,
      python: `def fewestChanges(from_word, to_word):\n    # Put in, cross out, or change\n    pass`,
      javascript: `function fewestChanges(from, to) {\n    // Put in, cross out, or change\n    \n}`,
    },
  },
  "graph-hierholzer": {
    meta: graphHierholzerMeta,
    tests: graphHierholzerTests,
    starters: {
      cpp: `vector<int> everyRoadOnce(int n, vector<vector<int>> roads) {\n    // Count the roads, then walk until you are stuck\n    \n}`,
      java: `static int[] everyRoadOnce(int n, int[][] roads) {\n    // Count the roads, then walk until you are stuck\n    \n}`,
      python: `def everyRoadOnce(n, roads):\n    # Count the roads, then walk until you are stuck\n    pass`,
      javascript: `function everyRoadOnce(n, roads) {\n    // Count the roads, then walk until you are stuck\n    \n}`,
    },
  },
  "graph-floyd-warshall": {
    meta: graphFloydWarshallMeta,
    tests: graphFloydWarshallTests,
    starters: {
      cpp: `vector<vector<int>> everyPrice(int n, vector<vector<int>> roads) {\n    // Open every town once\n    \n}`,
      java: `static int[][] everyPrice(int n, int[][] roads) {\n    // Open every town once\n    \n}`,
      python: `def everyPrice(n, roads):\n    # Open every town once\n    pass`,
      javascript: `function everyPrice(n, roads) {\n    // Open every town once\n    \n}`,
    },
  },
  "graph-bellman-ford": {
    meta: graphBellmanFordMeta,
    tests: graphBellmanFordTests,
    starters: {
      cpp: `vector<int> pricesWithGifts(int n, vector<vector<int>> roads) {\n    // Go round until nothing falls\n    \n}`,
      java: `static int[] pricesWithGifts(int n, int[][] roads) {\n    // Go round until nothing falls\n    \n}`,
      python: `def pricesWithGifts(n, roads):\n    # Go round until nothing falls\n    pass`,
      javascript: `function pricesWithGifts(n, roads) {\n    // Go round until nothing falls\n    \n}`,
    },
  },
  "graph-dijkstra": {
    meta: graphDijkstraMeta,
    tests: graphDijkstraTests,
    starters: {
      cpp: `int cheapestWay(int n, vector<vector<int>> roads, int start, int goal) {\n    // Keep the list here\n    \n}`,
      java: `static int cheapestWay(int n, int[][] roads, int start, int goal) {\n    // Keep the list here\n    \n}`,
      python: `def cheapestWay(n, roads, start, goal):\n    # Keep the list here\n    pass`,
      javascript: `function cheapestWay(n, roads, start, goal) {\n    // Keep the list here\n    \n}`,
    },
  },
  "graph-spanning-tree": {
    meta: graphSpanningTreeMeta,
    tests: graphSpanningTreeTests,
    starters: {
      cpp: `int leastRope(int n, vector<vector<int>> ropes) {\n    // Tie the islands together here\n    \n}`,
      java: `static int leastRope(int n, int[][] ropes) {\n    // Tie the islands together here\n    \n}`,
      python: `def leastRope(n, ropes):\n    # Tie the islands together here\n    pass`,
      javascript: `function leastRope(n, ropes) {\n    // Tie the islands together here\n    \n}`,
    },
  },
  "graph-union-find": {
    meta: graphUnionFindMeta,
    tests: graphUnionFindTests,
    starters: {
      cpp: `vector<int> sameRaft(int n, const vector<vector<int>>& calls) {\n    // Find the captains here\n    \n}`,
      java: `static int[] sameRaft(int n, int[][] calls) {\n    // Find the captains here\n    \n}`,
      python: `def sameRaft(n, calls):\n    # Find the captains here\n    pass`,
      javascript: `function sameRaft(n, calls) {\n    // Find the captains here\n    \n}`,
    },
  },
  "graph-order": {
    meta: graphOrderMeta,
    tests: graphOrderTests,
    starters: {
      cpp: `vector<int> startingOrder(int n, const vector<vector<int>>& ribbons) {\n    // Find an order that works here\n    \n}`,
      java: `static int[] startingOrder(int n, int[][] ribbons) {\n    // Find an order that works here\n    \n}`,
      python: `def startingOrder(n, ribbons):\n    # Find an order that works here\n    pass`,
      javascript: `function startingOrder(n, ribbons) {\n    // Find an order that works here\n    \n}`,
    },
  },
  "graph-two-colours": {
    meta: graphTwoColoursMeta,
    tests: graphTwoColoursTests,
    starters: {
      cpp: `bool canBeShared(int n, const vector<vector<int>>& bridges) {\n    // Give out the two colours here\n    \n}`,
      java: `static boolean canBeShared(int n, int[][] bridges) {\n    // Give out the two colours here\n    \n}`,
      python: `def canBeShared(n, bridges):\n    # Give out the two colours here\n    pass`,
      javascript: `function canBeShared(n, bridges) {\n    // Give out the two colours here\n    \n}`,
    },
  },
  "graph-breadth-first": {
    meta: graphBreadthFirstMeta,
    tests: graphBreadthFirstTests,
    starters: {
      cpp: `int fewestBridges(int n, const vector<vector<int>>& bridges, int start, int goal) {\n    // Write your Breadth First Search here\n    \n}`,
      java: `static int fewestBridges(int n, int[][] bridges, int start, int goal) {\n    // Write your Breadth First Search here\n    \n}`,
      python: `def fewestBridges(n, bridges, start, goal):\n    # Write your Breadth First Search here\n    pass`,
      javascript: `function fewestBridges(n, bridges, start, goal) {\n    // Write your Breadth First Search here\n    \n}`,
    },
  },
  "heap": {
    meta: heapMeta,
    tests: heapTests,
    starters: {
      cpp: `vector<int> sendMostUrgent(const vector<int>& calls) {\n    // Write your Heap solution here\n    \n}`,
      java: `static int[] sendMostUrgent(int[] calls) {\n    // Write your Heap solution here\n    \n}`,
      python: `def sendMostUrgent(calls):\n    # Write your Heap solution here\n    pass`,
      javascript: `function sendMostUrgent(calls) {\n    // Write your Heap solution here\n    \n}`,
    },
  },
  "queue": {
    meta: queueMeta,
    tests: queueTests,
    starters: {
      cpp: `vector<int> serveInOrder(const vector<int>& calls) {\n    // Write your Queue solution here\n    \n}`,
      java: `static int[] serveInOrder(int[] calls) {\n    // Write your Queue solution here\n    \n}`,
      python: `def serveInOrder(calls):\n    # Write your Queue solution here\n    pass`,
      javascript: `function serveInOrder(calls) {\n    // Write your Queue solution here\n    \n}`,
    },
  },
  "stack": {
    meta: stackMeta,
    tests: stackTests,
    starters: {
      cpp: `bool isAnswered(const string& words) {\n    // Write your Stack solution here\n    \n}`,
      java: `static boolean isAnswered(String words) {\n    // Write your Stack solution here\n    \n}`,
      python: `def isAnswered(words):\n    # Write your Stack solution here\n    pass`,
      javascript: `function isAnswered(words) {\n    // Write your Stack solution here\n    \n}`,
    },
  },
  "fast-slow": {
    meta: fastSlowMeta,
    tests: fastSlowTests,
    starters: {
      cpp: `// struct ListNode { int val; ListNode* next; };\n\nListNode* circleStart(ListNode* head) {\n    // Write your Fast and Slow Pointers solution here\n    \n}`,
      java: `// class ListNode { int val; ListNode next; }\n\nstatic ListNode circleStart(ListNode head) {\n    // Write your Fast and Slow Pointers solution here\n    \n}`,
      python: `# class ListNode:\n#     val, next\n\ndef circleStart(head):\n    # Write your Fast and Slow Pointers solution here\n    pass`,
      javascript: `// class ListNode { val; next; }\n\nfunction circleStart(head) {\n    // Write your Fast and Slow Pointers solution here\n    \n}`,
    },
  },
  "linked-list": {
    meta: linkedListMeta,
    tests: linkedListTests,
    starters: {
      cpp: `// struct ListNode { int val; ListNode* next; };\n\nListNode* reverseChain(ListNode* head) {\n    // Write your Linked List solution here\n    \n}`,
      java: `// class ListNode { int val; ListNode next; }\n\nstatic ListNode reverseChain(ListNode head) {\n    // Write your Linked List solution here\n    \n}`,
      python: `# class ListNode:\n#     val, next\n\ndef reverseChain(head):\n    # Write your Linked List solution here\n    pass`,
      javascript: `// class ListNode { val; next; }\n\nfunction reverseChain(head) {\n    // Write your Linked List solution here\n    \n}`,
    },
  },
  "kadane": {
    meta: kadaneMeta,
    tests: kadaneTests,
    starters: {
      cpp: `int strongestLine(const vector<int>& strengths) {\n    // Write your Kadane's Algorithm solution here\n    \n}`,
      java: `static int strongestLine(int[] strengths) {\n    // Write your Kadane's Algorithm solution here\n    \n}`,
      python: `def strongestLine(strengths):\n    # Write your Kadane's Algorithm solution here\n    pass`,
      javascript: `function strongestLine(strengths) {\n    // Write your Kadane's Algorithm solution here\n    \n}`,
    },
  },
};

/**
 * Load data-driven challenge definition by ID.
 * Returns metadata, visible test cases, and starter code templates.
 * DOES NOT EXPOSE hidden test cases or reference solutions.
 */
export function getChallengeById(challengeId = "binary-search") {
  const normalizedId = challengeId ? challengeId.replace(/-01$/, "") : "binary-search";
  const challenge = CHALLENGE_REGISTRY[normalizedId] || CHALLENGE_REGISTRY["binary-search"];

  return {
    id: challenge.meta.id,
    title: challenge.meta.title,
    domain: challenge.meta.domain,
    challengeStatement: '"Recreate the method you discovered."',
    description: challenge.meta.description,
    functionName: challenge.meta.functionName,
    timeComplexity: challenge.meta.timeComplexity,
    spaceComplexity: challenge.meta.spaceComplexity,
    notes: challenge.meta.notes,
    // Hidden tests live in backend/challenges and never reach the browser
    visibleTests: challenge.tests.visible.map((t) => ({
      id: t.id,
      name: t.name,
      input: t.input,
      expected: t.expected,
    })),
    starterTemplates: { ...challenge.starters },
    supportedLanguages: [
      { id: "cpp", label: "C++" },
      { id: "java", label: "Java" },
      { id: "python", label: "Python" },
      { id: "javascript", label: "JavaScript" },
    ],
  };
}
