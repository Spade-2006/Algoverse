/**
 * Dialogue for the Toll Gates. Who the Tollkeeper and the Goat are is described in
 * saltDialogue.js.
 *
 * The turn: every year the neat hand came through and paid for two, because the other one was
 * just behind. The Tollkeeper held the gate for five minutes, and then went to look. That is
 * what the sign was for. The Grandmaster uses one of those tolls at last. The Hero understands,
 * and does not say so.
 */
import { gm, goat, hero, toll } from "./saltDialogue";

export const BRIEFING = [
  toll("Next."),
  hero("There's nobody here but US."),
  toll("Then you are next. That is six."),
  hero("We're looking for somebody. They moved. To somewhere nearer the road."),
  toll("There is a great deal of road."),
  gm("They had very neat handwriting."),
  toll("..."),
  toll("That would be in the book. You owe six coins. The book stays shut until they are paid."),
  hero("We HAVEN'T GOT six coins!"),
  toll("Then you may work. Four parcels, for four towns. Every road out there has a gate, and every gate has a price."),
  toll("You are given what the trip usually costs. What you do not spend comes off the book."),
  hero("So we want the way with the fewest GATES!"),
  gm("Do we?"),
  hero("Oh. The CHEAP ones! We take the cheapest gate, every time!"),
  gm("That is how one ends up somewhere very cheap, a long way from anywhere."),
  hero("Then HOW?"),
  gm("With a list. And with that goat, I think."),
  toll("Its name is Receipt."),
  hero("WHY?"),
  toll("People kept asking for one."),
];

export const RULES = [
  gm("The goat carries the list from town to town. Wherever it stands, the price of getting there is settled."),
  gm("Look along every road that leaves the town. Add the price of the road to the price of the town."),
  gm("If that is less than the list says, or if the list says nothing yet, write it down."),
  hero("And if it's MORE?"),
  gm("Then a better way has been found already. Leave it alone."),
  gm("When you have looked along every road, turn to the list. The goat goes to the cheapest town on it."),
  hero("Why the CHEAPEST? The one we WANT is right THERE!"),
  gm("Its price may still fall. The cheapest one's can't. Any other way there would have to come through a town that costs more already."),
  hero("Is there a discount for saving the kingdom?"),
  toll("There is a fee."),
];

/** Said before a parcel goes out, by its number. */
export const NEXT_ROUND = {
  1: [
    hero("We went through MORE gates, and it cost LESS!"),
    gm("Yes. People seldom forgive a road for that."),
    hero("And some of the prices got BETTER while I was looking at them!"),
    gm("That is why one uses a pencil."),
    hero("Can I have a receipt?"),
    toll("It is behind you."),
    goat("Meh."),
    hero("It's eating my SLEEVE!"),
    toll("Keep the other one. You may have to show it."),
  ],
  2: [
    hero("Don't tell me. This is the third one. There's going to be FOG."),
    gm("There is no fog here. It is much too dry."),
    hero("Oh. GOOD."),
    gm("There is sand."),
    hero("..."),
    gm("You will see the town the goat is in, and the roads that leave it. Everything else is on the list."),
    hero("What if the goat gets LOST?"),
    toll("It has been sent to the wrong town. It has never been lost."),
    goat("Meh."),
  ],
  3: [
    hero("Hang on. One of these roads costs NOTHING. It says zero!"),
    toll("It is being looked into."),
    hero("What's WRONG with it?"),
    toll("That is what is being looked into."),
    gm("Treat it like any other road. At the far end you will have paid exactly as much as before."),
    hero("And what if there was a gate that paid YOU?"),
    toll("..."),
    toll("Who told you about that?"),
    gm("One thing at a time."),
  ],
};

export const DELIVERED = [
  hero("That's all FOUR! And there's money left over! Take it off! Take it ALL off!"),
  toll("Six owed. Nine saved. Three for the goat."),
  hero("What did the GOAT do?"),
  goat("Meh."),
  toll("The book is open."),
  hero("Everybody had to sign! Let me see... THERE! That's the neat hand!"),
  gm("..."),
  hero("And there. And there! It's the same day, every single year. One traveller. And they always paid for TWO!"),
  toll("\"The other one is just behind me.\" That is what they said."),
  hero("And WAS there another one?"),
  toll("I held the gate open. It is very bad for the hinges."),
  gm("For how long?"),
  toll("Five minutes."),
  hero("Every YEAR?"),
  toll("Every year. And then I went down the road a little way, to see."),
  hero("..."),
  hero("\"Back in five minutes.\""),
  toll("Somebody ought to look."),
  gm("..."),
  hero("Grandmaster? Are you all right?"),
  gm("There is a good deal of salt in the air."),
  gm("You should write down how the list works."),
];

export const LESSON = [
  hero("Nobody has a price yet, except the place where we start. That's zero."),
  gm("And then?"),
  hero("I take the cheapest one on the list. That price can't fall any more. Then I look along its roads, and write down everything that got cheaper."),
  gm("And if a town is on the list twice, because its price has fallen?"),
  hero("Then the cheap one comes up first! And when the old one turns up, I throw it away."),
  gm("Good. How will you find the cheapest one, among a hundred thousand towns?"),
  hero("Look through them ALL? No, wait. The most urgent one's always on top. It's the tree with the LETTERS!"),
  gm("I wondered when you would think of it."),
  gm("Others once called this Dijkstra's algorithm."),
  hero("How do you SPELL that?"),
  gm("With some care."),
  toll("The J is one coin."),
];

export const AWAKE = [
  toll("Before you go. There is something wrong in the book."),
  hero("If it's about the salt, I only licked it ONCE."),
  toll("A toll was paid for two, every year. Only one ever went through."),
  toll("So the other one is still open. A good many times over."),
  hero("..."),
  gm("..."),
  gm("Might I use one of those?"),
  toll("That depends. Are you the other one?"),
  gm("I was delayed."),
  toll("..."),
  toll("Then it is paid. It has been paid for a very long time. I shall see to the hinges."),
  hero("Grandmaster..."),
  gm("Yes."),
  hero("Nothing."),
  hero("What about ME?"),
  toll("One coin."),
  hero("How could they even AFFORD it? Twice, every YEAR?"),
  toll("They always went home by the Generous Road. They came out of it with more than they took in. I have never understood it."),
  goat("Meh."),
];

export const AT_REST = [
  hero("How's the reply going?"),
  gm("This morning I had four words."),
  hero("FOUR! And now?"),
  gm("I turned my back on the goat."),
  hero("It ATE them?!"),
  gm("It left me \"Dear\"."),
  goat("Meh."),
];

/** What the Tollkeeper says when they are asked, one after the other. */
export const TOLLKEEPER = [
  [
    hero("What's all the salt FOR?"),
    toll("One coin."),
    hero("For the salt?"),
    toll("For the question. The salt is two."),
  ],
  [
    hero("Don't you ever have a HOLIDAY?"),
    toll("I take five minutes, once a year."),
    hero("I KNOW. I saw the moss."),
  ],
  [
    hero("Can I stroke Receipt?"),
    toll("At your own risk. There are no refunds."),
    goat("Meh."),
  ],
];

export const TOLLKEEPER_AFTER = [
  hero("Are you going to take that sign down? \"Back in five minutes\"?"),
  toll("I suppose there is nobody left to look for."),
  hero("..."),
  toll("That will be one coin."),
];

export const lost = (reason) => [
  gm(reason),
  toll("The gates do not give refunds."),
  hero("NONE of them?"),
  goat("Meh."),
  gm("The list is wiped clean, and the goat comes home. Begin again at the toll house."),
];
