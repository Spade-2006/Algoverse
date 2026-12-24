/**
 * Dialogue for the Goose Stair. The Goose is a sergeant. How it is spelt says how loud it is.
 *
 * The turn: the quietest steps are worn down in the middle. Somebody has been taking them every
 * morning for years, with two full buckets, so as not to wake anybody.
 */
import { gm, goose, hero } from "./waterDialogue";

export const BRIEFING = [
  hero("They're ASLEEP? All of them? Standing UP?"),
  gm("Geese never sleep entirely. One of them always keeps an eye open."),
  hero("Which one?"),
  goose("HONK."),
  hero("THAT one."),
  gm("That is the Sergeant. If only a few wake up, we may pass."),
  hero("And if a LOT wake up?"),
  gm("Have you ever been told off by sixty geese?"),
  hero("No."),
  gm("You would remember it."),
  hero("But somebody goes up here every DAY! With BUCKETS!"),
  gm("Then there is a quiet way up."),
  hero("I can do two steps in one go. Not three. I tried three."),
  gm("I heard."),
  hero("So I just always go where there are fewer geese?"),
  gm("That is what the last postman did."),
  goose("HONK. HONK. HONK. HONK."),
  gm("They still talk about it."),
];

export const RULES = [
  gm("Begin at the bottom. On every step, put up a sign that says how many geese wake up on the quietest way to it."),
  gm("You come from the step below, or from the one below that. Both of them have a sign already."),
  gm("Come from the one with the smaller number, and add the geese that stand here."),
  hero("I don't have to go back and try ALL the ways up?"),
  gm("No. The sign has done that for you."),
  hero("That's a lot of work for a SIGN."),
];

/** Said before the next stair, by its number. */
export const NEXT_ROUND = {
  1: [
    hero("I'm UP! And hardly anybody woke!"),
    goose("Honk?"),
    hero("Go back to sleep."),
    gm("The next stair is longer. It has a very quiet step near the bottom. Do not fall in love with it."),
  ],
  2: [
    hero("It's SNOWING! I can't see my signs any more! I put up all those SIGNS!"),
    gm("How many of them do you still need?"),
    hero("ALL of them! I need... the last... two."),
    gm("Then let it snow."),
  ],
  3: [
    goose("HONK."),
    hero("What does it want?"),
    gm("The last stair is the longest. The Sergeant asks if you are sure."),
    hero("HONK!"),
    goose("..."),
    gm("I could not have put it better."),
  ],
};

export const DELIVERED = [
  goose("Honk."),
  hero("That one was QUIETER."),
  gm("It was a salute."),
  hero("Look at the steps we trod on. They're all worn down in the MIDDLE!"),
  gm("So they are."),
  hero("And the others aren't! Somebody's been going up EXACTLY our way! For YEARS!"),
  gm("With two full buckets. And nobody ever woke up."),
  hero("..."),
  hero("You're SMILING."),
  gm("It is the cold."),
];

export const LESSON = [
  gm("Write it down for the ones who come after us. Their stair has a million steps."),
  hero("Who BUILT that?"),
  gm("Somebody who did not have to climb it."),
  hero("I'd need a million SIGNS."),
  gm("You would need two. The one below, and the one below that. When you have the next number, let go of the oldest."),
  hero("And at the top?"),
  gm("The landing has no geese. You reach it from the last step, or from the one before."),
];

export const AWAKE = [
  goose("HONK!"),
  hero("They're all getting up! They're making a PATH!"),
  goose("Honk. Honk. Honk."),
  hero("The Sergeant's giving me something. It's a feather."),
  gm("You have been promoted."),
  hero("To WHAT?"),
  goose("HONK."),
  gm("Goose."),
  hero("..."),
  hero("That's the nicest thing anybody's ever CALLED me."),
];

export const AT_REST = [
  hero("Am I still a goose?"),
  gm("It is for life."),
];

/** What the Sergeant says when somebody asks, one after the other. */
export const SERGEANT = [
  [
    hero("Did somebody come by here? With two buckets?"),
    goose("Honk."),
    hero("Was that a YES?"),
    goose("..."),
    hero("It's looking UP. It's looking up the STAIRS!"),
  ],
  [
    hero("Honk honk."),
    goose("HONK?"),
    hero("Honk."),
    goose("..."),
    gm("I would not promise it that, if I were you."),
  ],
];
export const SERGEANT_AFTER = [
  goose("Honk."),
  hero("Honk."),
  gm("At ease, both of you."),
];

export const lost = (reason) => [
  gm(reason),
  goose("HONK! HONK! HONK! HONK!"),
  hero("They're ALL awake! Every single ONE!"),
  gm("Then we wait until they are asleep, and begin again on the ground."),
];
