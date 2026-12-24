import binarySearchCpp from "../challenges/binary-search/solutions/solution.cpp?raw";
import binarySearchJava from "../challenges/binary-search/solutions/Solution.java?raw";
import binarySearchPython from "../challenges/binary-search/solutions/solution.py?raw";
import binarySearchJs from "../challenges/binary-search/solutions/solution.js?raw";
import { TWO_POINTERS_SOLUTIONS } from "../challenges/two-pointers/solutions";
import { SLIDING_WINDOW_SOLUTIONS } from "../challenges/sliding-window/solutions";
import { PREFIX_SUM_SOLUTIONS } from "../challenges/prefix-sum/solutions";
import { ANSWER_SEARCH_SOLUTIONS } from "../challenges/answer-search/solutions";
import { LINKED_LIST_SOLUTIONS } from "../challenges/linked-list/solutions";
import { FAST_SLOW_SOLUTIONS } from "../challenges/fast-slow/solutions";
import { STACK_SOLUTIONS } from "../challenges/stack/solutions";
import { QUEUE_SOLUTIONS } from "../challenges/queue/solutions";
import { MONOTONIC_STACK_SOLUTIONS } from "../challenges/monotonic-stack/solutions";
import { BREADTH_FIRST_SOLUTIONS } from "../challenges/breadth-first/solutions";
import { DEPTH_FIRST_SOLUTIONS } from "../challenges/depth-first/solutions";
import { KADANE_SOLUTIONS } from "../challenges/kadane/solutions";

/**
 * Everything the Ancient Codex can hold. To add a quest, fill in its entry here
 * with the progression flag that unlocks it; the Codex needs no other change.
 *
 * `trace` is a worked example, one row per step. Cells listed in `out` have been
 * ruled out, and `marks` labels the cells being looked at.
 */
export const CODEX_REGIONS = [
  {
    id: "dungeon",
    name: "The Dungeon",
    isKnown: () => true,
    entries: [
      {
        id: "binary-search",
        title: "Binary Search",
        quest: "The Fifteen Stones",
        isUnlocked: (p) => !!p.binaryCodeTrialCompleted,
        memory: "Fifteen stones, four looks. You read the middle mark, and half the row fell silent.",
        idea: "In a sorted collection, one comparison with the middle element rules out half of everything that is left.",
        useWhen: [
          "The data is sorted, or can be sorted once and searched many times.",
          "A yes/no question flips exactly once along the range.",
        ],
        steps: [
          "Keep a range, low to high, that could still hold the target.",
          "Look at the middle element.",
          "If it is the target, return its position.",
          "If it is too small, the answer is to the right: low = mid + 1.",
          "If it is too large, the answer is to the left: high = mid - 1.",
          "Stop when low passes high. The target is not there.",
        ],
        pitfalls: [
          "Looping while low < high skips the last remaining element. Use low <= high here.",
          "Setting low = mid instead of mid + 1 can loop forever.",
          "In C++ and Java, low + (high - low) / 2 avoids integer overflow.",
        ],
        time: "O(log n)",
        space: "O(1)",
        trace: {
          caption: "Looking for 42",
          values: [4, 9, 15, 23, 38, 42, 57],
          rows: [
            { marks: { 3: "mid" }, out: [], note: "23 is too small. Discard it and everything before it." },
            { marks: { 5: "mid" }, out: [0, 1, 2, 3], note: "42 is the target. Found in two looks." },
          ],
        },
        code: {
          cpp: binarySearchCpp,
          java: binarySearchJava,
          python: binarySearchPython,
          javascript: binarySearchJs.replace(/\s*export default search;\s*$/, "\n"),
        },
      },
    ],
  },
  {
    id: "plains",
    name: "Plains of Origins",
    isKnown: (p) => !!p.plainsDiscovered,
    entries: [
      {
        id: "two-pointers",
        title: "Two Pointers",
        quest: "The Soul-Bind Pillars",
        isUnlocked: (p) => !!(p.twoPointersUnlocked || p.quest1Solved),
        memory: "Seven runes, two hands. Each rune you let go was one you would never need again.",
        idea: "In a sorted array, the sum of the two ends tells you which end cannot be part of the answer, so each step discards one element for good.",
        useWhen: [
          "You need a pair in a sorted array that meets a target.",
          "You are comparing or shrinking a range from both ends.",
        ],
        steps: [
          "Put left on the first element and right on the last.",
          "Add the two values.",
          "If the sum equals the target, you have the pair.",
          "If the sum is too small, move left forward.",
          "If the sum is too large, move right back.",
          "Stop when the pointers meet. No pair exists.",
        ],
        pitfalls: [
          "The array must be sorted, or the rule proves nothing.",
          "Use left < right, so an element is never paired with itself.",
          "Move only one pointer per step. Moving both can skip the answer.",
        ],
        time: "O(n)",
        space: "O(1)",
        trace: {
          caption: "Looking for a pair that sums to 16",
          values: [-7, -2, 5, 8, 11, 20],
          rows: [
            { marks: { 0: "L", 5: "R" }, out: [], note: "-7 + 20 = 13. Too small. Release -7." },
            { marks: { 1: "L", 5: "R" }, out: [0], note: "-2 + 20 = 18. Too large. Release 20." },
            { marks: { 1: "L", 4: "R" }, out: [0, 5], note: "-2 + 11 = 9. Too small. Release -2." },
            { marks: { 2: "L", 4: "R" }, out: [0, 1, 5], note: "5 + 11 = 16. Found." },
          ],
        },
        code: TWO_POINTERS_SOLUTIONS,
      },
      {
        id: "sliding-window",
        title: "Sliding Window",
        quest: "The Crimson Mist Corridor",
        isUnlocked: (p) => !!(p.slidingWindowUnlocked || p.quest2Solved),
        memory: "Three slabs under the ward. One left, one arrived, and the middle never changed.",
        idea: "Neighbouring stretches of an array share almost everything. Keep one running total, subtract what leaves and add what arrives, instead of adding the whole stretch again.",
        useWhen: [
          "You need the best, smallest or largest result over k neighbours in a row.",
          "The question says contiguous, consecutive, subarray or substring.",
        ],
        steps: [
          "Add up the first k values. That is the window's total.",
          "Remember it as the best so far.",
          "Move one place right: add the value entering, subtract the value leaving.",
          "If the new total is better, remember it instead.",
          "Stop when the window reaches the end. Return the best.",
        ],
        pitfalls: [
          "The value leaving is at i - k, not i - k + 1.",
          "Start best at the first window's total. Starting at 0 breaks when looking for a minimum.",
          "Adding all k values for every window is O(n × k), which is far too slow for large k.",
        ],
        time: "O(n)",
        space: "O(1)",
        trace: {
          caption: "Smallest total of 3 neighbours",
          values: [4, 2, 7, 1, 3, 6],
          rows: [
            { marks: { 0: "in", 1: "in", 2: "in" }, out: [], note: "4 + 2 + 7 = 13. Best: 13." },
            { marks: { 1: "in", 2: "in", 3: "new" }, out: [0], note: "13 - 4 + 1 = 10. Best: 10." },
            { marks: { 2: "in", 3: "in", 4: "new" }, out: [0, 1], note: "10 - 2 + 3 = 11. Best stays 10." },
            { marks: { 3: "in", 4: "in", 5: "new" }, out: [0, 1, 2], note: "11 - 7 + 6 = 10. Best stays 10." },
          ],
        },
        code: SLIDING_WINDOW_SOLUTIONS,
      },
      {
        id: "prefix-sum",
        title: "Prefix Sum",
        quest: "The Artillery Strike Zones",
        isUnlocked: (p) => !!(p.prefixSumUnlocked || p.quest3Solved),
        memory: "Nine stumps, two looks. I carved everything it had cost so far, and no strike was too wide.",
        idea: "Walk the array once and write down the running total at every step. The sum of any range is then the total at its end minus the total just before it began.",
        useWhen: [
          "Many questions ask for the sum of different ranges of the same array.",
          "The array does not change between questions.",
        ],
        steps: [
          "Make totals one longer than the array, and start it with 0.",
          "For each i, set totals[i + 1] = totals[i] + values[i].",
          "The sum from index a to index b is totals[b + 1] - totals[a].",
          "Answer every question with that one subtraction.",
        ],
        pitfalls: [
          "Leaving out the 0 at the front breaks every range that starts at index 0.",
          "Subtracting totals[a + 1] drops the first value of the range.",
          "If a value changes, every total after it is wrong.",
          "Large sums can overflow a 32-bit integer in C++ and Java.",
        ],
        time: "O(n + q)",
        space: "O(n)",
        trace: {
          caption: "Running totals of 3, 1, 4, 2, 5",
          values: [0, 3, 4, 8, 10, 15],
          rows: [
            { marks: { 0: "start", 3: "end" }, out: [], note: "First to third value: 8 - 0 = 8." },
            { marks: { 1: "start", 4: "end" }, out: [], note: "Second to fourth value: 10 - 3 = 7." },
            { marks: { 2: "start", 5: "end" }, out: [], note: "Third to fifth value: 15 - 4 = 11." },
          ],
        },
        code: PREFIX_SUM_SOLUTIONS,
      },
      {
        id: "answer-search",
        title: "Binary Search on Answer",
        quest: "The Titan-Breaker Siege",
        isUnlocked: (p) => !!(p.answerSearchUnlocked || p.quest4Solved),
        memory: "I never worked the answer out. I kept asking, 'Is this one enough?', and threw half away each time.",
        idea: "Some answers are hard to find but easy to check. If every answer above some point works and every answer below it fails, halve the range of possible answers until only that point is left.",
        useWhen: [
          "The question asks for the smallest value that is enough, or the largest that still fits.",
          "You can check one candidate quickly.",
          "Once a value works, every larger one works too (or every smaller one).",
        ],
        steps: [
          "Set low to the smallest possible answer and high to one that surely works.",
          "Write a check: is this candidate enough?",
          "Test the middle. If it is enough, move high to the middle.",
          "If it is not, move low to one past the middle.",
          "When low meets high, that is the answer.",
        ],
        pitfalls: [
          "Starting low below the heaviest stone: no shot could ever move it.",
          "Setting high to middle - 1 when it was enough can throw the answer away.",
          "Dividing the total by the shots is not the answer: stones can't be split.",
          "Without a clean point where 'no' turns into 'yes', halving does not work.",
        ],
        time: "O(n log s)",
        space: "O(1)",
        trace: {
          caption: "Stones 4, 3, 5, 2, 2, 6 in 3 shots. Which strength?",
          values: [6, 7, 8, 9, 10, 11, 12],
          rows: [
            { marks: { 3: "test" }, out: [4, 5, 6], note: "9 takes 3 shots. Enough, so anything stronger goes." },
            { marks: { 1: "test" }, out: [0, 4, 5, 6], note: "7 takes 4 shots. Not enough, so 6 goes as well." },
            { marks: { 2: "test" }, out: [0, 1, 4, 5, 6], note: "8 takes 3 shots. Enough." },
            { marks: { 2: "best" }, out: [0, 1, 3, 4, 5, 6], note: "Nothing weaker is left. The answer is 8." },
          ],
        },
        code: ANSWER_SEARCH_SOLUTIONS,
      },
      {
        id: "kadane",
        title: "Kadane's Algorithm",
        quest: "The Fallen Army",
        isUnlocked: (p) => !!(p.kadaneUnlocked || p.quest5Solved),
        memory: "I carried two numbers past three hundred years of soldiers: the line I had, and the best one so far.",
        idea: "Walk the list once. At each value, either add it to the run you have or start a new run with it. A run below zero can only hold the next value back, so let it go. Remember the best run you have seen.",
        useWhen: [
          "The question asks for the greatest total of an unbroken run.",
          "Some values are negative. If none are, the whole list is the answer.",
          "The run can be any length. If its length is fixed, use a Sliding Window.",
        ],
        steps: [
          "Start both the current run and the best run at the first value.",
          "At the next value, drop the current run if it is below zero.",
          "Add the value to the current run.",
          "If the current run beats the best, remember it.",
          "After the last value, the best run is the answer.",
        ],
        pitfalls: [
          "Starting the best at 0 is wrong when every value is negative.",
          "Dropping a run because the next value is negative: only the run's own total matters.",
          "Returning the current run at the end instead of the best one.",
          "Forgetting to compare after every value, including the last.",
        ],
        time: "O(n)",
        space: "O(1)",
        trace: {
          caption: "The strongest line in -3, 4, -1, 5, -7, 2",
          values: [-3, 4, -1, 5, -7, 2],
          rows: [
            { marks: { 0: "new" }, out: [], note: "The first line is -3. Best: -3." },
            { marks: { 1: "new" }, out: [0], note: "-3 is below zero, so start again. Line 4. Best: 4." },
            { marks: { 1: "start", 2: "keep" }, out: [0], note: "Line 3. Weaker, but still worth keeping. Best: 4." },
            { marks: { 1: "start", 3: "keep" }, out: [0], note: "Line 8. Best: 8." },
            { marks: { 1: "start", 4: "keep" }, out: [0], note: "Line 1. Still above zero. Best: 8." },
            { marks: { 1: "start", 5: "keep" }, out: [0], note: "Line 3. The end. The answer is 8." },
          ],
        },
        code: KADANE_SOLUTIONS,
      },
    ],
  },
  {
    id: "temple",
    name: "Temple of Echoes",
    isKnown: (p) => !!p.templeDiscovered,
    entries: [
      {
        id: "linked-list",
        title: "Linked List",
        quest: "The Hall of Whispers",
        isUnlocked: (p) => !!(p.linkedListUnlocked || p.quest6Solved),
        memory: "Each statue knew only the next. I turned every thread around with two hands, and nobody got lost. Except the duck.",
        idea: "Each item in a linked list holds a link to the next one, and nothing else. To reverse the list, walk along it once and point each link back at the item you just came from.",
        useWhen: [
          "Items must be added or removed in the middle without moving the others.",
          "The question asks you to reverse, split or join a chain of nodes.",
          "You never need to jump straight to the tenth item: a list must be walked.",
        ],
        steps: [
          "Keep three places: left (behind you), here, and right (ahead). Start with left empty and here at the first node.",
          "Hold the rest of the list: right = here.next.",
          "Turn the link: here.next = left.",
          "Move your left hand up: left = here.",
          "Step forward: here = right. Repeat until here is empty, then return left.",
        ],
        pitfalls: [
          "Turning the link before saving the next node loses the rest of the list.",
          "Returning here at the end: it is empty by then. The new first node is left.",
          "Forgetting that the list may be empty or hold a single node.",
          "Reversing by recursion works, but a very long list can overflow the call stack.",
        ],
        time: "O(n)",
        space: "O(1)",
        trace: {
          caption: "Reversing the chain 1 → 2 → 3 → 4",
          values: [1, 2, 3, 4],
          rows: [
            { marks: { 0: "here", 1: "right" }, out: [], note: "Hold 2, then point 1 at nothing. Turned so far: 1." },
            { marks: { 0: "left", 1: "here", 2: "right" }, out: [], note: "Hold 3, then point 2 back at 1. Turned: 2 → 1." },
            { marks: { 1: "left", 2: "here", 3: "right" }, out: [0], note: "Hold 4, then point 3 back at 2. Turned: 3 → 2 → 1." },
            { marks: { 2: "left", 3: "here" }, out: [0, 1], note: "Nothing left to hold. Point 4 back at 3." },
            { marks: { 3: "left" }, out: [0, 1, 2], note: "Here is empty, so left is the new first: 4 → 3 → 2 → 1." },
          ],
        },
        code: LINKED_LIST_SOLUTIONS,
      },
      {
        id: "fast-slow",
        title: "Fast and Slow Pointers",
        quest: "The Circling Hall",
        isUnlocked: (p) => !!(p.fastSlowUnlocked || p.quest7Solved),
        memory: "The Echo walked two rooms for each of mine. When it came up behind me, I knew we were going in circles. I was the tortoise. I have been told it is very well thought of.",
        idea: "Move two pointers along a list, one twice as fast. If the list ends, the fast one gets there first. If it circles, the gap closes by one with every step, so they must meet. Then put one back at the start and move both one step at a time: they meet again where the circle begins.",
        useWhen: [
          "You must find out whether a linked list circles, and where.",
          "You want the middle of a list in one pass: slow is there when fast reaches the end.",
          "Each value leads to exactly one other, so following them must repeat in the end.",
        ],
        steps: [
          "Start slow and fast at the first node.",
          "Move slow one step and fast two. If fast runs out of nodes, there is no circle.",
          "If they land on the same node, there is one. Stop there.",
          "Put slow back at the first node, and leave fast where it is.",
          "Move both one step at a time. The node where they meet is where the circle begins.",
        ],
        pitfalls: [
          "Checking only fast before moving it two steps: fast.next may be empty too.",
          "Returning the first meeting place. It is on the circle, but it is not usually the beginning.",
          "Comparing values instead of nodes: two nodes may hold the same value.",
          "Comparing the two before the first move, when they always match.",
        ],
        time: "O(n)",
        space: "O(1)",
        trace: {
          caption: "1 → 2 → 3 → 4 → 5, and 5 leads back to 3",
          values: [1, 2, 3, 4, 5],
          rows: [
            { marks: { 1: "slow", 2: "fast" }, out: [], note: "One step and two steps." },
            { marks: { 2: "slow", 4: "fast" }, out: [], note: "Again. Fast is about to go around." },
            { marks: { 3: "both" }, out: [], note: "Fast went 5 → 3 → 4 and met slow. There is a circle." },
            { marks: { 0: "slow", 3: "fast" }, out: [], note: "Slow goes back to the start. From now on, one step each." },
            { marks: { 1: "slow", 4: "fast" }, out: [], note: "One step each." },
            { marks: { 2: "both" }, out: [], note: "They meet at 3: the circle begins here." },
          ],
        },
        code: FAST_SLOW_SOLUTIONS,
      },
      {
        id: "stack",
        title: "Stack",
        quest: "The Hall of Last Words",
        isUnlocked: (p) => !!(p.stackUnlocked || p.quest8Solved),
        memory: "Every question went on top of the pile, and every answer took the top one off. I never had to look underneath. The argument was about a bucket.",
        idea: "A stack is a pile: you add to the top, and you take from the top. The last thing in is the first thing out. That suits anything that must be finished in reverse order, like questions inside questions.",
        useWhen: [
          "Things open and close inside each other: brackets, tags, nested calls.",
          "You must come back to the most recent unfinished thing first.",
          "You need to undo steps, newest first.",
        ],
        steps: [
          "Start with an empty pile and read the words in order.",
          "A question (an opening bracket) goes on top.",
          "An answer (a closing bracket) must fit the one on top. If it does, take that one off.",
          "If it doesn't fit, or the pile is empty, the answer is false.",
          "At the end, it is true only if the pile is empty.",
        ],
        pitfalls: [
          "Taking from an empty pile: an answer can come before any question.",
          "Forgetting to check that the pile is empty at the end.",
          "Counting each kind instead of keeping a pile: ([)] has the right counts and is still wrong.",
          "Crossing out one pair at a time from the text, which is O(n²).",
        ],
        time: "O(n)",
        space: "O(n)",
        trace: {
          caption: "Reading ( [ ] { ) — the crossed-out words are finished",
          values: ["(", "[", "]", "{", ")"],
          rows: [
            { marks: { 0: "here" }, out: [], note: "A question. Pile: (" },
            { marks: { 0: "pile", 1: "here" }, out: [], note: "Another. Pile: ( [" },
            { marks: { 0: "pile", 1: "top", 2: "here" }, out: [], note: "] fits the top, [. Take it off. Pile: (" },
            { marks: { 0: "pile", 3: "here" }, out: [1, 2], note: "A question. Pile: ( {" },
            { marks: { 0: "pile", 3: "top", 4: "here" }, out: [1, 2], note: ") does not fit {. It fits (, but that is not on top. False." },
          ],
        },
        code: STACK_SOLUTIONS,
      },
      {
        id: "queue",
        title: "Queue",
        quest: "The Waiting Hall",
        isUnlocked: (p) => !!(p.queueUnlocked || p.quest9Solved),
        memory: "Four million spirits, two piles, and one rule: whoever came first goes first. I poured only when the serving pile was empty. Someone had been keeping a place.",
        idea: "A queue is a line: you join at the back and leave from the front. The first in is the first out. Two stacks can make one: new items go on the first, and when the second is empty, pouring the first onto it puts the oldest on top.",
        useWhen: [
          "Things must be handled in the order they arrived.",
          "You explore outward one step at a time, as in breadth-first search.",
          "Work arrives faster than it can be done, and has to wait its turn.",
        ],
        steps: [
          "Keep two piles: arriving and serving.",
          "Someone arrives: put them on the arriving pile.",
          "Someone is called: if the serving pile is empty, pour the whole arriving pile onto it.",
          "Take the top of the serving pile. If it is still empty, nobody is waiting.",
        ],
        pitfalls: [
          "Pouring while the serving pile still holds someone buries them under newcomers.",
          "Removing the first item of an array moves all the others up: O(n) for every call.",
          "Forgetting that a call may come when nobody is waiting.",
          "One pour can be slow, but each item is poured only once, so n calls still cost O(n) in all.",
        ],
        time: "O(n)",
        space: "O(n)",
        trace: {
          caption: "5, 8 arrive, one call, 2 arrives, two calls — the crossed-out are served",
          values: [5, 8, 2],
          rows: [
            { marks: { 0: "arrive", 1: "arrive" }, out: [], note: "Arriving pile, bottom to top: 5, 8." },
            { marks: { 0: "serve", 1: "wait" }, out: [], note: "A call. Serving is empty, so pour: 8, 5. Serve 5." },
            { marks: { 1: "wait", 2: "arrive" }, out: [0], note: "2 arrives. Do not pour: 8 is still on the serving pile." },
            { marks: { 1: "serve", 2: "wait" }, out: [0], note: "A call. Serve 8." },
            { marks: { 2: "serve" }, out: [0, 1], note: "A call. Serving is empty, so pour, and serve 2." },
          ],
        },
        code: QUEUE_SOLUTIONS,
      },
      {
        id: "monotonic-stack",
        title: "Monotonic Stack",
        quest: "The Well",
        isUnlocked: (p) => !!(p.monotonicStackUnlocked || p.quest10Solved),
        memory: "A row of statues at the bottom of a dry well, and a voice from each. I walked past them once. Every taller statue answered the shorter voices on top of my pile. Some voices went up and out, and nobody stopped them.",
        idea: "Keep a stack of everything still waiting for an answer. A new value answers every smaller one on top, and then joins the stack. So the stack always gets smaller towards the top, and if the top can't be answered, nothing below it can.",
        useWhen: [
          "For each item, you need the next or previous one that is larger or smaller.",
          "The question sounds like: how many days until it is warmer?",
          "Bars, buildings or prices block one another, as in the largest rectangle in a histogram.",
        ],
        steps: [
          "Start with an empty stack, and -1 as every answer.",
          "Go through the values once, from left to right.",
          "While the value on top of the stack is smaller than this one, take it off. This one is its answer.",
          "Put this one on the stack, by its position.",
          "Whatever is left at the end keeps -1.",
        ],
        pitfalls: [
          "Taking off only one. A tall value may answer many.",
          "Comparing with <= when an equal value should not count.",
          "Storing only the values. You need positions to know where each answer goes.",
          "The loop inside the loop is not O(n²): each item goes on once and comes off once.",
        ],
        time: "O(n)",
        space: "O(n)",
        trace: {
          caption: "4, 2, 3, 1, 5 — the crossed-out have their answer",
          values: [4, 2, 3, 1, 5],
          rows: [
            { marks: { 0: "wait", 1: "now" }, out: [], note: "2 is not taller than 4. Both wait." },
            { marks: { 0: "wait", 2: "now" }, out: [1], note: "3 answers 2, but not 4." },
            { marks: { 0: "wait", 2: "wait", 3: "now" }, out: [1], note: "1 answers nobody. The stack is 4, 3, 1." },
            { marks: { 4: "now" }, out: [0, 1, 2, 3], note: "5 answers 1, 3 and 4. Nobody answers 5, so it gets -1." },
          ],
        },
        code: MONOTONIC_STACK_SOLUTIONS,
      },
    ],
  },
  {
    id: "arbor",
    name: "Verdant Arbor",
    isKnown: (p) => !!p.arborDiscovered,
    entries: [
      {
        id: "depth-first",
        title: "Tree Traversal (Depth First)",
        quest: "The Root Maze",
        isUnlocked: (p) => !!(p.depthFirstUnlocked || p.quest11Solved),
        memory: "A maze of roots, and a light for every knot, from left to right. I never had to remember the way. I only had to know which side I had just come back from.",
        idea: "A tree is a knot with a smaller tree on each side. To visit all of it, visit the left side, the knot, and the right side. Visiting a side means doing the same thing again, one step further down, until there is nothing there.",
        useWhen: [
          "Every part of a tree must be visited once.",
          "The answer for a knot depends on the answers of its two sides, such as its height or its sum.",
          "You must follow each way to its end before trying the next, as in mazes and puzzles.",
        ],
        steps: [
          "If there is no knot here, go back. There is nothing to do.",
          "Visit the left side in the same way.",
          "Use this knot's value.",
          "Visit the right side in the same way.",
          "Moving step 3 changes the order: before both sides is preorder, between them is inorder, after both is postorder.",
        ],
        pitfalls: [
          "Forgetting to stop at a missing side, so the calls never end or read from nothing.",
          "Mixing up the orders. In a search tree, only inorder gives sorted values.",
          "Making a new list in every call and joining them, which copies the same values many times.",
          "Very deep trees can use up the call stack. A stack of your own does the same job.",
        ],
        time: "O(n)",
        space: "O(h), the height of the tree",
        trace: {
          caption: "4 on top, 2 on its left with 1 and 3 below it, 5 on its right — the crossed-out are lit",
          values: [1, 2, 3, 4, 5],
          rows: [
            { marks: { 3: "wait", 1: "wait", 0: "light" }, out: [], note: "Go left from 4, left from 2. 1 has no left side: light it." },
            { marks: { 3: "wait", 1: "light" }, out: [0], note: "Back at 2 from the left: light it, and go right." },
            { marks: { 3: "wait", 2: "light" }, out: [0, 1], note: "Light 3. Both sides of 2 are finished, so go up." },
            { marks: { 3: "light" }, out: [0, 1, 2], note: "Back at 4 from the left: light it, and go right." },
            { marks: { 4: "light" }, out: [0, 1, 2, 3], note: "Light 5. Every knot was visited once, in order." },
          ],
        },
        code: DEPTH_FIRST_SOLUTIONS,
      },
      {
        id: "breadth-first",
        title: "Level Order (Breadth First)",
        quest: "The Lantern Tree",
        isUnlocked: (p) => !!(p.breadthFirstUnlocked || p.quest12Solved),
        memory: "A tree of lanterns, lit row by row. I could only reach the ones below a lantern I had lit, so they waited in a line. New ones at the back, every time, and the rows came out right by themselves.",
        idea: "Keep a queue of what is still to visit. Take the one at the front, and put whatever hangs below it at the back. Everything already in line is higher up, so it comes first, and a row is always finished before the next one begins.",
        useWhen: [
          "The answer is about rows: the largest in each, the last in each, or how many there are.",
          "You need the nearest one, such as the leaf closest to the top.",
          "You need the fewest steps between two places, when every step costs the same.",
        ],
        steps: [
          "Put the top one in a queue. If there is no tree, stop.",
          "Count the queue. That many are one whole row.",
          "Take that many from the front, using each value.",
          "For each one, add its left side and then its right side to the back, if they exist.",
          "When the queue is empty, every row is done.",
        ],
        pitfalls: [
          "Counting the queue again while adding to it. Count once, before the row begins.",
          "Adding missing sides to the queue, and then reading a value from nothing.",
          "Using a stack, or adding to the front. That goes deep first.",
          "Removing the front of a plain list, which moves everyone else up each time.",
        ],
        time: "O(n)",
        space: "O(w), the widest row",
        trace: {
          caption: "1 on top, 2 and 3 below it, 4 and 5 below 2 — the crossed-out are lit",
          values: [1, 2, 3, 4, 5],
          rows: [
            { marks: { 0: "light", 1: "line", 2: "line" }, out: [], note: "Light 1. Below it hang 2 and 3: both join the line." },
            { marks: { 1: "light", 2: "line", 3: "line", 4: "line" }, out: [0], note: "Light 2. 4 and 5 go behind 3, not in front of it." },
            { marks: { 2: "light", 3: "line", 4: "line" }, out: [0, 1], note: "Light 3. Nothing below it. The second row is done, and 4 and 5 are the third." },
            { marks: { 3: "light", 4: "line" }, out: [0, 1, 2], note: "Light 4." },
            { marks: { 4: "light" }, out: [0, 1, 2, 3], note: "Light 5. The line is empty, so every row is lit." },
          ],
        },
        code: BREADTH_FIRST_SOLUTIONS,
      },
      { id: "search-tree", quest: "The Nesting Tree", isUnlocked: () => false },
      { id: "common-ancestor", quest: "The Two Paths", isUnlocked: () => false },
      { id: "heap", quest: "The Last Letters", isUnlocked: () => false },
    ],
  },
];
