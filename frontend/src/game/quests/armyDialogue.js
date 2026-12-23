/**
 * Dialogue for the Fallen Army, and the end of the Plains. How the two of them
 * talk is described in mistDialogue.js.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });

export const BRIEFING = [
  hero("Are those... people?"),
  gm("They were. Now they are mostly habit."),
  hero("How long have they been standing here?"),
  gm("They were told to hold the line until relieved."),
  hero("And nobody relieved them?"),
  gm("There was some confusion about whose turn it was."),
  hero("That's the worst thing you've ever told me."),
  gm("The mist is directly behind them."),
  hero("Okay. THAT'S the worst thing you've ever told me."),
  gm("I like to leave room."),
  hero("So how do we help?"),
  gm("Give them an order. They have been waiting for one."),
];

export const RULES = [
  gm("Some still have strength to lend. Some are so tired that the others must hold them up."),
  hero("That's the minus sign? I've had mornings like that."),
  gm("Find the strongest unbroken line, and plant the banner there. That is where they will push."),
  hero("Why unbroken? I'll just take all the strong ones."),
  gm("They have stood beside each other for three hundred years. You may be the one to ask them to move."),
  hero("...Unbroken it is."),
  gm("Walk past them once. At each soldier, keep your line, or start a new one with them."),
  gm("If your line is the strongest you have seen, plant the banner. There is only one. Moving it costs nothing."),
  hero("And if I want to go back and check?"),
  gm("The mist closes behind you."),
  hero("Of course it does."),
];

export const SECOND_RANK = [
  hero("It moved! The mist actually moved back!"),
  gm("Yes. It has noticed you."),
  hero("Noticed me good, or noticed me bad?"),
  gm("It is covering the numbers."),
  hero("Bad, then."),
  gm("You will see one soldier at a time, and no one will add for you."),
  hero("I have to remember NINE soldiers?"),
  gm("You have to remember two numbers."),
  hero("Which two?"),
  gm("The two you have been using."),
];

export const LAST_RANK = [
  hero("There's one more rank. It's a lot smaller."),
  gm("They have been holding the longest."),
  hero("They're all minus signs. Every single one."),
  gm("Yes."),
  hero("Then the best line is no one! Zero! Let them sit down!"),
  gm("Someone must hold the banner. It does not stand up by itself."),
  hero("So I'm looking for the strongest out of... that?"),
  gm("You are looking for whoever is least tired. Some days, that is what strongest means."),
];

export const HELD = [
  hero("One soldier. The whole line was one soldier."),
  gm("That is still a line."),
  hero("The mist's thinner. But it's not gone."),
  gm("It is being stubborn. Come here. There is one thing left to do."),
];

export const LESSON = [
  hero("I only ever carried two numbers. The line I had, and the best one so far."),
  gm("And when did you let a line go?"),
  hero("When it dropped below zero. After that it wasn't helping the next soldier. It was leaning on them."),
  gm("How many times did you walk past them?"),
  hero("Once. I never had to go back."),
  gm("Others once called it Kadane's Algorithm."),
  hero("Hang on. That's a NAME. That's an actual person!"),
  gm("He filled in the form correctly."),
  hero("That's how you don't get forgotten? Paperwork?"),
  gm("Write it down. They would like to go home."),
];

export const RELIEVED = [
  hero("The mist's gone. So why are they still standing there?"),
  gm("They were told to hold until relieved."),
  hero("But who's supposed to... oh."),
  hero("..."),
  hero("You're relieved. All of you. Thank you."),
];

export const GONE = [
  gm("Three hundred years. It was a very short sentence."),
  hero("Why didn't YOU ever say it?"),
  gm("It would not have counted, from me."),
  hero("What does that mean?"),
  gm("The road north is open. I will meet you there."),
  hero("Let me guess. You'll walk."),
  gm("Precisely."),
];

export const ENDING = [
  hero("There was a gap in the last rank. I saw it before they went."),
  gm("Was there."),
  hero("Somebody left. There were footprints. Really old ones, heading south."),
  gm("It is a long time to stand."),
  hero("How would anyone get out through all that mist?"),
  gm("They walked."),
  hero("..."),
  hero("Grandmaster. Were you..."),
  gm("Look. You can see the whole of the Plains from here."),
];

export const FAREWELL = [
  hero("It's green. All the way back to the ruins."),
  gm("You remembered how it was made."),
  hero("So that's it? We're done?"),
  gm("This road goes to the Temple of Echoes."),
  hero("Which is dangerous, and you'll tell me how once I'm already inside."),
  gm("It repeats things."),
  hero("What does?"),
  gm("It repeats things."),
];

export const ROAD_CLOSED = [
  hero("Can we go to the Temple now?"),
  gm("The door is still remembering how to be a door."),
  hero("How long does that take?"),
  gm("It repeats things."),
  hero("I hate it already."),
];

export const lost = (reason) => [gm(reason), gm("They have closed ranks again. They are used to this.")];
