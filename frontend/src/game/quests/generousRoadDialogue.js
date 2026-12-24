/**
 * Dialogue for the Generous Road. The Tollkeeper is described in saltDialogue.js.
 *
 * The Host gives everything away and is hurt when somebody says no. They are the opposite of
 * the Tollkeeper, and just as hard to get away from. The Hero leaves with more and more chairs.
 *
 * The turn: one time round the circle pays two coins, one toll for each of two travellers. The
 * neat hand went round it once a year, and never twice. The one thing they ever asked for was a
 * second chair, and the Host gave them two. So there are three where they live now.
 */
import { gm, hero, toll } from "./saltDialogue";

const host = (text) => ({ speaker: "Host", text });

export const BRIEFING = [
  host("Guests! GUESTS! Sit down! Have a chair! No, no. TAKE it!"),
  hero("I've... got a chair now."),
  host("Have two! And how was the road? Did it pay you enough?"),
  hero("Did it WHAT? ...There's three coins in my pocket! Grandmaster, the gate paid ME!"),
  gm("Yes. That is the next thing."),
  hero("Why was this road ever SHUT? It's the best road in the WORLD!"),
  host("People complained."),
  hero("About getting MONEY?"),
  host("About the board. I had such a nice board, with the price to every town on it. Somebody worked it out for me, with a goat."),
  gm("And the prices were too high."),
  host("Nearly all of them! They came back with coins left over, and wanted to know what they had done wrong."),
  toll("I had it shut for its own good."),
  hero("What are YOU doing here?"),
  toll("There is no charge here. For anything. I have to hold on to the fence."),
  host("We need a new board, and I can't do it. I always give a little extra."),
  hero("But that's EASY! We always go to the cheapest town, and its price can't fall any more!"),
  gm("Why can't it?"),
  hero("Because any other way would have to come through somewhere that costs more already! And from there it could only get... it could only get..."),
  hero("...cheaper."),
  gm("Yes."),
  hero("So it's WRONG? I only just LEARNED it!"),
  gm("It is right for as long as nobody is generous."),
];

export const RULES = [
  gm("Here is a ticket for every road. Each road goes one way. Take the tickets in order, from the first to the last."),
  gm("Of each road, ask one thing. Is the town at its end cheaper this way than it says on the board?"),
  gm("If it is, write it down. If it is not, leave it. And if nobody has got to the beginning of the road yet, leave it too."),
  hero("And THEN we're done?"),
  gm("Then the round is done. A price that fell late may make an earlier one fall. So if anything fell, go round again."),
  hero("How OFTEN?"),
  gm("Until a whole round goes by and nothing falls. Then the board is finished."),
  hero("That's not clever at ALL! That's just doing everything AGAIN!"),
  gm("It is slow, and it is right. One does not always have a goat."),
  host("Take the wheelbarrow!"),
  hero("What FOR?"),
  host("For everything you are going to be given. And keep it!"),
];

/** Said before the next board, by its number. */
export const NEXT_ROUND = {
  1: [
    hero("Some of them fell after I'd already DONE them!"),
    gm("That is why one goes round again."),
    hero("Why do all the roads only go ONE way?"),
    host("There used to be one that went both ways, and paid. People walked up and down it until their shoes fell apart."),
    hero("And THEN what did you do?"),
    host("I gave them shoes."),
  ],
  2: [
    hero("This is the third one. Go on. Say it."),
    gm("There is sand."),
    hero("I KNEW it!"),
    gm("You will see one road at a time, and the two towns at its ends. When did you last need more than that?"),
    hero("..."),
    hero("I never did, did I?"),
    host("Take an umbrella!"),
    hero("For SAND?"),
    host("Take three!"),
  ],
  3: [
    hero("What if it never STOPS? What if something falls EVERY time?"),
    gm("This one has five towns. So the cheapest way to any of them has four roads at most. After four rounds, everything is as cheap as it can honestly be."),
    hero("And if something falls in the FIFTH round?"),
    gm("Then there is a circle out there that pays more than it takes. One could go round and round it, and the prices would never stop falling."),
    hero("For EVER?"),
    gm("For ever. There is no right price for such a board. One can only say so."),
    hero("..."),
    host("Oh dear. Is that one still open?"),
  ],
};

export const DELIVERED = [
  gm("A circle that pays for ever. That was well seen."),
  gm("..."),
  gm("Where have you gone?"),
  host("Round it. That is the eleventh time."),
  gm("I see."),
  hero("TWENTY-TWO! Grandmaster! It's two coins every TIME! It NEVER STOPS! I'm RICH!"),
  gm("It is dinner time."),
  hero("I can buy the BRIDGE! I can buy ALL the bridges! I can buy a DUCK!"),
  host("Somebody used to come here once a year, and go round it once."),
  hero("ONCE? Why would you STOP?"),
  host("That is what I said! Stay! Go round again! They said no, thank you. Two coins was what they needed."),
  hero("What can you even GET for two c..."),
  hero("..."),
  hero("Oh."),
  gm("..."),
  host("One for them, and one for somebody who was just behind."),
  hero("But they could have had EVERYTHING!"),
  host("I told them so. They said there was only one thing missing at home, and I was not to feel bad, because I couldn't give them that."),
  host("It is the only thing I have ever been out of."),
  gm("..."),
  hero("Grandmaster? Do you want a chair?"),
  gm("Yes. I think I do."),
  hero("Take two."),
];

export const LESSON = [
  gm("Now. How would you do it with a great many towns?"),
  hero("Nobody has a price, except the start. That's zero. Then I go through all the roads, and write down everything that got cheaper."),
  gm("How often?"),
  hero("One time less than there are towns. Or until a whole round goes by and nothing falls."),
  gm("And then?"),
  hero("Then ONCE more! And if anything still falls, there's a circle that pays for ever, and I give back an empty board."),
  gm("What if a road begins in a town that has no price yet?"),
  hero("Then I leave it. You can't save money getting out of NOWHERE."),
  gm("Good. Others once called this the Bellman-Ford algorithm."),
  hero("TWO people? Did they work it out together?"),
  gm("Each on their own, at about the same time. Neither knew that the other one was looking."),
  hero("That's a bit sad."),
  gm("They both got there."),
];

export const AWAKE = [
  host("The board is up! The road is open! And I have a new sign. It says \"Once round each\"."),
  hero("ONCE?"),
  host("It was their idea. I should have written it down years ago."),
  toll("That is almost a rule. I may be able to let go of the fence."),
  hero("I don't mind! I've got TWENTY-TWO COINS! I can pay for everything! What do I owe you?"),
  toll("There is a fee for leaving a generous road."),
  hero("How much?"),
  toll("Twenty-three."),
  hero("..."),
  toll("You may owe me the rest."),
  gm("The one who only went round once. Did they ever take anything from you?"),
  host("Never! I tried cake, I tried a horse... And then one year they asked me for something. All by themselves!"),
  hero("What was it?"),
  host("A chair. They had one already, they said. They needed a second."),
  gm("..."),
  host("So I gave them two! One never knows who else might turn up."),
  hero("So now they've got THREE? What's the third one for?"),
  gm("Somebody who carries things, perhaps."),
  hero("Where did they go with them?"),
  host("Down the road in the east, past the counting house. Do look in there. They are adding up everything my road will ever pay."),
  hero("But it pays for EVER!"),
  host("Yes. Nobody has liked to tell them."),
];

export const AT_REST = [
  hero("How many words has the reply got now?"),
  gm("Seventeen."),
  hero("SEVENTEEN! That's nearly a LETTER!"),
  gm("The Host gave me sixteen of them."),
  hero("Which ones?"),
  gm("\"Very\"."),
  hero("ALL of them?"),
  gm("I have crossed them out. It says \"Dear\" again."),
];

/** What the Host says when somebody comes to the table, one after the other. */
export const HOST = [
  [
    hero("Can I have a glass of water?"),
    host("Take the well!"),
    hero("The whole WELL?"),
    host("And the bucket!"),
  ],
  [
    hero("How can you AFFORD all this?"),
    host("I have no idea! I used to have the accounts, but somebody admired them."),
  ],
  [
    hero("Is there anything you DON'T give away?"),
    host("Bad news. I keep that."),
    hero("...Is there any?"),
    host("Have a cake."),
  ],
];

export const HOST_AFTER = [
  hero("Does anybody go round twice?"),
  host("They look at the sign, and they think about it, and then they go home."),
  hero("Because of a SIGN?"),
  host("Underneath it says who thought of it, and why."),
  hero("..."),
  host("Take a chair."),
];

export const lost = (reason) => [
  gm(reason),
  host("Never mind! Have a cake!"),
  hero("I've HAD six cakes."),
  gm("The board is wiped clean. Begin again with the first ticket."),
];
