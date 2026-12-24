/**
 * Dialogue for the Hall of Last Words. How the two of them talk is described in
 * mistDialogue.js, and what the Echo is in whispersDialogue.js.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const echo = (text) => ({ speaker: "Echo", text });

/** What each kind of mask asks, and the only answer that fits it. */
export const WORDS = [
  { question: "Whose turn is it?", answer: "Yours." },
  { question: "Is it far?", answer: "Not very." },
  { question: "Is it heavy?", answer: "Only when full." },
  { question: "Where is the bucket?", answer: "Where you left it." },
];

export const BRIEFING = [
  hero("Are those masks ARGUING?"),
  gm("For four hundred years. It is about whose turn it is to fetch the water."),
  hero("Has anyone won?"),
  gm("No one can remember who asked what."),
  hero("Why don't they just start over?"),
  gm("They did. That was three hundred years ago."),
  hero("So somebody has to sit here and listen to the whole thing, and work out who answered whom."),
  gm("..."),
  hero("..."),
  gm("There is a cushion."),
];

export const RULES = [
  gm("Someone asks a question. Before it is answered, someone else asks another. That is how arguments work."),
  gm("So each answer belongs to the LAST question still waiting. Not the first, and not the loudest."),
  hero("How do I keep track of who's waiting?"),
  gm("A pile. When a mask asks, put it on top. When a mask answers, look at the one on top."),
  hero("And if the answer fits?"),
  gm("Take that one off. They are finished. Whoever is underneath has been waiting longer, and is now next."),
  hero("And if it doesn't fit?"),
  gm("Then the argument went wrong at that very word. Stop them there."),
  hero("What if they all go quiet, and someone's still on the pile?"),
  gm("Then someone was never answered. That is also wrong. It is the most common kind."),
  gm("Each question has one answer, and the two masks share a colour and a mark. You will hear every word once."),
];

/** Said before an argument begins, by its number. */
export const NEXT_ARGUMENT = {
  1: [
    hero("They all got answered! Is it over?"),
    gm("That was a rehearsal."),
    hero("They REHEARSE?"),
    gm("In the next one, somebody gives a good answer to the wrong person. Listen for it."),
  ],
  2: [
    hero("But somebody DID ask that! They were on the pile! They just weren't on TOP."),
    gm("Precisely. A good answer at the wrong moment is a wrong answer. I have been married to that idea for years."),
    hero("You've been MARRIED?"),
    gm("To the idea."),
    gm("Now the lights go down. You will see only the mask on top of the pile."),
    hero("What about the ones under it?"),
    gm("You do not need them yet. That is the good thing about a pile."),
  ],
  3: [
    hero("They'd all stopped talking, and that one mask was still just... sitting there."),
    gm("It asked a perfectly reasonable question. No one had been listening."),
    gm("One more. This time I will not say what is wrong with it."),
    hero("What if nothing is?"),
    gm("Then say so. That takes the most courage."),
  ],
};

export const SETTLED = [
  hero("Done. It's settled. They've stopped."),
  gm("Listen to how quiet it is."),
  echo("Whose turn is it?"),
  hero("Oh, come ON!"),
  gm("No. Wait. This one is older."),
  echo("It is late, and the well is far."),
  echo("I will go. I walk faster."),
  hero("That's the young voice. And who's the other one?"),
  gm("Someone who was tired."),
  hero("So they were arguing about who should go for the water. And one of them just... offered."),
  gm("It was the end of a long day. Holding a line is thirsty work."),
  hero("Holding a line. Like the ARMY?"),
  gm("..."),
  hero("'I walk faster.' You told me I walk with great care."),
  gm("You do."),
  gm("Come and write this down. It was a good pile."),
];

export const LESSON = [
  hero("Questions go on top. Answers take the top one off. If it doesn't fit the top one, it's wrong. If anyone's left at the end, it's wrong."),
  gm("And the ones underneath?"),
  hero("They can wait. I never needed to look at them."),
  gm("The last one in is the first one out."),
  hero("That's what the Echo said, at the door!"),
  gm("It repeats things."),
  gm("Others once called it a Stack."),
  hero("A stack. Of masks. That's... just what it is."),
  gm("They had used up all the interesting names on the Tortoise and the Hare."),
];

export const QUIET = [
  hero("So whose turn was it, in the end?"),
  gm("It does not matter now. Somebody went."),
  hero("And the other one? The tired one?"),
  gm("Stayed. And kept a place for them."),
  hero("...In the line?"),
  gm("That is another hall. It has just opened. They are asking everyone to wait."),
  hero("Did three of those cups just..."),
  gm("Yes."),
];

export const AT_REST = [
  hero("It's strange in here without the shouting."),
  gm("Enjoy it."),
  echo("Where is the bucket?"),
  gm("Do not answer it."),
];

export const lost = (reason) => [gm(reason), gm("They have lost their place, and they are very happy to start again.")];
