const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });

/** How many mistakes can be taken back before a round starts over. */
export const CHANCES = 3;

// By how many more mistakes can be taken back after this one
const FORGIVEN = [
  [
    [gm("My eyes are open now. The next one counts.")],
    [gm("That was the last thing I did not see."), hero("And the next one?"), gm("I shall see it very well.")],
    [hero("How many of those do I have left?"), gm("You have just had it.")],
  ],
  [
    [hero("That one didn't happen EITHER?"), gm("It is getting crowded, where things do not happen. There is room for one more.")],
    [gm("I have something in my eye. It can stay there for one more.")],
    [hero("My hand SLIPPED."), gm("It may slip once more. Then we shall have to talk about your hand.")],
  ],
  [
    [gm("I was looking at something else. I can do that two more times.")],
    [hero("Can I take that back?"), gm("Take what back? I saw nothing. Twice more, I shall see nothing.")],
    [gm("That did not happen. Two more things may not happen.")],
  ],
];

let told = 0;

/** What is said once a mistake has been explained and taken back. */
export function forgive(chancesLeft) {
  const variants = FORGIVEN[chancesLeft];
  return variants[told++ % variants.length];
}
