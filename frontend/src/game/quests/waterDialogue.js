/**
 * Dialogue for the Long Water as a whole: the footprints behind the last door, the arrival, what
 * blocks each stair, and the end of the chapter. How the Hero and the Grandmaster talk is described
 * in mistDialogue.js.
 *
 * Whoever went for water is always just ahead: the fire is warm, the bucket is full. They are never
 * seen, and their name is never said. The Goose says only "HONK", louder or quieter. The Mule is
 * called Maybe and says "No."
 *
 * The end is not the end of the story. Their note was turned over, the open door is shut, and
 * somebody knocks from the inside. Nobody opens. Do not say here who it is.
 */
import { gm, hero, toll } from "./saltDialogue";

export { gm, hero, toll };
export const goose = (text) => ({ speaker: "Goose", text });
export const cooper = (text) => ({ speaker: "Cooper", text });
export const mule = (text) => ({ speaker: "Maybe", text });
const door = (text) => ({ speaker: "The Door", text });

/** Behind the last door, the first time. */
export const FOOTPRINTS = [
  hero("It's been AGES. Nobody takes this long to fetch WATER."),
  gm("Perhaps there was a queue."),
  hero("There are footprints! Going UP! With two round marks next to them, like buckets!"),
  gm("I said that I would wait."),
  hero("You can wait up THERE. Waiting is just standing about. You can do it ANYWHERE."),
  gm("..."),
  gm("That is a surprisingly good argument."),
  hero("And we'll leave a note. So they don't think nobody came."),
  hero("\"Gone to look for you. Back soon.\""),
  gm("That is very nearly what they wrote."),
  hero("Yes, but OURS is true."),
  toll("Upwards is one coin."),
  hero("You said the last stop was FREE!"),
  toll("It was. This is the stop after it."),
];

/** On the table by the last door, while they are away. */
export const OUR_NOTE = [
  hero("Our note's still here. \"Gone to look for you. Back soon.\""),
  hero("I should have drawn a duck on it."),
];

export const ARRIVAL = [
  hero("SNOW! REAL snow! Not salt!"),
  gm("You may lick it."),
  hero("..."),
  hero("It's COLD."),
  gm("It is still an improvement."),
  hero("What's all that ICE?"),
  gm("The Long Water. In summer it falls down the whole mountain. In winter it stops, and thinks about it."),
  hero("So they have to go all the way UP for a bucket of water? Every DAY?"),
  gm("They like their tea."),
  hero("The footprints go up those stairs over there. What's that NOISE?"),
  goose("Honk."),
  gm("I believe that is the stairs."),
];

/** What lies across each stair. */
export const GATES = {
  jar: [
    hero("There are geese ALL over the stairs. They're looking at me."),
    gm("You have not been introduced."),
    hero("Honk?"),
    goose("HONK!"),
    hero("I think I've said something TERRIBLE."),
  ],
  sack: [
    hero("It's a wall of buckets. With a sign. \"Mind the buckets.\""),
    gm("That is good advice."),
    hero("I can't mind them. I can't get PAST them."),
  ],
  diaries: [
    hero("There's a mule asleep on the stairs."),
    mule("No."),
    hero("It IS asleep!"),
    gm("It says not."),
  ],
  word: [
    hero("It's snowed up. Right to the top."),
    gm("Then we have time to sit down."),
    hero("You ALWAYS have time to sit down."),
  ],
};

/** Back at the last door, once, at the end of the chapter. */
export const FINALE = [
  hero("Right. House. Chimney. SMOKE. I'm not even out of breath."),
  hero("...Give me a moment."),
  gm("Take two."),
  hero("Where's the TABLE?"),
  gm("Somebody has carried it in again."),
  hero("And our note's on the door! It says..."),
  hero("\"Gone to look for YOU. Back soon.\""),
  hero("That's not what I wrote! I wrote... it's been turned ROUND! They've written on the BACK!"),
  gm("It is a very neat hand."),
  hero("So they went to look for US. While WE went to look for THEM."),
  gm("That is generally how it is done."),
  hero("Hang on. We left this door OPEN."),
  gm("We did."),
  hero("It's SHUT."),
  gm("..."),
  hero("And the light's on. And there's a kettle. I can HEAR a kettle."),
  gm("..."),
  hero("Well? You've got your word. KNOCK!"),
  gm("In a moment."),
  door("Knock. Knock. Knock."),
  hero("..."),
  hero("Did the door just knock at US?"),
  gm("..."),
  gm("It is a very good door."),
];

/** On the last card. The title is a promise, and also what everybody here writes on notes. */
export const CARD = {
  title: "BACK SOON",
  lines: ["The next chapter is on its way.", "It says it was held up by geese."],
  prompt: "[E] Stay a while",
};

/** At the shut door, one after the other, until there is a next chapter. */
export const AT_THE_DOOR = [
  [
    hero("Open it."),
    gm("I am about to."),
    hero("You said that BEFORE."),
    gm("I was about to then as well."),
  ],
  [
    door("Knock. Knock."),
    hero("They're knocking AGAIN!"),
    gm("They always were the patient one."),
  ],
  [
    hero("What if I just open it a CRACK?"),
    gm("Then it is open."),
    hero("..."),
    hero("I'll wait."),
    gm("You are getting good at it."),
  ],
];
