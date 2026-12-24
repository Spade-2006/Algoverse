/**
 * Dialogue for Verdant Arbor and its first quest, the Root Maze. How the two of
 * them talk is described in mistDialogue.js.
 *
 * The Leaves are the voice of the forest. The Echo repeated things exactly; the
 * Leaves pass everything on, and each one gets it slightly wrong. What they say
 * about the traveller has a true part in it somewhere.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const leaves = (text) => ({ speaker: "Leaves", text });

export const ARRIVAL = [
  hero("Sky! Actual sky!"),
  leaves("Somebody came up."),
  leaves("Somebody threw up?"),
  leaves("Somebody threw a CUP."),
  hero("...Who's there?"),
  leaves("It wants to know who's bare."),
  leaves("WE'RE not bare. The big one is bare."),
  hero("Is that the leaves? Are the leaves TALKING?"),
  leaves("It says it is good at walking."),
];

export const BRIEFING = [
  gm("You have met the leaves."),
  hero("You were going to warn me about them!"),
  gm("I am warning you now. Do not tell them anything."),
  leaves("The old one is warming a cow."),
  hero("How did you get up here before me? No. Don't. You walked."),
  gm("I took the roots. They go everywhere, if you know which ones."),
  hero("Why is that big tree bare? Everything else is so green."),
  gm("It is asleep. Its roots have been dark for a long time, and it does not know which way is up."),
  hero("So we wake it."),
  gm("We leave a light at every knot, where a root forks or ends. It will do the rest."),
  hero("There's a bucket here. By the first knot."),
  gm("Is there."),
  hero("It's old. But look, somebody's mended the handle. Four, five... it's been mended a LOT of times."),
  gm("People ought to look after their buckets."),
  leaves("Somebody forgot it once."),
  leaves("Somebody never forgot it again."),
];

export const RULES = [
  gm("The tree reads its lights from left to right. Light them in that order, or it will wake up confused."),
  hero("So I start with the one furthest to the left."),
  gm("Yes. You will have to go and find it."),
  hero("And if I go down the wrong root?"),
  gm("The lamp lasts for one way in, and one way out, of each root. Not for a second visit."),
  hero("What happens if I go in twice?"),
  gm("You will be somewhere under a forest, with no light, and the leaves will tell everyone."),
  gm("Go down on the left side or the right side. Come back up. Light the knot you stand at, when its turn has come."),
];

/** Said before a maze begins, by its number. */
export const NEXT_MAZE = {
  1: [
    hero("When I came back up from the left, the knot I came back to was always the next one!"),
    gm("Everything on the left side comes before it. Everything on the right side comes after."),
    hero("And that goes for every knot? Even the little ones?"),
    gm("A small knot does not know that it is small. It does the same thing as the big one."),
    gm("Some of the next ones have only one side. Do not let it upset you."),
  ],
  2: [
    leaves("It lit eight lights!"),
    leaves("It bit eight KNIGHTS!"),
    hero("Can we do the next one somewhere quieter?"),
    gm("We can do it somewhere darker. You will see only the knot you stand at."),
    hero("Then how do I know where I've already been?"),
    gm("You know where you came back from."),
    hero("If I came down, I go left. If I came back from the left, I light it and go right. If I came back from the right..."),
    gm("Then you are finished there, and you go up. You need not remember anything else."),
  ],
  3: [
    hero("Which way is out?"),
    gm("Up."),
    hero("Which way is up?"),
    gm("Out."),
    hero("..."),
    gm("One more. These are the oldest roots. They were here before the well was dug."),
    hero("Then whoever climbed out of the well came through HERE."),
    gm("It is the only way up. Mind your head."),
  ],
};

export const LIT = [
  hero("That's all of them. Look! It goes all the way across, left to right!"),
  leaves("The big one moved."),
  leaves("The big one MOOED."),
  hero("Did you see that? One of its branches just..."),
  gm("Yes."),
  hero("Grandmaster. Somebody came out of that well with an empty bucket, and sat down right here."),
  gm("What makes you say that?"),
  hero("There's a dent."),
  gm("It could be anyone's dent."),
  leaves("It came back every year."),
  leaves("It came back every EAR."),
  gm("You should write down what you did. Quietly, if you can."),
];

export const LESSON = [
  hero("Do the left side. Do this knot. Do the right side. And doing a side means exactly the same thing, one knot further down."),
  gm("So how do you explain the whole maze?"),
  hero("I explain one knot. Then I say: 'and the rest is like that.'"),
  gm("And where does it stop?"),
  hero("Where there's no root. Then there's nothing to do, so I do nothing, and go back up."),
  gm("That is the most important part. People forget it, and they are never seen again."),
  hero("Because they just keep going down?"),
  gm("Others once called it a Traversal. Depth First."),
  hero("Deep first, wide later. I like it."),
  leaves("It says it is a mole."),
];

export const AWAKE = [
  hero("There are leaves on the big tree! On one branch, anyway."),
  leaves("Cousins!"),
  leaves("Dozens!"),
  gm("One root system awake. It has five."),
  hero("So who mends a bucket every year, and never takes it anywhere?"),
  gm("Somebody who would like to be ready."),
  hero("Ready for what?"),
  gm("To take it back."),
  hero("..."),
  leaves("The brambles are leaving."),
  leaves("The brambles are WEAVING."),
  gm("They are pulling back, across the way. Do not thank them. They only come closer."),
];

export const AT_REST = [
  hero("Do the leaves ever get anything right?"),
  gm("Once. It was autumn. They were mortified."),
  leaves("The old one says we are fortified."),
];

/** What the leaves say at each closed path. */
export const BRAMBLES = {
  lantern: [
    hero("Thorns. Is there a light behind them?"),
    leaves("There are lanterns."),
    leaves("There are LAMB TURNS."),
    hero("I'll come back later."),
  ],
  nest: [
    leaves("Something is sitting in the wrong nest."),
    hero("What kind of something?"),
    leaves("A heavy something."),
    leaves("A heavenly something."),
  ],
  paths: [
    leaves("Two came this way."),
    leaves("Nine came this way. And a horse."),
    hero("Together?"),
    leaves("Never."),
    hero("...You didn't get that one wrong, did you?"),
  ],
  letters: [
    leaves("Dear somebody."),
    leaves("DEER somebody."),
    hero("Is someone reading letters in there?"),
    leaves("Nobody is. That is the trouble with them."),
  ],
};

export const lost = (reason) => [gm(reason), leaves("It got lost."), leaves("It got FROST."), gm("The lamp is full again. Pretend you did not hear them.")];
