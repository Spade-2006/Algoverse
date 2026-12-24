/**
 * Reference solutions for the cheapest climb. The Ancient Codex shows them only after the
 * player has passed the trial. DO NOT import from the registry.
 */
export const STEP_TABLE_SOLUTIONS = {
  javascript: `function fewestHonks(geese) {
    let below = 0; // the fewest geese on the way to one step below
    let twoBelow = 0; // and to two steps below
    for (const count of geese) {
        const here = Math.min(below, twoBelow) + count;
        twoBelow = below;
        below = here;
    }
    return Math.min(below, twoBelow);
}`,

  python: `def fewestHonks(geese):
    below = 0  # the fewest geese on the way to one step below
    two_below = 0  # and to two steps below
    for count in geese:
        below, two_below = min(below, two_below) + count, below
    return min(below, two_below)`,

  cpp: `int fewestHonks(vector<int> geese) {
    int below = 0;    // the fewest geese on the way to one step below
    int twoBelow = 0; // and to two steps below
    for (int count : geese) {
        int here = min(below, twoBelow) + count;
        twoBelow = below;
        below = here;
    }
    return min(below, twoBelow);
}`,

  java: `static int fewestHonks(int[] geese) {
    int below = 0;    // the fewest geese on the way to one step below
    int twoBelow = 0; // and to two steps below
    for (int count : geese) {
        int here = Math.min(below, twoBelow) + count;
        twoBelow = below;
        below = here;
    }
    return Math.min(below, twoBelow);
}`,
};
