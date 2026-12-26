/**
 * Rules for the Hall of Last Words (Temple of Echoes, Quest 8).
 *
 * Masks argue, one word at a time. A question waits on the pile. An answer
 * belongs to the last question still waiting, which is the one on top. The
 * argument is broken if an answer does not fit that question, if nobody asked, or
 * if someone is still waiting when it falls silent.
 *
 * Only the current word is ever shown, so the pile has to be kept properly.
 */
import { neverTwice } from "./fresh.js";

export const KIND_COUNT = 4;
const MAX_DEPTH = 5;
const EARLIEST_FAULT = 3; // answers that must fit before one does not

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const question = (kind) => ({ kind, isAnswer: false });
const answer = (kind) => ({ kind, isAnswer: true });

/** An argument in which everyone is answered. */
function soundArgument(pairs) {
  const words = [];
  const pile = [];
  let asked = 0;
  while (asked < pairs || pile.length > 0) {
    const canAsk = asked < pairs && pile.length < MAX_DEPTH;
    if (canAsk && (pile.length === 0 || Math.random() < 0.58)) {
      // Never the same question twice in a row on the pile: it would hide a mistake
      let kind = randomInt(0, KIND_COUNT - 1);
      if (kind === pile.at(-1)) kind = (kind + 1) % KIND_COUNT;
      pile.push(kind);
      words.push(question(kind));
      asked++;
    } else {
      words.push(answer(pile.pop()));
    }
  }
  return words;
}

/** One answer fits an earlier question that is still waiting, but not the last. */
function crossedArgument(pairs) {
  for (;;) {
    const words = soundArgument(pairs);
    const pile = [];
    const places = [];
    let answers = 0;
    words.forEach(({ kind, isAnswer }, i) => {
      if (!isAnswer) {
        pile.push(kind);
        return;
      }
      const deeper = pile.filter((waiting) => waiting !== kind);
      if (answers >= EARLIEST_FAULT && deeper.length > 0) places.push({ i, kind: deeper.at(-1) });
      answers++;
      pile.pop();
    });
    if (places.length === 0) continue;
    const { i, kind } = places[randomInt(0, places.length - 1)];
    return words.with(i, answer(kind));
  }
}

const ARGUMENTS = {
  sound: soundArgument,
  crossed: crossedArgument,
  // Asked between two arguments, so nobody ever comes back to it
  waiting: (pairs) => [...soundArgument(pairs - 3), question(randomInt(0, KIND_COUNT - 1)), ...soundArgument(3)],
  // An answer to a question nobody asked
  unasked: (pairs) => [...soundArgument(pairs - 2), answer(randomInt(0, KIND_COUNT - 1)), ...soundArgument(2)],
};

const STAGES = [
  { pairs: 4, isDark: false, faults: ["sound"] },
  { pairs: 6, isDark: false, faults: ["crossed"] },
  { pairs: 7, isDark: true, faults: ["waiting"] },
  { pairs: 8, isDark: true, faults: ["sound", "crossed", "waiting", "unasked"] },
];
export const STAGE_COUNT = STAGES.length;

export const createArgument = neverTwice((stage) => {
  const { pairs, isDark, faults } = STAGES[stage];
  const fault = faults[randomInt(0, faults.length - 1)];
  return {
    stage,
    isDark,                // only the top of the pile can be seen
    words: ARGUMENTS[fault](pairs),
    index: 0,
    pile: [],
    phase: "arguing",      // "arguing" | "settled" | "lost"
    slip: null,
  };
});

/** The word being spoken, or null once they have fallen silent. */
export const currentWord = ({ words, index }) => words[index] ?? null;

const fitsTop = ({ pile }, word) => pile.length > 0 && pile.at(-1) === word.kind;
const lose = (state, slip) => ({ ...state, phase: "lost", slip });
const settle = (state) => ({ ...state, phase: "settled" });

/** Puts the current word on the pile, to wait for its answer. */
export function put(state) {
  const word = currentWord(state);
  if (state.phase !== "arguing" || !word) return state;
  if (word.isAnswer) return lose(state, "put-answer");
  return { ...state, pile: [...state.pile, word.kind], index: state.index + 1 };
}

/** Lets the current word answer the question on top, and takes that one off. */
export function take(state) {
  const word = currentWord(state);
  if (state.phase !== "arguing" || !word) return state;
  if (!word.isAnswer) return lose(state, "take-question");
  if (state.pile.length === 0) return lose(state, "nobody-asked");
  if (!fitsTop(state, word)) return lose(state, "wrong-answer");
  return { ...state, pile: state.pile.slice(0, -1), index: state.index + 1 };
}

/** Says that the argument is broken, at this word or in this silence. */
export function stop(state) {
  if (state.phase !== "arguing") return state;
  const word = currentWord(state);
  if (!word) return state.pile.length > 0 ? settle(state) : lose(state, "all-answered");
  if (!word.isAnswer) return lose(state, "only-asking");
  return fitsTop(state, word) ? lose(state, "it-fits") : settle(state);
}

/** Says, once they are silent, that everyone was answered. */
export function agree(state) {
  if (state.phase !== "arguing" || currentWord(state)) return state;
  return state.pile.length === 0 ? settle(state) : lose(state, "still-waiting");
}

const MISTAKES = {
  "put-answer": "That was an answer, and you put it on the pile. Now it is waiting for someone to answer the answer.",
  "take-question": "That was a question. You used it to answer another question. It is very common, but it is not an answer.",
  "nobody-asked": "The pile was empty. That was an answer to nobody.",
  "wrong-answer": "That answers someone, but not the one on top. The last to ask must be answered first.",
  "all-answered": "The pile is empty. Everyone was answered. You are the only one still arguing.",
  "only-asking": "That was only a question. No one is wrong for asking. Put it on the pile.",
  "it-fits": "That was a perfectly good answer to the one on top. They are quite offended.",
  "still-waiting": "Someone is still on the pile. They asked, and no one ever answered them.",
};
export const explainMistake = ({ slip }) => MISTAKES[slip];
