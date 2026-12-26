const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });

const WORDS = [
  [gm("And it is not the same one. It never is, once somebody has seen it.")],
  [hero("I remember the answer NOW!"), gm("Good. This one has a different answer.")],
  [gm("This is a new one. The old one was embarrassed, and left.")],
  [hero("Can I have the same one again?"), gm("No. You would only remember it. I want you to understand it.")],
  [gm("Everything has moved. Only the way to do it has stayed where it was.")],
  [hero("Hey! These are all DIFFERENT!"), gm("They were getting used to you.")],
];

let told = 0;

/** What is said when a lost round is followed by another puzzle. */
export const freshStart = () => WORDS[told++ % WORDS.length];
