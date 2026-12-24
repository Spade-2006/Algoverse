/**
 * Dialogue for the Last Round. The Tollkeeper and the Goat are described in saltDialogue.js.
 *
 * Two Neighbours have argued for a hundred years about their seven bridges. One always says it can
 * be done, the other always says it can not, and neither has ever counted anything.
 *
 * The turn: the Grandmaster, who walked faster all day, can't knock. Nobody answers. There are
 * two cups, one of them warm, and a note: "Gone for water. Back soon." The cold cup is the one
 * that was kept for the Grandmaster. Who lives here is never said, and neither is any name.
 */
import { gm, goat, hero, toll } from "./saltDialogue";

const yes = (text) => ({ speaker: "Neighbour", text });
const no = (text) => ({ speaker: "Other Neighbour", text });

export const BRIEFING = [
  hero("THERE you are! You walked so fast I lost you at the gate!"),
  gm("I have begun the round."),
  hero("And?"),
  gm("I am stuck."),
  hero("You've gone EIGHT STEPS!"),
  gm("They were good steps."),
  toll("The post goes down every road once, and down none of them twice. The second time is one coin."),
  hero("And if I walk down one three times?"),
  toll("Then I can afford a holiday."),
  hero("Why has the GOAT got the post?"),
  toll("Receipt has never lost a letter."),
  goat("Meh."),
  hero("It's EATING one!"),
  toll("That is not lost. We know exactly where it is."),
  hero("And the reply? The one for the last door? Can I carry it?"),
  gm("You may."),
  hero("..."),
  hero("You haven't let GO of it."),
  gm("No."),
  gm("I think I had better carry it myself."),
];

export const RULES = [
  gm("Before you set off, count the roads at each town. You come in by one, and go out by another. So walking through a town uses up two."),
  hero("What if it's got THREE?"),
  gm("In, out, and in again. And then you live there."),
  hero("..."),
  gm("So a town with an odd number of roads can only be the first or the last."),
  hero("What if there are FOUR towns like that?"),
  gm("Then nobody can walk that round, and somebody should say so before they buy the boots."),
  gm("If you get stuck and there are roads left, go back along your string until you find one. Walk it from there. It becomes a detour."),
  hero("So getting stuck is PART of it?"),
  gm("I have been telling myself that since this morning."),
];

/** Said before the next round, by its number. */
export const NEXT_ROUND = {
  1: [
    hero("I've ended up where I STARTED!"),
    gm("Every town there had an even number of roads. A round like that can only end at home."),
    toll("All that walking, and you are here. I admire that."),
    gm("In the next one, two towns are odd. Begin at one of them. You need not look for the end. It will be the other."),
  ],
  2: [
    yes("It can be done."),
    no("It can NOT be done."),
    hero("What can't?"),
    yes("Our seven bridges! Going over each of them once! My grandfather nearly did it."),
    no("Your grandfather fell in."),
    yes("He nearly did it, and THEN he fell in."),
    hero("How long have you been arguing about this?"),
    no("A hundred years."),
    yes("Ninety-nine."),
    no("It was a hundred on Tuesday. We had a cake. We argued about the cake."),
    hero("Have you ever tried COUNTING them?"),
    yes("Seven."),
    hero("No, the bridges at each... never mind. I'll do it."),
  ],
  3: [
    hero("It can't be done! FOUR places have an odd number! Four!"),
    no("HA!"),
    yes("..."),
    yes("So what do we talk about NOW?"),
    no("..."),
    no("I had not thought of that."),
    yes("We could build an eighth bridge."),
    no("It can NOT be built."),
    yes("It CAN be built!"),
    hero("Nobody said THANK you."),
    gm("You ended a hundred years of conversation. They have been very quick about it."),
    gm("There is one more round. It has a town in it without a name."),
    hero("And a SANDSTORM. Obviously."),
    gm("You will see one town at a time, and its roads. Count them, and look at the next. And remember which one is the last door."),
  ],
};

export const DELIVERED = [
  hero("That's EVERY road! Every single one! And it ends right here, at the..."),
  hero("There's a light on."),
  gm("Yes."),
  hero("Aren't you going to KNOCK?"),
  gm("In a moment."),
  hero("..."),
  hero("You've got your hand up. You're not knocking."),
  gm("It is a very good door."),
  hero("It's just a DOOR!"),
  gm("There are rules. Whoever walks the last round writes down how it is done. So that the next one does not get lost."),
  hero("You're STALLING."),
  gm("I am being thorough."),
];

export const LESSON = [
  gm("At every town, take the road to the smallest number that is still open. When there is none, write this town down, and take one step back."),
  hero("But then the first one I write down is where I got STUCK."),
  gm("Yes. That is the end of the round. So the whole list is backwards."),
  hero("And I just read it from the end?"),
  gm("From the end to the beginning. Every detour is already in its place."),
  hero("So when you were stuck this morning..."),
  gm("I had found the end. I only had it too early."),
  hero("And if four towns are odd, I hand in nothing."),
  gm("An empty list. Look out for one more thing: roads that nobody can get to. Then your round is too short, and that is nothing as well."),
  hero("How many roads are there, in the real one?"),
  gm("Two hundred thousand."),
  hero("That's a LOT of stalling."),
];

export const AWAKE = [
  hero("There. Written down. NOW knock."),
  gm("I was just about to."),
  hero("..."),
  hero("That was me. I knocked. SORRY."),
  gm("..."),
  hero("Nobody's coming."),
  hero("It's not even LOCKED! Hello? POST!"),
  gm("One does not simply walk into a..."),
  hero("There's a table. There are two cups on it."),
  gm("..."),
  hero("This one's cold. And this one's... it's still WARM! Somebody was just HERE!"),
  hero("There's a note! It's the neat hand! It says..."),
  hero("..."),
  hero("\"Gone for water. Back soon.\""),
  gm("..."),
  hero("You have GOT to be joking."),
  hero("Which way did they go? I can RUN! I can catch them!"),
  gm("No."),
  gm("I have been late for a very long time. I should like to be early, once."),
  hero("That's the cold cup. You're sitting at the cold one."),
  gm("Yes. That one is mine."),
  hero("..."),
  hero("What about the reply?"),
  gm("It is one word long. I believe I can say it."),
  hero("Can we carry the table outside? Then we'll see them coming."),
  gm("That is a very good idea."),
  hero("It's got three chairs. The Host said they only took TWO."),
  gm("Then somebody went back for another one."),
  hero("Who's it FOR?"),
  gm("You had better sit down."),
  goat("Meh."),
  hero("How much for the chair, then? Go ON. Say it."),
  toll("Nothing."),
  hero("WHAT?!"),
  toll("It is the last stop. There has never been a charge for the last stop."),
  toll("Do not tell anybody."),
];

/** At the table, one after the other. */
export const WAITING = [
  [
    hero("How long is \"soon\"?"),
    gm("That depends on who is waiting."),
    hero("It's been TEN MINUTES."),
    gm("Then it is not soon yet."),
  ],
  [
    hero("Is your cup still cold?"),
    gm("Yes."),
    hero("Is it NICE?"),
    gm("It is the best cold tea I have ever had."),
  ],
  [
    hero("What if they come back and we're all just SITTING here?"),
    gm("Then they will have to fetch more water."),
  ],
];
export const AT_REST = WAITING[0];

/** At the door of the small house. */
export const DOOR = [
  hero("There's a light on. And it's got a letterbox! Shall I just..."),
  gm("Not yet."),
  hero("I was only LOOKING at it."),
];
export const DOOR_AFTER = [
  hero("The note's still there. \"Gone for water. Back soon.\""),
  hero("There's a shelf with one more cup on it. It's got a tiny drawing of a DUCK."),
  hero("..."),
  hero("It's about my size."),
];

/** What the Neighbours say when somebody listens, one after the other. */
export const NEIGHBOURS = [
  [
    yes("It can be done."),
    no("It can NOT be done."),
    hero("Hello?"),
    yes("Good morning."),
    no("It is NOT morning."),
  ],
  [
    hero("Do you two LIKE each other?"),
    yes("Yes."),
    no("No."),
    yes("We are married."),
  ],
];
export const NEIGHBOURS_AFTER = [
  yes("The eighth bridge should go HERE."),
  no("It should NOT go there."),
  hero("If you built one, two places would still be odd. Then it WOULD work!"),
  yes("HA!"),
  no("..."),
  no("I shall need a longer argument."),
];

export const lost = (reason) => [
  gm(reason),
  goat("Meh."),
  hero("Is it LAUGHING at me?"),
  gm("It says that to everybody. Take up your string, and begin again."),
];
