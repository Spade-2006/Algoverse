/**
 * Dialogue for the After-Yous. How the Hero and the Grandmaster talk is described in
 * mistDialogue.js.
 *
 * The clerks are so polite that nobody has gone in first for two years. Neither of the two
 * at the door would ever tell anyone their name before the other one has, so they are only
 * "a Clerk" and "another Clerk". Under the manners there is something else: the first line of the
 * attendance book belongs to somebody, and they are all keeping it free.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const clerk = (text) => ({ speaker: "A Clerk", text });
const another = (text) => ({ speaker: "Another Clerk", text });

export const BRIEFING = [
  clerk("After you."),
  another("No, no. After YOU."),
  clerk("I could not possibly."),
  hero("That's a door. It's JUST a door. Where's the rest of the building?"),
  gm("It fell in the lake. Somebody was holding the door at the time."),
  hero("But then you can walk round it! Look! I'm walking round it!"),
  clerk("How very brave."),
  another("And how very rude."),
  gm("There are twelve clerks. Each of them let the others go first, and took a step back to make room. And then another step."),
  hero("So THAT'S why they're all standing on different islands."),
  gm("That was the autumn before last."),
  hero("Why doesn't somebody just go IN?"),
  gm("Some of it is manners. Most of it is work. Nobody can stamp a letter until the stamps are unlocked. Nobody can unlock the stamps until the key is found."),
  hero("So everybody's waiting for somebody. Is there ANYBODY who isn't?"),
  gm("That is a very good question. None of them has dared to ask it, in case the answer was their own name."),
  clerk("After you."),
  hero("STOP it."),
];

export const RULES = [
  gm("A ribbon runs from each clerk to whoever is waiting for them. Count the ribbons that arrive at a clerk, and write down the number."),
  hero("The ones that arrive. Not the ones that lead away."),
  gm("Those are somebody else's trouble."),
  gm("When everybody has a number, call in a clerk with a zero."),
  hero("And everybody who was waiting for that one..."),
  gm("Must be told. Once each. Then their number goes down by one."),
  hero("So then somebody ELSE gets to zero! And I call them! And it just keeps going!"),
  gm("That is how it was meant to work. The rules have been hanging on the wall for sixty years."),
  hero("What wall?"),
  gm("..."),
];

/** Said before a shift begins, by its number. */
export const NEXT_ROUND = {
  1: [
    hero("Six people went through a DOOR! That's the most exciting thing that's happened here in two years!"),
    clerk("I was not the first. I should like that written down."),
    another("Nobody was first. Somebody merely went in before the others."),
    hero("Sometimes there were two zeros, though. Did it matter which one I called?"),
    gm("No. If one of them had been waiting for the other, they would not have had a zero."),
    hero("So I never have to plan the whole day. I just have to find somebody who can start NOW."),
    gm("Yes. Then the day arranges itself. The next shift has more to say to each other."),
  ],
  2: [
    hero("There's fog coming in. There's ALWAYS fog coming in. Do you bring it with you?"),
    gm("The clerks have counted for themselves this time. All their numbers are in the attendance book."),
    hero("So I can't see the ribbons, but I can see the numbers. That's... actually enough, isn't it?"),
    gm("Nearly. When somebody goes in, look at their ribbons, and tell those who were waiting."),
    gm("I should also mention that a shift does not always end with everybody inside."),
    hero("What, there's no zero left and somebody's still OUT there?"),
    gm("Then each of those is waiting for another of those."),
    hero("In a CIRCLE. After you, after you, after you, all the way round."),
    gm("If that happens, say so. But not while there is a zero."),
  ],
  3: [
    hero("Can't I just PUSH one of them?"),
    gm("Somebody tried that. They were given an apology, and stepped back by one more island."),
    hero("Who tried?"),
    gm("It was a very long autumn."),
    hero("How many have we got left?"),
    gm("One shift. All twelve of them. This is the one where it stopped."),
    clerk("All twelve? Then who would go first?"),
    another("After you."),
  ],
};

export const DELIVERED = [
  hero("It's a CIRCLE! There's no zero left! They're all waiting for each other, and they'll wait FOREVER!"),
  gm("Are you certain?"),
  hero("Everybody who could ever go in has GONE in. If one of these could start, they'd have a zero."),
  clerk("We did wonder."),
  another("We did not like to say."),
  hero("So what do we DO?"),
  gm("A circle has no beginning. Somebody has to give it one. Then one of them must stop waiting, without any good reason."),
  hero("Right. Hold the door."),
  gm("I am holding it."),
  hero("AFTER ME!"),
  clerk("Oh, thank goodness. Somebody rude."),
  hero("Can I see the attendance book? Is everybody in it who EVER worked here?"),
  another("Every morning, in the order in which they came."),
  hero("There's one name that's always first. For years and years. But I can't read it, it's all smudged."),
  clerk("That one was here before any of us. They lit the lamps, and put the kettle on. Then they stood at the window for a while."),
  hero("What were they looking at?"),
  another("The road."),
  hero("And here it stops. There's a different name. But it's on the SECOND line. The first one's empty. It's empty on every page after that!"),
  clerk("One does not simply sign on somebody else's line."),
  another("They might be late."),
  hero("...That's not manners at all. You're keeping somebody's place."),
  clerk("..."),
  another("..."),
  hero("Grandmaster, can YOU read the name? You've got your thumb on it."),
  gm("It is smudged."),
  hero("It wasn't THAT smudged before you put your thumb on it!"),
  gm("The ink is old. You should write down how the numbers work."),
];

export const LESSON = [
  hero("First I count. Everybody gets a number, for how many they're waiting for. And everybody with a zero joins the line."),
  gm("And then?"),
  hero("I take one out of the line and write them down. Then I tell everybody who was waiting for them. Minus one each. Whoever gets to zero joins the line."),
  gm("When do they join it?"),
  hero("Right THEN. I don't walk round all of them again to look for a zero."),
  gm("Good. In the trial there are two hundred thousand clerks in one long row. If you walk round for every zero, you will be out there until the autumn after next."),
  gm("And how will you know that there was a circle?"),
  hero("I count how many I wrote down. If somebody's missing, they're in a circle, or stuck behind one. Then the answer's an empty list."),
  gm("Others once called it Topological Sort."),
  hero("What's it got to do with TOPS?"),
  gm("Nothing."),
  hero("But the ones at the top go first!"),
  gm("Then it has something to do with tops."),
];

export const AWAKE = [
  clerk("Good morning. We have begun."),
  another("We are only two years behind."),
  hero("The door's open! And they're all... where ARE they? I looked behind it. There's nobody there."),
  gm("No. They are in."),
  hero("In WHERE? It's just a DOOR!"),
  gm("They are at work. One should not disturb them."),
  hero("Well, that's another heap gone from the office. Two to go!"),
  hero("They left the first line empty again. Did you see?"),
  gm("Yes."),
  gm("I saw."),
  hero("So who ELSE was here back then?"),
  gm("The ropes were. They tied these islands together before there was an office. The oldest one is on the south-east side."),
  hero("Then let's go and look at it!"),
  gm("We shall, as soon as the south-east side comes back."),
];

export const AT_REST = [
  hero("Hello? Is anybody in?"),
  clerk("Do come in."),
  another("After you."),
  hero("Oh no. No, no, no. We are NOT starting that again."),
  gm("I have been holding this door for quite some time."),
  hero("Then let GO of it!"),
  gm("That would be rude."),
];

/** What the two at the door say when the hero talks to them, one after the other. */
export const POLITE = [
  [
    hero("Which one of you was here first?"),
    clerk("They were."),
    another("They were."),
  ],
  [
    clerk("Your shoelace is undone."),
    hero("Oh! Thanks! ...So is yours."),
    clerk("I know. I was waiting for you to tie yours."),
  ],
  [
    hero("Why don't you both go in at the same TIME? You'd fit!"),
    clerk("We would have to agree on a moment."),
    another("Whenever you like."),
    clerk("No, no. Whenever YOU like."),
  ],
];

export const lost = (reason) => [
  gm(reason),
  clerk("How dreadful. I blame myself."),
  another("No, no. I blame MYself."),
  gm("Everybody has stepped back to where they were. Begin again."),
];
