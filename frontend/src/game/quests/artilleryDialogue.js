/**
 * Dialogue for the Artillery Strike Zones. The Grandmaster's voice is described
 * in mistDialogue.js.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });

export const BRIEFING = [
  hero("You're standing in the middle of a battlefield."),
  gm("I am standing between two craters. It is not the same thing."),
  hero("How do you know the next one won't land on you?"),
  gm("I counted."),
  hero("Who's firing?"),
  gm("No one. Not for a very long time."),
  hero("Then what are they firing at?"),
  gm("They were built to guard this realm. They were told: stop whatever does not belong."),
  hero("And who belongs?"),
  gm("The ones who built them. The ones no one remembers."),
  hero("...So now it's everybody."),
  gm("Yes."),
];

export const RULES = [
  gm("Eight craters. Walk past them once. Each will tell you what it cost. Then the smoke comes, and none of them will tell you again."),
  gm("There was an orchard here. Nine stumps are left. You may carve one number on each."),
  hero("Which number?"),
  gm("The one you will wish you had carved."),
  gm("The engines name where a strike begins, and where it ends. Never what lies between."),
  gm("You will have time to look at two stumps. Then raise the shield. As strong as the strike. No more. No less."),
  hero("This first stump comes before any crater. Nothing has happened here yet."),
  gm("Then you know what to carve."),
];

export const SMOKE = [
  hero("I can't see the craters any more."),
  gm("You will not need them. Or you will, and it is too late."),
];

export const SECOND_PASS = [
  hero("The first one minus... no. The last one minus the one before. Every time."),
  gm("You sound surprised."),
  hero("They named three strikes, and I never went back to the field."),
  gm("Walk it again. Some of this ground has begun to heal. It will give back."),
  hero("So the number can go down?"),
  gm("Does that change what you carve?"),
];

export const HELD = [
  hero("They've stopped."),
  gm("They are listening. Come here."),
];

export const LESSON = [
  hero("Seven strikes. Two looks each. It didn't matter how wide they were."),
  gm("What did you carve?"),
  hero("Not what each crater cost. Everything it had cost so far."),
  gm("And the ground between two stumps?"),
  hero("The later one minus the earlier one. The rest cancels out."),
  gm("The others ran back into the field for every strike."),
  hero("How far did they get?"),
  gm("You walked around them."),
  gm("It was called Prefix Sum. One walk, and then no strike is too wide."),
  hero("And the engines? How do we tell them to stop?"),
  gm("They will stop for anyone who still knows how they counted. Write it down."),
];

export const SILENCE = [
  hero("It's quiet."),
  gm("It has not been quiet here since before I had a name."),
  hero("They recognised us?"),
  gm("They recognised the method. It was their makers' own."),
  hero("So the people are gone. But something they worked out is still here."),
  gm("Now you know what a Codex is for."),
  gm("Beyond that fence is the wall they were guarding. It has never been broken."),
  hero("Let me guess. We need to break it."),
  gm("Gently."),
];

export const AT_REST = [
  hero("What did you count, before I got here?"),
  gm("Everyone who crossed the river."),
  hero("And how many was that?"),
  gm("Up to you?"),
];

export const shieldCracks = (reason) => [gm(reason), gm("The shield cracked. It will not crack twice.")];
export const shieldBreaks = (reason) => [gm(reason), gm("The shield is gone. So is the field you knew. Walk the new one.")];
