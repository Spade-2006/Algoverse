/**
 * Dialogue for the Lantern Tree. How the two of them talk is described in
 * mistDialogue.js, and what the Leaves are in arborDialogue.js.
 *
 * The Lanterns are polite, vain, and easily offended. They learned their manners
 * in the Waiting Hall.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const leaves = (text) => ({ speaker: "Leaves", text });
const lanterns = (text) => ({ speaker: "Lanterns", text });

export const BRIEFING = [
  lanterns("Please take a number."),
  hero("Oh no."),
  gm("They used to hang in the Waiting Hall. It made an impression on them."),
  hero("They've already GOT numbers. That one says 71."),
  gm("That is how bright it is. Or how bright it says it is."),
  lanterns("Seventy-ONE."),
  hero("Does it matter which one's the brightest?"),
  gm("To them, very much. To you, not yet."),
  leaves("It asked who is the lightest."),
  leaves("It asked who is the POLITEST."),
  lanterns("We are."),
  hero("Who hangs this many lanterns in the middle of a forest?"),
  gm("Somebody hung one for every year."),
  hero("Every year of what?"),
  gm("Shall we begin at the top?"),
];

export const RULES = [
  gm("They are lit row by row. The top row, then the one below it, each from left to right."),
  hero("Easy. I'll just look at the row and..."),
  gm("You cannot reach a lantern until the one above it is lit and lets it down to you."),
  hero("So when I light one, I get the two below it. But I can't light THOSE yet, because the row isn't finished."),
  gm("Then they will have to wait. They are good at it. They will tell you so."),
  gm("Take the left one or the right one, and put it at the front of the line or at the back. Then light whoever is next."),
  hero("And if I get the line wrong?"),
  lanterns("We shall go out."),
  hero("You're all already out."),
  lanterns("We shall go out PERSONALLY."),
];

/** Said before a tree begins, by its number. */
export const NEXT_TREE = {
  1: [
    hero("Whoever's new goes behind everybody who's already waiting. And the row comes out right by itself!"),
    gm("The ones already waiting hang higher. So they must come first."),
    hero("In the roots I went all the way down before I came back up. Here I'm not allowed to."),
    gm("Yes. The roots are deep. The lanterns are wide. The tree is the same."),
    gm("Some of the next ones have only one below them. They would rather you did not mention it."),
  ],
  2: [
    lanterns("The service has improved."),
    hero("Thank you!"),
    lanterns("It was a low branch."),
    gm("Now the wind has got up. You will see only the lantern you have just lit, and what hangs from it."),
    hero("But then I can't see the rows any more!"),
    gm("Did you use them, the last time?"),
    hero("I just... no. I only looked at the line."),
  ],
  3: [
    leaves("It lit up nine!"),
    leaves("It ate up nine!"),
    hero("I did not eat ANY lanterns."),
    lanterns("One of us is missing."),
    hero("WHAT?"),
    lanterns("That was a joke. We have been working on it since the Waiting Hall."),
    gm("The last tree, and the largest. Do not laugh. It only encourages them."),
  ],
};

export const LIT = [
  hero("They're all lit! Row under row under row. You can see the path from here. You can see it all the way back to the well!"),
  gm("That is what they are for."),
  hero("So somebody could find the way back?"),
  gm("So that somebody would know they were expected."),
  hero("One for every year. And every year, somebody came up out of that well with an empty bucket, and saw one more light."),
  gm("..."),
  hero("Grandmaster? Do you have something in your eye?"),
  gm("Smoke."),
  lanterns("We do not smoke."),
  gm("You should write this down."),
];

export const LESSON = [
  hero("Take the one at the front. Light it. Whatever hangs below it goes to the back. Do that until the line's empty."),
  gm("Now they would like to know who is the brightest. In each row."),
  lanterns("At last."),
  hero("But the line doesn't say where a row ends. It's just a line."),
  gm("When you have finished a row, who is standing in the line?"),
  hero("Everyone they let down. So... the whole next row. And nobody else!"),
  gm("So?"),
  hero("So I count the line BEFORE I start. That many lanterns is one row!"),
  gm("Precisely. Others once called it Breadth First. Or Level Order, if they were tidy."),
  hero("It's the Waiting Hall again. It's just a queue, going down a tree!"),
  gm("I did say it was a very orderly line."),
];

export const AWAKE = [
  lanterns("There has been a result."),
  hero("Oh good. Who won?"),
  lanterns("One of us in every row. The others are being very brave about it."),
  hero("Look, the big tree! That's two branches!"),
  leaves("Two branches!"),
  leaves("Blue lunches!"),
  hero("Grandmaster, who hung the lanterns?"),
  gm("Somebody who waited."),
  hero("You said the one with the bucket went away. So the one who waited is somebody ELSE."),
  gm("Did I say that?"),
  leaves("There were two of them."),
  leaves("There were two of them."),
  hero("...They both said the same thing. They NEVER say the same thing."),
  gm("It is getting late. Mind the birds on the west side. They nest by number, and one of them is not a bird."),
];

export const AT_REST = [
  lanterns("Your visit is important to us."),
  hero("Is it?"),
  lanterns("You are ninth in line."),
  gm("I am eighth. I would not wait up."),
];

export const lost = (reason) => [
  lanterns("Well. REALLY."),
  gm(reason),
  hero("They've all gone out!"),
  gm("In sympathy. Begin again at the top. They will pretend it never happened, for now."),
];
