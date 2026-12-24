/**
 * Dialogue for the Artillery Strike Zones. How the two of them talk is described
 * in mistDialogue.js.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });

export const BRIEFING = [
  hero("Why are you standing in the middle of a battlefield?!"),
  gm("It is quite safe here."),
  hero("There are CRATERS."),
  gm("Yes. And I am between them."),
  hero("Who's even shooting at us?"),
  gm("No one."),
  hero("Well, no one has excellent aim."),
  gm("The engines were built to guard this realm. They were told to stop whatever does not belong."),
  hero("And who belongs?"),
  gm("The ones who built them."),
  hero("Where are they?"),
  gm("Forgotten."),
  hero("So now it just shoots everybody."),
  gm("It is very fair, in that way."),
  hero("Then why hasn't it hit you?"),
  gm("I counted."),
  hero("You counted. That's your whole plan? Counting?"),
  gm("It is about to be yours."),
];

export const RULES = [
  gm("Eight craters. Walk past them once. Each will tell you what it cost."),
  gm("Then the smoke comes, and they stop talking."),
  hero("I know the feeling."),
  gm("There was an orchard here. Nine stumps are left. Carve one number on each."),
  hero("Can I carve a duck?"),
  gm("You may. It will look like a 2."),
  hero("Then what SHOULD I carve?"),
  gm("Whatever you will wish you had carved."),
  hero("That's not an answer."),
  gm("No. It is a warning."),
  gm("Each strike has a beginning and an end. The engines will tell you both, and nothing about the middle."),
  gm("Touch two stumps, and a shield goes up between them. It is as strong as the later number minus the earlier one."),
  hero("And it has to match the strike. What if it's stronger? Just to be safe?"),
  gm("It explodes."),
  hero("WHY would anyone build it like that?"),
  gm("They were very precise people."),
  hero("Fine. This first stump is before any crater, though. Nothing's happened yet."),
  gm("I have already carved it. It says zero. I am rather proud of it."),
];

export const SMOKE = [
  hero("I can't see the craters any more."),
  gm("I did mention the smoke."),
  hero("You did. I'm a little shocked, honestly."),
];

export const SECOND_PASS = [
  hero("The last stump, minus the one just before the strike. It works every time!"),
  gm("You sound surprised."),
  hero("I'm standing in a field being shot at by nobody. I'm allowed to be surprised."),
  gm("Walk it again. Some of this ground has begun to heal. It gives back."),
  hero("So the number can go down?"),
  gm("Does that change what you carve?"),
  hero("...No?"),
  gm("Then why do you look worried?"),
  hero("This is just my face now."),
];

export const HELD = [
  hero("They stopped. Did we win?"),
  gm("They are reloading."),
  hero("WHAT?"),
  gm("Slowly. Come here."),
];

export const LESSON = [
  hero("Seven strikes, two stumps each. It didn't matter how wide they were."),
  gm("And what did you carve?"),
  hero("Not what each crater cost. Everything it had cost so far."),
  gm("And the ground between two stumps?"),
  hero("The later one minus the earlier one. Everything before that cancels out."),
  gm("The others ran back into the field, to count again. For every strike."),
  hero("How far did they get?"),
  gm("You have been stepping around them."),
  hero("I thought those were ROCKS."),
  gm("Some are."),
  gm("Others once called it Prefix Sum."),
  hero("And how do we get the engines to stop?"),
  gm("They will stop for anyone who still counts the way their makers did."),
  hero("So I write it down."),
  gm("Before they finish reloading."),
];

export const SILENCE = [
  hero("It's... quiet."),
  gm("It has not been quiet here for three hundred years."),
  hero("What do we do now?"),
  gm("Enjoy it."),
  hero("..."),
  gm("That is enough."),
  hero("They stopped because they recognised us?"),
  gm("They recognised the method. It belonged to their makers."),
  hero("So the people are gone, but something they worked out is still here."),
  gm("Now you know why I make you write things down."),
  hero("I thought you just enjoyed watching me type."),
  gm("That too."),
  gm("The gate at the end of the road has opened. Beyond it is the wall these engines were guarding."),
  hero("A wall. That was guarded by cannons. That shoot everyone."),
  gm("It has never been broken."),
  hero("And you want me to break it."),
  gm("Gently."),
];

export const AT_REST = [
  hero("What did you count, before I got here?"),
  gm("Everyone who crossed the river."),
  hero("How many was that?"),
  gm("Including you?"),
  hero("Yes."),
  gm("One."),
];

export const shieldCracks = (reason) => [gm(reason), gm("The shield cracked. It will not crack twice.")];
export const shieldBreaks = (reason) => [gm(reason), gm("The shield is gone. So is the field you knew. Walk the new one.")];
