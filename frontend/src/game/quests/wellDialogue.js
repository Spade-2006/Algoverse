/**
 * Dialogue for the Well, and the end of the Temple. How the two of them talk is
 * described in mistDialogue.js, and what the Echo is in whispersDialogue.js.
 *
 * By the end the Hero knows who left the army to fetch water. Neither of them
 * ever says it, and nobody should here.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const echo = (text) => ({ speaker: "Echo", text });

/** The altar has just moved aside. */
export const STAIR = [
  hero("The altar MOVED!"),
  echo("The altar moved."),
  hero("There's a stair under it. It goes a long way down."),
  echo("Mind the third step."),
  hero("What's wrong with the third st--"),
  echo("Everybody asks that. On the third step."),
];

export const BRIEFING = [
  hero("We're at the bottom of a well."),
  gm("Yes."),
  hero("There is ONE stair. I was ON it. How are you already down here?"),
  gm("I walked."),
  hero("Down a WELL?"),
  gm("With great care."),
  hero("...It's dry."),
  gm("Yes."),
  hero("When did it dry up?"),
  gm("It did not. It was dry when it was dug. They were very proud of the digging."),
  echo("Hello?"),
  echo("Is there anyone down here?"),
  hero("That's the young voice. It's so much clearer."),
  gm("They called from every statue in that row. Each voice went along the wall until a taller statue stopped it."),
  hero("So what do we do?"),
  gm("For every voice, find who stopped it. Then it can stop calling."),
];

export const RULES = [
  hero("Easy. I stand at the first statue, and look along the row for a taller one. Then I go back for the second--"),
  gm("You may walk the row once."),
  hero("Why once?"),
  gm("The floor is four hundred years old. It will forgive you one time."),
  hero("Then what do I do with the voices I haven't got an answer for?"),
  gm("What did you do with the questions, in the hall of masks?"),
  hero("...Put them on a pile."),
  gm("At each statue you may let it stop the voice on top of the pile. Or you may add its own voice, and walk on."),
  gm("Only a taller statue stops a voice. The same height will not do. They are polite to equals."),
];

/** Said before a row begins, by its number. */
export const NEXT_ROW = {
  1: [
    hero("The last one stopped three voices in a row!"),
    gm("It is a very tall statue. It has been waiting to be useful."),
    hero("And nobody ever stopped its own voice."),
    gm("Some voices are not stopped by anyone. They go up and out, and somebody hears them, or does not."),
    gm("Another row. In this one, some are the same height. They have never discussed it."),
  ],
  2: [
    hero("Have you noticed the pile? The tallest is always at the bottom. It gets smaller all the way up."),
    gm("Why?"),
    hero("Because a taller one would've stopped everything shorter before it got on!"),
    gm("So which voice do you need to look at?"),
    hero("Just the top one. If you can't stop that one, you can't stop any of them."),
    gm("Good. Then you will not miss the light."),
    hero("I walked into that."),
    gm("With great care."),
  ],
  3: [
    echo("It can't be dry."),
    echo("They are all waiting."),
    hero("Grandmaster... are you all right?"),
    gm("It is dusty down here."),
    gm("One more row. It is the longest. They called for quite some time."),
  ],
};

export const ANSWERED = [
  hero("That's all of them. The ones nobody stopped went straight up."),
  echo("There is no water."),
  echo("There was never any water."),
  hero("They came all this way. They went back for the bucket and everything."),
  echo("I can't go back and tell them that."),
  hero("..."),
  hero("So they didn't."),
  gm("No."),
  hero("They weren't running away. They just didn't know how to walk back in with an empty bucket."),
  gm("It is a very small thing, an empty bucket. You would not believe how heavy."),
  hero("..."),
  gm("Write it down. The algorithm, I mean."),
];

export const LESSON = [
  hero("Keep a pile of everyone who's still waiting for an answer. When someone taller comes, they answer everyone shorter on top. Then they join the pile."),
  gm("And whoever is left at the end?"),
  hero("Nobody taller ever came. Minus one."),
  gm("How often did you touch each voice?"),
  hero("Once on, once off. Even that big statue only stopped the ones nobody else had."),
  gm("Others once called it a Monotonic Stack."),
  hero("That is the most BORING name yet."),
  gm("It means that it only ever goes one way."),
  hero("..."),
  hero("Like somebody who went for water."),
  gm("Write, please."),
];

export const ENDING = [
  hero("It's quiet. It's really quiet."),
  gm("It has nothing left to repeat."),
  hero("Is that a cup? Is that one of the cups from the ALTAR?"),
  gm("It was getting very full up there."),
  hero("You carried it all the way down here?"),
  gm("Somebody should bring water to this well. It seemed only fair."),
  hero("Are you going to pour it in?"),
  gm("I had planned to."),
  gm("..."),
  hero("You're drinking it."),
  gm("It is warmer than I expected."),
  hero("..."),
  hero("I had a question. A big one. I think it can wait."),
  gm("You have become very good at waiting."),
  hero("I'll say one thing, though. The tired one kept that place in the line for YEARS."),
  hero("You don't keep a place for somebody you're angry with."),
  gm("..."),
  gm("No. I suppose you do not."),
  gm("That door behind the statues has come open. It has not done that in four hundred years."),
  hero("I can smell leaves."),
  gm("Yes. I should warn you about the leaves."),
  hero("...Go on, then."),
  gm("Later."),
];

export const AT_REST = [
  hero("So is there a side door out of here?"),
  gm("There is always a side door."),
  hero("Can I use it this time?"),
  gm("It is locked."),
];

export const NEXT_DOOR = [
  hero("Roots. Growing right through the doorway. Is there a forest down here?"),
  gm("There is a forest up there. This is how far down it goes."),
  hero("Can we get through?"),
  gm("If you climb. Mind the leaves."),
  hero("What ABOUT the leaves?"),
  gm("I said I should warn you. I did not say about what."),
];

export const lost = (reason) => [gm(reason), gm("Back to the first statue. The floor has agreed to look away.")];
