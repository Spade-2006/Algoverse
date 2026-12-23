/**
 * Answer checking shared by the backend and the browser's offline fallback.
 * Answers are checked against the problem statement rather than one stored
 * value, because some inputs have several correct answers.
 */

const isInt = (v) => typeof v === "number" && Number.isInteger(v);

const VERIFIERS = {
  "binary-search": ({ arr, target }, received) => {
    if (!isInt(received)) return false;
    return received === -1 ? !arr.includes(target) : arr[received] === target;
  },

  "two-pointers": ({ frequencies, target }, received) => {
    if (!Array.isArray(received)) return false;

    if (received.length === 0) {
      return !frequencies.some((a, i) => frequencies.slice(i + 1).some((b) => a + b === target));
    }

    if (received.length !== 2 || !received.every(isInt)) return false;
    const [a, b] = received;
    if (a + b !== target) return false;

    // Both values must come from different positions in the input.
    const rest = [...frequencies];
    const firstIndex = rest.indexOf(a);
    if (firstIndex === -1) return false;
    rest.splice(firstIndex, 1);
    return rest.includes(b);
  },
};

export function isCorrectAnswer(challengeId, input, received) {
  const verify = VERIFIERS[challengeId];
  return verify ? verify(input, received) : false;
}
