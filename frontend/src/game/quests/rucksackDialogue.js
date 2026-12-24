/**
 * Dialogue for the Rucksack. The Mule is called Maybe, and says "No." It is always right.
 *
 * The turn: in the side pocket there is a packing list in the neat hand, with three cups on it and
 * one small coat.
 */
import { gm, hero, mule } from "./waterDialogue";

export const BRIEFING = [
  hero("Excuse me. Could we get past?"),
  mule("No."),
  hero("What's its NAME?"),
  gm("It is on the collar. Maybe."),
  hero("Maybe WHAT?"),
  gm("Just Maybe."),
  hero("All right. Maybe, could you PLEASE move over?"),
  mule("No."),
  hero("Its name is MAYBE and it says NO?!"),
  gm("It has principles. It moves when there is something worth carrying."),
  hero("There's a whole HEAP here! A kettle! Cheese! And... is that a stone DUCK?"),
  gm("Leave the duck."),
  hero("But it's WAVING at me."),
  gm("There is a storm coming. Up at the camp we shall need whatever is worth the most. But Maybe has a limit."),
  mule("No."),
  gm("That is the limit."),
];

export const RULES = [
  gm("Everything has a weight and a worth. Together, the things may not be heavier than the limit."),
  hero("I'll take the best thing first, and then the next best, and..."),
  gm("You may try that. Maybe will not mind."),
  mule("No."),
  gm("Put things in and take them out as often as you like. Close the rucksack when nothing could be worth more."),
];

export const TABLE_RULES = [
  gm("A row for each thing, and a column for each limit. In every place stands the best pack that uses only the things so far."),
  gm("Leave the new thing, and it is worth as much as in the row above. Or take it. Then it is what the thing is worth, and the best pack for the room that is left."),
  hero("Which is ALSO in the row above. Just further to the left."),
  mule("No."),
  hero("It IS!"),
];

/** Said before the next rucksack, by its number. */
export const NEXT_ROUND = {
  1: [
    hero("DONE! That was only five things. I tried nearly all of it."),
    gm("With twenty things there are a million ways to pack. So we shall ask smaller questions."),
    ...TABLE_RULES,
  ],
  2: [
    hero("One more thing. It's one more ROW. That's all?"),
    gm("That is all. A million ways to pack, and only one more row."),
    hero("I LIKE this table."),
    mule("No."),
    hero("Nobody ASKED you."),
  ],
  3: [
    hero("Snow. On the TABLE."),
    gm("How many rows do you need?"),
    hero("This one, and the one above it."),
    gm("You see? It is only tidying up."),
  ],
};

export const DELIVERED = [
  hero("Closed! It's the best it can be! And nobody had to carry the duck!"),
  mule("..."),
  hero("It's getting UP! Did it say YES?"),
  mule("No."),
  gm("It is wearing the rucksack, however."),
  hero("There's something in the side pocket. A list. It's the neat hand!"),
  hero("\"Cup. Cup. Cup, small. Coat, small. Tea. Do not forget the tea.\""),
  gm("..."),
  hero("Why's there a SMALL one? Who's it FOR?"),
  gm("I could not say."),
  hero("Could not or WILL not?"),
  mule("No."),
  hero("I wasn't asking YOU!"),
];

export const LESSON = [
  gm("Next winter somebody will stand here with a hundred things and a very strong mule. Write down how it is done."),
  hero("A row for each thing. That's a LOT of paper."),
  gm("One row is enough, if you write over it. But then begin at the largest limit and go down."),
  hero("Why DOWN?"),
  gm("If you go up, you look back at places you have just written over. The kettle is in them already."),
  hero("So I'd pack the kettle TWICE."),
  gm("And there is only one kettle."),
  mule("No."),
  hero("There IS only one!"),
];

export const AWAKE = [
  hero("It's going up the stairs! By ITSELF!"),
  gm("It knows the way. It has carried that rucksack before."),
  hero("For THEM?"),
  mule("No."),
  hero("..."),
  hero("Was that a no, or was that a MAYBE?"),
  gm("You are beginning to understand mules."),
  hero("Hang on. The duck's gone."),
  gm("Is it."),
  hero("Grandmaster. What's that in your SLEEVE?"),
  gm("It waved at me as well."),
];

export const AT_REST = [
  hero("Is the duck comfortable?"),
  gm("It has not complained."),
];

/** At the heap of things. */
export const DUCK = [
  hero("There it is again. It definitely WAVED."),
  gm("It is made of stone."),
  hero("So is the Arbor, and THAT talks."),
  gm("..."),
  gm("Do not encourage it."),
];

/** What the Mule says when somebody asks, one after the other. */
export const MULE = [
  [
    hero("Is your name really Maybe?"),
    mule("No."),
    hero("So what IS it?"),
    mule("..."),
    gm("Now you have hurt its feelings."),
  ],
  [
    hero("Do you want a biscuit?"),
    mule("No."),
    hero("..."),
    hero("It's eaten the BISCUIT!"),
  ],
];
export const MULE_AFTER = [
  hero("Did you SEE who put the list in there?"),
  mule("No."),
  hero("Do you know who the small coat's for?"),
  mule("..."),
  hero("That wasn't a NO!"),
];

export const lost = (reason) => [
  gm(reason),
  mule("No."),
  hero("ALL RIGHT!"),
  gm("Take everything out, and begin again."),
];
