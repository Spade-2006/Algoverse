/**
 * Dialogue for the Table of Towns. The Tollkeeper is described in saltDialogue.js.
 *
 * The Accountant adds up everything the Generous Road will ever pay, and loses count whenever
 * somebody says a number. The Hero shouts them. The Grandmaster says "one" instead of "you",
 * and does not notice.
 *
 * The turn: the Accountant has always known that the sum never ends. It was a long way home,
 * and the wall says it is not. The town without a name is where the last round will end. The
 * price to it was worked out from every town, because nobody knew where the other one was.
 */
import { gm, hero, toll } from "./saltDialogue";

const count = (text) => ({ speaker: "Accountant", text });

export const BRIEFING = [
  count("...and two, and two, and two, and two..."),
  hero("Hello?"),
  count("Shh. And two. Nine hundred thousand, four hundred and six. And two."),
  hero("What IS that?"),
  count("Everything the Generous Road will ever pay. We are nearly there."),
  hero("But it pays for EV-"),
  gm("One does not like to interrupt."),
  count("One. And two is three. And two is..."),
  count("Oh no."),
  hero("What? What HAPPENED?"),
  count("Somebody said a number."),
  gm("I beg your pardon. One forgets."),
  count("One. ...They did it AGAIN."),
  hero("Where's the rest of your house? There's only a WALL!"),
  count("A counting house needs a wall to count on. The rest was a cost."),
  hero("And who's \"we\"?"),
  count("I say it for company."),
  toll("I am here about the noughts."),
  hero("The WHAT?"),
  toll("On that wall. From Ink to Ink: nothing. From Penny to Penny: nothing. I am appealing against it."),
  gm("What is on the wall?"),
  count("The Table of Towns. The price from every town to every other. People come and ask, and I have to stop and work it out. If it were full, they could just look."),
  hero("That's easy! I'll do the tickets! Round and round, until nothing falls!"),
  gm("From which town?"),
  hero("From the... from ALL of them? I'd have to do the whole thing again for EACH town?"),
  gm("You could. There is something shorter. It is the shortest thing I know."),
];

export const RULES = [
  gm("Every row is a town to leave from, and every column is a town to go to. Where there is a gap, nobody knows a way yet."),
  gm("We open the towns in turn. While a town is open, ask of every pair: is it cheaper to go through here?"),
  gm("That is the price to the open town, in its column, and the price onward from it, in its row. Add the two."),
  count("Two."),
  hero("If it's cheaper, I write it down. If it isn't, I leave it. And then?"),
  gm("When nothing gets cheaper through this town any more, open the next."),
  hero("But what if the best way goes through THREE towns? Or FOUR?"),
  count("Three. Four. Why do I even hold a pencil?"),
  gm("Then the price to the open town goes through the others already. You wrote it there yourself, when they were open."),
  hero("..."),
  hero("That's SNEAKY."),
  gm("So every town is opened once, and never again."),
  hero("ONCE? After all that going round with the WHEELBARROW?"),
  count("PLEASE."),
];

/** Said before the next wall, by its number. */
export const NEXT_ROUND = {
  1: [
    hero("It's FULL! There's a price from everywhere to everywhere!"),
    toll("I should like to point out these noughts."),
    hero("But you haven't GONE anywhere!"),
    toll("They were in a town. A town is not free."),
    gm("The next wall has another town on it, and there is a road that pays."),
    hero("What if there's a circle that pays for ever?"),
    gm("There is none here. The Host has put up a sign."),
  ],
  2: [
    hero("Go on, then. Where's the sand?"),
    gm("There is no sand."),
    hero("REALLY?"),
    gm("It is getting dark."),
    count("I can let you have a candle. It is a short candle. The long ones were a cost."),
    gm("It is enough for the row and the column of the open town, and for the price you are looking at."),
    hero("And that's all I ever need. I KNOW. It's always all I ever need!"),
    gm("If one needed to see everything, nobody would ever finish anything."),
    count("One."),
    gm("I do apologise."),
  ],
  3: [
    hero("There's a town here that hasn't got a NAME."),
    count("Somebody asked me for a corner of the wall once. I never rubbed it out. It is so tidy."),
    hero("It's got a price from every single town. Somebody wrote them ALL in already. In a very neat..."),
    hero("Grandmaster."),
    gm("I see it."),
    hero("And its row's EMPTY. There's no way to anywhere from there!"),
    count("I always took that for a mistake."),
    gm("No. I do not think it is a mistake."),
    hero("..."),
    gm("Open the towns in turn. We shall see how well they counted."),
  ],
};

export const DELIVERED = [
  hero("It never changed. That whole column. It was right before I even STARTED."),
  gm("Yes."),
  hero("And when I opened it, NOTHING got cheaper. Nobody ever goes through there."),
  gm("It is not a place to go through. It is a place to stop."),
  hero("But why would you work it out from EVERY town? That takes AGES! You only need the town you're IN!"),
  gm("If you know which one that is."),
  hero("Well, of course you know which town you're..."),
  hero("..."),
  hero("They didn't know where YOU were."),
  gm("..."),
  hero("So they did all of them. So it'd be there, wherever you were coming from."),
  gm("..."),
  count("They asked me not to rub it out. That was all. I said, what name shall I put? And they said the person it was for would know."),
  hero("DO you know?"),
  gm("One has an idea."),
  count("..."),
  count("I was at eleven."),
];

export const LESSON = [
  gm("Now. How would you fill a wall with a great many towns?"),
  hero("Zero from each town to itself. Then the price of every road. Then NO WAY everywhere else."),
  gm("And then?"),
  hero("I open a town. And for every row, and for every column, I ask if it's cheaper through there. Then the next town. It's just three loops!"),
  count("Three."),
  hero("SORRY!"),
  gm("Which loop is on the outside?"),
  hero("The open town. If it's on the INSIDE, I ask each pair just the once, while half the wall's still empty. And I never come back to it."),
  gm("And if there is no way to the open town?"),
  hero("Then I leave it. No way with a present on top is still NO WAY."),
  gm("Good. Others once called this the Floyd-Warshall algorithm."),
  hero("Two people AGAIN! Did they know each other this time?"),
  gm("There were three. Another had written it down before either of them, and hardly anybody noticed."),
  hero("What was THAT one called?"),
  gm("Roy."),
  hero("That's not FAIR!"),
  gm("No. But the wall was right."),
];

export const AWAKE = [
  count("It's full. The whole wall."),
  count("I can't remember what one does when a thing is finished."),
  hero("You go HOME!"),
  count("Home is in Quill. That is eleven. It is a long way, eleven."),
  hero("It isn't eleven. Look. If you go through Ink and then Carry, it's THREE."),
  count("..."),
  count("Three?"),
  count("Has it been three all this time?"),
  hero("And... about the other sum. The Generous Road. Nobody's liked to tell you, but..."),
  count("It never ends. I know. I have known since the second year."),
  hero("WHAT? Then why did you keep COUNTING?"),
  count("It was a long way home."),
  gm("..."),
  hero("So what do we put for the answer?"),
  count("Put \"a lot\". I shall want my hat."),
  toll("And my appeal? From a town to itself?"),
  count("Nothing. It stays nothing."),
  toll("Then I shall write to somebody."),
  hero("You'd have to pay for the STAMP."),
  toll("..."),
  gm("The town without a name. Which road goes there?"),
  count("All of them. It is the last door on the post round. Whoever takes the round has to walk every road, and none of them twice. It starts behind the last gate."),
  hero("Has anybody ever DONE it?"),
  count("Somebody must have. They wrote down the prices."),
  gm("Then it can be done."),
  hero("Grandmaster? You're walking faster."),
  gm("It is getting late."),
];

export const AT_REST = [
  hero("How many words has the reply got now?"),
  gm("I asked the Accountant to add them up, before they left."),
  hero("AND?"),
  gm("It came to one."),
  hero("...Is it \"Dear\"?"),
  gm("It has been checked twice."),
];

/** What the Accountant says when they are asked, one after the other. */
export const ACCOUNTANT = [
  [
    hero("Can I ask you something?"),
    count("If there is no number in it."),
    hero("How old are you?"),
    count("..."),
    hero("Sorry."),
  ],
  [
    hero("If there's no house, where do you SLEEP?"),
    count("Between the thousands."),
  ],
  [
    hero("What's the furthest you ever got?"),
    count("Very far. Then somebody sneezed. It sounded like \"eight\"."),
    hero("Who was it?"),
    count("I live alone."),
  ],
];

/** The note on the empty desk. */
export const ACCOUNTANT_AFTER = [
  hero("There's a note. \"Gone home. It is only three.\""),
  hero("And under that: \"Please count to any number you like.\""),
  hero("..."),
  hero("SEVEN!"),
  hero("It's not the same."),
];

export const lost = (reason) => [
  gm(reason),
  count("I would have said so. But I was in the middle of something."),
  gm("The wall is wiped clean. Begin again with the first town."),
  count("First is a number too, if you think about it."),
];
