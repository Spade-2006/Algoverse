/**
 * Dialogue for the Salt Roads as a whole: the bell at the gate above the Paper Isles, the
 * arrival, the closed gates, and the Resting House. How the Hero and the Grandmaster talk is
 * described in mistDialogue.js.
 *
 * The Tollkeeper charges for everything and is never rude about it. They speak in short,
 * official sentences, turn up wherever something can be charged for, and hide the one kind
 * thing they do. The Goat only ever says "Meh." Its name is Receipt.
 *
 * What the Hero owes: two for asking, three with the book, four at the gate, five for the
 * salt, six in the Toll Gates.
 */
export const gm = (text) => ({ speaker: "Grandmaster", text });
export const hero = (text) => ({ speaker: "Hero", text });
export const toll = (text) => ({ speaker: "Tollkeeper", text });
export const goat = (text) => ({ speaker: "Goat", text });

/** At the gate in the hills above the Paper Isles, the first time. */
export const BELL = [
  hero("There's a gate across the road. And a bell. And a sign."),
  hero("\"The Salt Roads. One coin. Back in five minutes.\" There's MOSS on it."),
  hero("I could just walk round... Oh. On the back it says \"No walking round\"."),
  hero("Right. I'm ringing it."),
  hero("..."),
  hero("I'm ringing it AGAIN."),
  toll("There is no need to shout."),
  hero("You said FIVE MINUTES!"),
  toll("I did not say which five."),
  hero("Where does this road go?"),
  toll("That will be one coin."),
  hero("For WHAT?"),
  toll("For asking. That is two."),
  hero("I haven't GOT any coins! I've got a letter and half a biscuit!"),
  toll("Then it goes in the book. The book is three."),
  hero("Grandmaster, SAY something!"),
  gm("Two, please."),
  toll("..."),
  toll("Two?"),
  gm("Two travellers. One road."),
  toll("It is a long time since anybody said that to me."),
  hero("Said WHAT?"),
  toll("That is four."),
];

export const ARRIVAL = [
  hero("It's all WHITE! Did it SNOW?"),
  gm("It is salt. All of this was the sea, once."),
  hero("Where did it GO?"),
  gm("Down. We have been rowing about on what is left of it."),
  hero("Can I lick it?"),
  gm("You may."),
  hero("..."),
  hero("It's SALT."),
  gm("I did say."),
  toll("That will be one coin."),
  hero("For LICKING it?!"),
  toll("It is somebody's road. That is five."),
  hero("How did you get up here BEFORE us?"),
  toll("There is a cheaper way."),
  hero("So who lives nearer the road? There's nothing here BUT road!"),
  gm("Then we can hardly go wrong."),
  gm("The toll house is in the west. A toll house keeps a book, and a book remembers who went by."),
];

/** What the signs on the closed gates say. */
export const GATES = {
  generous: [
    hero("\"The Generous Road. Closed, owing to generosity.\""),
    hero("How can a road be TOO generous?"),
    gm("Somebody must have accepted."),
  ],
  table: [
    hero("\"Counting house. Do not disturb. We are nearly there.\""),
    hero("There's a date on it. That's older than the MOSS!"),
    gm("It is a long sum."),
  ],
  lastround: [
    hero("\"No way through.\" And underneath, somebody's scratched \"Yes there is\"."),
    hero("And under THAT it says \"Show me\"."),
    gm("That is how most roads begin."),
  ],
};

/** At the door of the Resting House, one after the other. */
export const HOUSE = [
  [
    hero("There's a light on! HELLO?"),
    hero("Nobody. Just a sign. \"Fully booked.\""),
    hero("By WHO? There isn't a single footprint!"),
    gm("Perhaps they are still on their way."),
  ],
  [
    hero("I can see the guest book through the window. The last line says two beds."),
    gm("For when?"),
    hero("It just says \"when they like\"."),
    gm("..."),
  ],
  [
    hero("Can't we just sleep OUTSIDE it?"),
    toll("That will be one coin."),
    hero("WHERE do you keep COMING from?!"),
  ],
];
