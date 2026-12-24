/**
 * Dialogue for the Last Letters, and the end of the Arbor. How the two of them talk is
 * described in mistDialogue.js, and what the Leaves are in arborDialogue.js.
 *
 * Every letter begins the same way, and none was sent. The one at the bottom is in
 * another hand. The Hero understands who both of them are, and never says it.
 * When the two Leaves agree, it is true.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const leaves = (text) => ({ speaker: "Leaves", text });

export const BRIEFING = [
  leaves("Dear somebody. I only went for water."),
  leaves("Dear somebody. I only want an OTTER."),
  hero("The letters! The whole tree's full of them! There must be hundreds!"),
  gm("Three thousand, nine hundred and eleven."),
  hero("That's very exact."),
  gm("It is a very exact tree."),
  hero("And they ALL start with \"I only went for water\"?"),
  gm("It is difficult to know how to begin."),
  hero("Why were none of them sent?"),
  gm("There was some trouble about a stamp."),
  hero("For four thousand YEARS?"),
  gm("It was a great deal of trouble."),
  hero("Right. That's it. We're sending them. Who do we give them to?"),
  leaves("We pass things on."),
  leaves("We pass KINGS on."),
  hero("...Not THEM."),
  gm("The letters are sealed. They can only get the envelopes wrong."),
];

export const RULES = [
  gm("Each has a number, for how much it matters. The most urgent goes first."),
  hero("Not the one that's been waiting longest? The spirits in the Waiting Hall would go mad."),
  gm("They would riot. Do not mention it to them."),
  hero("What's a ninety-nine?"),
  gm("\"I am sorry.\""),
  hero("And a ten?"),
  gm("The weather."),
  gm("No letter hangs below one that matters less. So the most urgent is always on top. When it leaves, the last letter is put in its place."),
  hero("But the last one's hardly urgent at all!"),
  gm("No. So it sinks. Two hang below it. Let it change places with the MORE urgent of the two, and again, until it is where it belongs."),
];

/** Said before a tree begins, by its number. */
export const NEXT_TREE = {
  1: [
    leaves("It's off! It's off!"),
    leaves("It's a COUGH! It's a COUGH!"),
    hero("Every time one goes, I only move ONE letter. The rest just hang there."),
    gm("They are not in order. They are only not wrong."),
    hero("That's the laziest thing you've ever taught me."),
    gm("Thank you."),
  ],
  2: [
    hero("Something just fell on my head."),
    gm("A letter. More of them keep falling in."),
    hero("From WHERE? Who's still WRITING them?"),
    gm("..."),
    hero("Is that ink on your sleeve?"),
    gm("It is getting dark. A new letter lands at the bottom, where there is room. If it matters more than the one above it, they change places."),
    hero("So the last one sinks, and the new one rises."),
    gm("You will see one letter, and its neighbours. It is all that you need."),
  ],
  3: [
    hero("There's one in here that's marked with a ONE."),
    gm("Is there."),
    hero("It's right at the bottom. I don't think it's EVER been on top."),
    gm("Somebody must have thought that there was no hurry."),
    hero("What matters LESS than the weather?"),
    leaves("We know."),
    leaves("We know."),
    hero("...You two agree?"),
    gm("The next one is falling in. Mind your head."),
  ],
};

export const FOUND = [
  hero("They're going! They're ALL going! Look at them go!"),
  leaves("Dear somebody. I only went for water."),
  leaves("Dear somebody. I only went for water."),
  hero("They got it RIGHT."),
  gm("They have had a long time to practise."),
  hero("That's everything. No, wait. There's one left, at the bottom. It's the ONE."),
  gm("Then we are nearly finished."),
  hero("Grandmaster, this isn't the same handwriting."),
  gm("..."),
  hero("All the others lean over, like they're in a rush. This one's really neat. Somebody ELSE put this here."),
  gm("..."),
  hero("Don't you want to open it?"),
  gm("Write down how the tree works first."),
  hero("You're stalling."),
  gm("I am teaching. From a distance they look alike."),
];

export const LESSON = [
  hero("The most urgent one's always on top. If it leaves, the last one takes its place and sinks, and always swaps with the bigger of the two below."),
  gm("And a new one?"),
  hero("Goes in at the bottom, and climbs until somebody more important is above it."),
  gm("How many times can it climb?"),
  hero("Once for every row. And four thousand letters make... twelve rows! That's ALL?"),
  gm("That is all. And what can the tree not tell you?"),
  hero("Anything else! It only knows what's on top. If you want the one at the bottom, you have to go through everything."),
  gm("Yes. It is a very good way to send letters. It is a very poor way to receive one."),
  hero("..."),
  gm("Others once called it a Heap."),
  hero("After all THAT? A HEAP?"),
  gm("They were tired."),
];

export const ENDING = [
  leaves("Five branches!"),
  leaves("ALIVE branches!"),
  hero("It's all green. The whole tree! It's awake!"),
  gm("You may give me that letter now."),
  hero("Do you want me to go and stand somewhere else?"),
  gm("You would only listen from behind the tree."),
  hero("I'd listen QUIETLY from behind the tree."),
  gm("..."),
  gm("\"I kept your place. Come when you like.\""),
  hero("..."),
  hero("Is that all it says?"),
  gm("That is all it says."),
  hero("And they marked it with a one. No hurry. So it went straight to the bottom, under all the sorries, and nobody ever saw it."),
  gm("It seems that somebody only ever looked at the top."),
  hero("How old is it?"),
  gm("It does not say."),
  hero("Then it isn't late! It says come when you LIKE! You can't be late for that!"),
  hero("I mean, they can't. Whoever it was for."),
  gm("Whoever it was for."),
  leaves("The old one is smiling."),
  leaves("The old one is smiling."),
  gm("I have something in my eye. I believe it is one of you."),
  hero("You're folding it very carefully."),
  gm("It has been folded only once. It would be a pity to spoil it."),
  gm("What is the date?"),
  hero("The DATE? I've been down a WELL! Why?"),
  gm("It goes at the top. When one writes back."),
  hero("..."),
  hero("Have you even got a stamp?"),
  gm("I have had one for some time."),
];

export const AT_REST = [
  hero("How's the letter going?"),
  gm("I have the date."),
  hero("That's ALL?"),
  gm("It is a very good date."),
  hero("And where did all the OTHER letters go?"),
  gm("North. When a letter has no address, it goes to the Paper Isles. Some have caught in the bushes on the way, past the two trails."),
  leaves("Dear somebody."),
  leaves("Dear somebody."),
];

export const lost = (reason) => [
  gm(reason),
  leaves("It sent the weather first."),
  leaves("It sent the FEATHER first."),
  gm("They have all been hung up again. Begin with the one on top."),
];
