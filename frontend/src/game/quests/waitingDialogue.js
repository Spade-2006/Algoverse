/**
 * Dialogue for the Waiting Hall. How the two of them talk is described in
 * mistDialogue.js, and what the Echo is in whispersDialogue.js.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const echo = (text) => ({ speaker: "Echo", text });

export const BRIEFING = [
  echo("Please take a number."),
  hero("There's nobody at the desk."),
  gm("There has not been for some time. Take a number."),
  hero("...Four million and one."),
  gm("Now serving: four."),
  hero("FOUR?"),
  gm("Number three was complicated."),
  hero("What are they all waiting for?"),
  gm("Water. Someone went to fetch it. They were told to form an orderly line until it came."),
  hero("How long ago was that?"),
  gm("It is a very orderly line."),
  hero("Can't they just... go home?"),
  gm("They would lose their place."),
  hero("Fine. I'm the desk now. Who's next?"),
];

export const RULES = [
  gm("Whoever came first is served first. That is the whole of the law here."),
  gm("Each spirit hands you a stone tablet with their number. There is room for two piles."),
  hero("A pile! I know piles. Last one in, first one out."),
  gm("Yes."),
  hero("...That's exactly the wrong way round."),
  gm("Yes. The last to arrive would be delighted. The rest would riot, quietly, in order."),
  hero("So what do I do with two of them?"),
  gm("You may pour one pile onto the other. The tablet on top goes over first, and ends up at the bottom."),
  hero("So a pile that's backwards, poured out, is..."),
  gm("Think about when to do it. They keep arriving."),
];

/** Said before a line begins, by its number. */
export const NEXT_LINE = {
  1: [
    hero("Pouring turned them around! The oldest came out on top."),
    gm("Backwards, twice, is forwards. Most of my career was built on that."),
    gm("Now some will arrive while you are still serving the others."),
  ],
  2: [
    hero("If I pour while there's still somebody on the serving pile, the new ones land on top of them."),
    gm("Precisely. There is no quicker way to upset someone who has waited since before roads."),
    gm("The tablets are heavy. From here on, you have strength to lift each one twice."),
    hero("Once when they hand it to me, and once when I pour."),
    gm("I did not say that. But yes."),
  ],
  3: [
    gm("The last of the line. It is late, and the lamps are going out. You will read only the top of each pile."),
    hero("What numbers are we up to?"),
    gm("Three million, nine hundred and ninety-nine thousand, nine hundred and ninety-one."),
    hero("We did FOUR MILLION of them?"),
    gm("You were very efficient. I did not like to interrupt."),
  ],
};

export const SERVED = [
  echo("Now serving: four million and one."),
  hero("That's... that's ME!"),
  gm("Congratulations. How may the desk help you?"),
  hero("I'm the desk."),
  gm("Then it will not be long."),
  hero("Wait. There's a gap. Everyone's gone, but there's still a space on the floor. Like somebody was standing there."),
  gm("No one was. It was being kept."),
  echo("They are just behind me."),
  echo("They are just behind me."),
  hero("It's the tired one. From the argument."),
  gm("Every day, someone asked whether that place was taken. Every day, they said the same thing."),
  hero("They kept a place in line for whoever went to get the water."),
  gm("..."),
  hero("How long did they keep it?"),
  gm("You have just been serving this line. You tell me."),
  gm("Come. Write it down, while my eyes are only dusty."),
];

export const LESSON = [
  hero("One pile for arriving. One pile for serving. When the serving pile's empty, I pour the other one over, and the oldest is on top."),
  gm("And if the serving pile is not empty?"),
  hero("Hands off. Everyone on it came before everyone who's still arriving."),
  gm("How much work was each tablet?"),
  hero("Two lifts. Even if one pour takes forever, nobody gets poured twice."),
  gm("First in, first out. Others once called it a Queue."),
  hero("Spelled how?"),
  gm("One Q. Then four letters, waiting in line behind it."),
  hero("...That's actually good."),
  gm("I have had a great deal of time."),
];

export const CLOSED = [
  hero("So that's all four halls."),
  gm("Yes."),
  hero("Somebody was thirsty. Somebody went. They forgot the bucket, and they came back for it, and they stood at the door, and then they were gone."),
  gm("..."),
  hero("And somebody else kept their place in line. For years."),
  gm("You listen very well, for someone who talks so much."),
  hero("The last cup's full. What happens now?"),
  gm("The altar is thinking. It is not ready to say what about."),
  hero("How long does an altar think?"),
  gm("Take a number."),
];

export const AT_REST = [
  hero("Nobody's waiting any more. It looks so much bigger."),
  gm("You could stand in the line, if you like. You would be first."),
  hero("...Actually, that does sound nice."),
];

export const lost = (reason) => [gm(reason), gm("They are forming the line again. They are rather good at it.")];
