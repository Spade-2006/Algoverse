/**
 * Dialogue for the Nesting Tree. How the two of them talk is described in
 * mistDialogue.js, and what the Leaves are in arborDialogue.js.
 *
 * The birds say only their numbers. The duck was lost in the Hall of Whispers
 * (whispersDialogue.js), and says nothing at all.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const leaves = (text) => ({ speaker: "Leaves", text });
const bird = (text) => ({ speaker: "Bird", text });
const duck = (text) => ({ speaker: "Duck", text });

export const BRIEFING = [
  hero("This tree's upside down."),
  gm("It is a weeping tree. The branches hang."),
  hero("What's it weeping about?"),
  gm("It has not said. Something in it has been very heavy lately."),
  bird("Forty-seven."),
  hero("Hello! Is that your name?"),
  bird("Forty-SEVEN."),
  gm("It is its number. It is also its address. They nest by number here."),
  leaves("It lost its home."),
  leaves("It lost its COMB."),
  hero("It's a bird. It doesn't have a comb."),
  leaves("Not any more."),
  hero("There's an old campfire over there. Somebody dragged a log right up to it."),
  gm("You can see the old army road from that log. On a clear day."),
  hero("The log's worn smooth. How many clear days did they WAIT for?"),
  gm("The birds are tired. Shall we?"),
];

export const RULES = [
  gm("At every nest, the smaller numbers live on its left side. The larger ones live on its right side."),
  hero("The nest right below it, you mean."),
  gm("I mean everybody. All the way down."),
  hero("So one look at one number, and I know which half to forget about."),
  gm("You have done this before. With stones, in a field. You complained then, too."),
  hero("I only had four looks! I was RIGHT to complain!"),
  gm("You have one look for each row. The nests hide their numbers until you are close, and the birds will not fly back up. It is a matter of pride."),
];

/** Said before a tree begins, by its number. */
export const NEXT_TREE = {
  1: [
    bird("Nineteen. NINETEEN!"),
    hero("They're so happy to be home."),
    gm("That one was complaining about the draught."),
    gm("Three more. This tree is larger, and it was not planted by anyone tidy."),
    hero("It doesn't matter how big it is. I only ever walk down one path."),
  ],
  2: [
    hero("All home! Are we finished?"),
    gm("We would be. But there is one nest too many."),
    hero("Too many eggs?"),
    gm("Too many nests. Something in the next tree has a number, and a nest, and is not a bird."),
    hero("Then I just look for the one that quarrels with the nest above it."),
    gm("Others thought so. It gets along very well with the nest above it."),
    hero("Then how do I KNOW?"),
    gm("Every nest you pass has a say in what may live below it. Do not forget the first one only because you have met a second."),
    gm("If two of them disagree, believe the higher one. It was here first. Walk about as you like, and accuse once."),
  ],
  3: [
    hero("Got you! Nobody down there may be that lar... Is that..."),
    duck("..."),
    hero("Is that THE DUCK?"),
    gm("We do not speak of the duck."),
    hero("It weighs FOUR TONS! It was in the TEMPLE! How did it get up a TREE?"),
    gm("Quickly."),
    hero("Where did it go? It was RIGHT THERE!"),
    leaves("It flew."),
    leaves("It flew."),
    hero("Why do you two only agree when it's something HORRIBLE?"),
    gm("The next tree over. It is dark in there. You will see one nest at a time, so carry what matters with you."),
    hero("Nothing below this, nothing above that. Two numbers."),
    gm("Precisely. One in each hand."),
  ],
};

export const FOUND = [
  duck("..."),
  hero("Don't you dare. Stay. STAY."),
  duck("..."),
  gm("It would like to come down now."),
  hero("It's a STATUE. How do you know what it'd like?"),
  gm("We were in the same room for a long time. One learns."),
  leaves("The old one missed it."),
  leaves("The old one KISSED it."),
  gm("I did not."),
  hero("Look at the tree. It's stopped weeping. It's just a normal tree, holding still."),
  gm("You would weep as well. Four tons."),
  hero("Grandmaster, who sat on that log?"),
  gm("Somebody who thought that everyone comes back along the road they left by."),
  hero("And did they?"),
  gm("Not by the road, no. You should write this down."),
];

export const LESSON = [
  hero("I start at the top. Anything at all may live there. When I go left, nobody may be larger than the nest I just left. When I go right, nobody may be smaller."),
  gm("And the limits from before?"),
  hero("I keep them. Each step only changes ONE of the two. That's what the duck was counting on."),
  duck("..."),
  gm("It counts on very little. Is there another way?"),
  hero("Another... Oh! The roots! Left side, knot, right side. If I read a tree like this in that order, the numbers only ever go UP!"),
  gm("And if one of them goes down?"),
  hero("Duck."),
  gm("Others once called it a Binary Search Tree. They did not mention ducks. It was felt to be a private matter."),
];

export const AWAKE = [
  hero("Three branches! It's nearly more leaves than tree."),
  leaves("Three of us!"),
  leaves("Free of us!"),
  hero("What happens to the duck now?"),
  gm("It stays here. It has a number, and a nest. It is more than most of us have."),
  hero("You're going soft."),
  gm("I am four thousand years old. It would have happened sooner or later."),
  hero("Somebody hung a lantern every year. And somebody sat on a log every year, and watched the wrong road. Were they the same somebody?"),
  gm("North of the big tree there are two trails. They are very old, and nobody has ever followed both."),
  hero("That's not an answer."),
  gm("No. It is where the answer is."),
];

export const AT_REST = [
  duck("..."),
  hero("It moved."),
  gm("It did not move."),
  leaves("It moved."),
  leaves("It moved."),
];

export const lost = (reason, isAccusation) => [
  ...(isAccusation
    ? [bird("EXCUSE me."), hero("Sorry! Sorry. You looked heavy.")]
    : [bird("..."), hero("This isn't your nest, is it?")]),
  gm(reason),
  ...(isAccusation
    ? [gm("The other one heard you, and has moved. Try again, and do apologise.")]
    : [gm("They have all flown out to look for each other. Begin again, from the top.")]),
];
