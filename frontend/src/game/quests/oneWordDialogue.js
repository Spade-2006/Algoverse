/**
 * Dialogue for One Word. The spring, a full bucket, and nobody.
 *
 * All this time the reply said "Dear". It was the wrong word, but only three changes away from
 * the right one. The turn: from up here one can see the house, and there is smoke from the chimney.
 * Neither of them lit a fire. What they find there is in waterDialogue.js.
 */
import { gm, hero, mule } from "./waterDialogue";

export const BRIEFING = [
  hero("There's the SPRING! And there's a BUCKET!"),
  hero("It's full. And the water's still going ROUND in it!"),
  gm("Then it was put down a moment ago."),
  hero("Why would you carry a bucket all the way up here, and fill it, and then LEAVE it?"),
  gm("To be quicker."),
  hero("HELLO?"),
  hero("..."),
  hero("Come ON! It's all DOWNHILL from here! Why are you sitting DOWN?"),
  gm("In a while I may have to say something. I should like it to be the right word."),
  hero("You've had a word for AGES. It's \"Dear\"."),
  gm("It is a good word. But it is the beginning of something. I do not want to begin something. I want to arrive."),
  hero("..."),
  hero("So you need a DIFFERENT word."),
  gm("Not very different, I think. Let us practise on some others first."),
  mule("No."),
  gm("We have that one already."),
];

export const RULES = [
  gm("One change is to cross out a letter, to put one in, or to turn one into another."),
  hero("How do I know which one's BEST?"),
  gm("Ask smaller questions. How many changes from the beginning of this word to the beginning of that one?"),
  gm("From above, you cross out a letter. From the left, you put one in. From the corner, you turn one into the other, and that is one more each time."),
  gm("But if the two letters are the same, you keep it. That costs nothing."),
  hero("I like it when things cost nothing."),
  gm("Do not say it so loudly. Somebody might come."),
];

/** Said before the next word, by its number. */
export const NEXT_ROUND = {
  1: [
    hero("You could practise words you'd actually SAY, you know."),
    gm("I am working up to it."),
    hero("Give me a harder one, then."),
  ],
  2: [
    hero("It's snowing on the LETTERS."),
    gm("The row above, and this one. You know how it goes by now."),
    hero("I DO, actually."),
    gm("Yes. I had noticed."),
  ],
  3: [
    gm("This is the last one."),
    hero("\"Dear\". That's YOUR word."),
    gm("And that is what I would like it to become."),
    hero("..."),
    hero("\"HERE\"? That's what you want to say? After all this TIME? \"HERE\"?"),
    gm("It is short. But I walked a long way for it."),
  ],
};

/** After a mistake in the last word, which can't be another one. */
export const PRACTISE_FIRST = [
  hero("Can I try it again?"),
  gm("Not at once. I would like it to be right, and not only remembered. Practise on one more first."),
];

/** Before the last word, when it was tried before. */
export const BACK_AGAIN = [
  hero("NOW can we do yours?"),
  gm("Yes. From \"Dear\" to \"Here\", as before."),
  hero("I'm not going to remember it. I'm going to WORK IT OUT."),
  gm("That is all I have ever wanted to hear."),
];

export const DELIVERED = [
  hero("The D turns into an H. You keep the E. And then two little things at the end."),
  hero("That's THREE! It was only ever three changes AWAY!"),
  gm("It took me rather longer than that."),
  hero("Say it, then."),
  gm("Here."),
  hero("..."),
  hero("It's GOOD."),
  gm("It needs the right door."),
];

export const LESSON = [
  gm("One more table. Then we go home."),
  hero("For very long words?"),
  gm("Fifteen hundred letters each. Somebody else may be trying to change a whole letter into another one."),
  gm("The first row is an empty word: put everything in. The first column is the other way round: cross everything out."),
  hero("And then the same as on the ice. The corner for nothing if the letters are the same, and otherwise the least of the three, and one more."),
  gm("..."),
  hero("What?"),
  gm("Nothing. I was only listening. You explained that very well."),
];

export const AWAKE = [
  hero("DONE! Can we GO now?"),
  gm("Yes. I am ready."),
  hero("Look! You can see the house from here! And the salt! And the... Grandmaster?"),
  gm("Yes?"),
  hero("There's smoke coming out of the chimney."),
  gm("..."),
  hero("Did YOU light a fire before we left?"),
  gm("No."),
  hero("Neither did I."),
  gm("..."),
  hero("..."),
  gm("Bring the bucket."),
];

export const AT_REST = [
  hero("You can still see the smoke."),
  gm("I am looking at it."),
];

/** At the full bucket. */
export const BUCKET = [
  hero("It's right up to the... no. It's JUST below the brim."),
  gm("That is how one carries it."),
];

export const lost = (reason) => [
  gm(reason),
  hero("Now it doesn't say ANYTHING."),
  gm("I have written that one many times. Smooth out the snow, and begin again."),
];
