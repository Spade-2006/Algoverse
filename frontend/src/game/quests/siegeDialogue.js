/**
 * Dialogue for the Titan-Breaker Siege. How the two of them talk is described in
 * mistDialogue.js.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });

export const BRIEFING = [
  hero("That's a very big wall."),
  gm("That is a very big catapult."),
  hero("...Okay, I like this one already."),
  gm("It is called the Titan-Breaker."),
  hero("How many titans has it broken?"),
  gm("None."),
  hero("None?!"),
  gm("They heard the name, and did not come."),
  hero("Fine. Full power, one shot, done. Stand back."),
  gm("And what is behind the wall?"),
  hero("I don't know. What IS behind the wall?"),
  gm("Something that would not enjoy having a wall thrown at it."),
  hero("You could have opened with that."),
  gm("You had already picked up a boulder. You looked happy."),
];

export const RULES = [
  gm("The stones fall in order, from the left. Each shot takes as many as its strength can carry."),
  gm("It takes a stone whole, or it leaves it for the next shot."),
  hero("So if I set it too weak, I run out of shots."),
  gm("And too strong, and we are both sorry."),
  gm("Find the weakest strength that still does it. No other will open the wall."),
  hero("There are sixteen strengths. I'll just try them all."),
  gm("The rope will survive four tests."),
  hero("Four. Out of sixteen."),
  gm("Precisely."),
  hero("Why does this feel familiar?"),
  gm("I cannot imagine."),
  gm("At sixteen it always breaks in time. For the rest, aim, and load every shot yourself. Fill the cup until the next stone does not fit. Then throw."),
  hero("Can't the catapult load itself?"),
  gm("It is a catapult."),
];

export const SECOND_WALL = [
  hero("It worked! The wall is... why is there another wall?"),
  gm("It is the same wall. It is thicker than it looks."),
  hero("And I can't read the weights on this side."),
  gm("The makers did not label the back. No one was meant to get this far."),
  hero("Then how do I load it?"),
  gm("You do not. The catapult has been watching you. It will load itself, and tell you whether a strength is enough."),
  hero("You said it was just a catapult!"),
  gm("It is a quick learner."),
  gm("Sixty-four strengths. Six tests."),
  hero("At least tell me how heavy the stones are."),
  gm("Does it matter?"),
];

export const LOOSENED = [
  hero("Nothing fell on anything! Did you SEE that?"),
  gm("I had my eyes closed."),
  hero("You didn't think I could do it?"),
  gm("I have seen the others do it."),
  gm("Come here. The stones are loose, but they are waiting."),
];

export const LESSON = [
  hero("I never worked the answer out. I just kept asking, 'Is this one enough?'"),
  gm("And when it was?"),
  hero("Then everything stronger was enough too. So I threw all of that away."),
  gm("And when it was not?"),
  hero("Everything weaker was useless. I threw that away instead."),
  hero("Hang on. This is the fifteen stones. This is the FIRST thing you made me do!"),
  gm("Is it?"),
  hero("There was no list this time. I was searching through answers that didn't even exist yet."),
  gm("Others once called it Binary Search on the Answer."),
  hero("They really ran out of names, didn't they?"),
  gm("It had been a long war."),
  gm("Write it down. The wall is listening."),
  hero("The wall can listen?"),
  gm("You have been shouting at it all afternoon."),
];

export const OPENED = [
  hero("It just... sat down."),
  gm("It has been standing for a very long time."),
  hero("Same, honestly."),
  gm("Go and see what it was keeping."),
];

export const NAMES = [
  hero("You were just back there. How do you keep DOING that?"),
  gm("I walked."),
  hero("Of course you did."),
  hero("So what is it? Treasure? A weapon?"),
  gm("A list."),
  hero("We besieged a LIST?"),
  gm("Read it."),
  hero("They're names. 'She who first halved the stones.' 'He who kept the running count.'"),
  hero("These are the people who built this place. All the methods... somebody had to think of them."),
  gm("The mist takes what no one remembers. So they wrote it down, and put a wall around it."),
  hero("And cannons."),
  gm("They were very precise people."),
  hero("There's a gap here. One name's been worn away."),
  gm("Has it."),
  hero("It says, 'Grand...' and then nothing."),
  gm("It must have been a long name."),
  hero("..."),
  hero("You know, I'm going to find out what it was."),
  gm("I would like that."),
  gm("The last row is not a list of makers. It is an army. They marched north, to hold back the mist."),
  hero("Did they win?"),
  gm("They are still standing in line."),
];

export const AT_REST = [
  hero("Is this one your name? 'Bartholomew the Damp'?"),
  gm("No."),
  hero("You answered that very fast."),
  gm("I knew Bartholomew."),
];

export const misloaded = (reason) => [gm(reason), gm("Try again. Quietly, so the wall does not hear.")];
export const lostLoad = (reason) => [gm(reason), gm("The rope has snapped. It does that when it is embarrassed for someone. Here is a new wall.")];
export const misfired = (reason) => [gm(reason), gm("The makers planned for this. The wall has rebuilt itself. Differently.")];
