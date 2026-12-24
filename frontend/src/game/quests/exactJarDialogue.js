/**
 * Dialogue for the Exact Jar. The Cooper makes the finest buckets on the mountain, and each of them
 * has exactly one problem. They are proud of all of them.
 *
 * The turn: whoever went for water bought two buckets, one of them "for somebody who is late". It was
 * never used, and the Cooper has mended it eleven times, so that it would be ready. Last week they
 * ordered a third one, and it is small.
 */
import { cooper, gm, hero } from "./waterDialogue";

export const BRIEFING = [
  cooper("Buckets! The finest buckets on the mountain!"),
  hero("This one's got a HOLE in it."),
  cooper("That is its problem. Each of my buckets has one problem. Never two."),
  hero("What about THIS one?"),
  cooper("No bottom."),
  hero("That's just a PIPE!"),
  cooper("The finest pipe on the mountain."),
  hero("Have you got ANY that work?"),
  cooper("Three. Their problem is that they can't stop. When they pour, they pour out the lot."),
  gm("We are looking for somebody with two buckets."),
  cooper("Every morning! They fill my jar on the way. Right to the brim, and not a drop over. This morning they were in a hurry."),
  hero("In a hurry WHERE?"),
  cooper("Up. They looked happy. So the jar is empty. If you fill it, I'll move my buckets off the stairs."),
  hero("Easy! The biggest one first!"),
  cooper("That's what my wet floor said."),
];

export const RULES = [
  gm("Do not begin with this jar. Begin with a jar that holds one."),
  hero("ONE? We need to fill the BIG one!"),
  gm("We shall get there. For every jar, ask only this: which bucket was the last one?"),
  gm("Before it was poured, there was less in the jar. That is a smaller jar, and you know its number already. Add one."),
  hero("And if there are three buckets, there are three smaller jars. And I take the one with the FEWEST."),
  gm("Yes. And if none of them can be filled, say so. Some jars can't be done. It is nobody's fault."),
  cooper("I blame the jar."),
];

/** Said before the next jar, by its number. */
export const NEXT_ROUND = {
  1: [
    cooper("Not a drop! Look at that! You could iron a shirt on it!"),
    hero("And I didn't start with the biggest bucket!"),
    cooper("They never do either. They stand there and think. It's lovely to watch."),
    gm("The next jar is larger. The buckets are too."),
  ],
  2: [
    hero("There's no bucket of ONE any more!"),
    cooper("I sold it to somebody very tidy."),
    hero("Then half of these jars can't be DONE!"),
    gm("Then say so, and go on. A jar that can't be filled is worth knowing about."),
    hero("And now it's SNOWING on them."),
    gm("You can still see the jars that matter. One for each bucket."),
  ],
  3: [
    cooper("This is it. The big one. My grandmother made it."),
    hero("What's its problem?"),
    cooper("It's thirteen."),
    hero("That's not a PROBLEM."),
    cooper("You haven't tried to fill it yet."),
  ],
};

export const DELIVERED = [
  cooper("To the brim. I'll have to sit down."),
  hero("So who ARE they? The one with the buckets?"),
  cooper("Never said. They bought two of them, years ago. \"One is for me,\" they said, \"and one is for somebody who is late.\""),
  gm("..."),
  hero("How late?"),
  cooper("Nobody ever used it. I have still mended it eleven times. They wanted it to be ready."),
  gm("..."),
  hero("Grandmaster? Are you all right?"),
  gm("There is something in my eye. It is probably a bucket."),
];

export const LESSON = [
  gm("Somewhere there is a jar as high as a house. It holds a hundred thousand."),
  cooper("That's my cousin's. Its problem is the ladder."),
  gm("Fill in the small jars one after the other, from nothing at all. For each of them, look back by every bucket, and keep the fewest."),
  hero("And what do I write for a jar that can't be done?"),
  gm("A number that is far too large. Then nobody will choose it by mistake. At the end, turn it into minus one."),
  hero("Why do they always want minus one?"),
  gm("It is the politest way to say no."),
];

export const AWAKE = [
  cooper("There! The stairs are free. Mind the buckets."),
  hero("There AREN'T any buckets."),
  cooper("Then it worked."),
  cooper("Wait. This one was ordered last week. It should go up with you."),
  hero("It's tiny. What's its problem?"),
  cooper("Hasn't got one. It's the only one I ever made. I was very worried about it."),
  hero("Who's it FOR? It's about MY size."),
  cooper("They said they'd know when they saw them."),
  gm("..."),
  hero("Why does everybody go QUIET when I ask things?"),
];

export const AT_REST = [
  hero("How do they carry TWO buckets and never spill?"),
  gm("They fill them to just below the brim."),
  hero("But the Cooper said to the BRIM."),
  gm("That is for other people."),
];

/** What the Cooper says when somebody asks, one after the other. */
export const COOPER = [
  [
    hero("What's this one's problem?"),
    cooper("It's a hat."),
  ],
  [
    hero("Have you ever thought about making something ELSE?"),
    cooper("I made a boat once."),
    hero("What was its problem?"),
    cooper("Guess."),
  ],
  [
    hero("Do you ever fix the problems?"),
    cooper("I did it once. Then it was just a bucket."),
  ],
];
export const COOPER_AFTER = [
  cooper("If you see them, tell them the handle holds. They'll know."),
  hero("They'll know WHAT?"),
  cooper("That the handle holds."),
];

export const lost = (reason) => [
  gm(reason),
  cooper("Ah. That will be the floor again."),
  hero("My SOCKS are wet!"),
  gm("Empty the jars, and begin again with the smallest."),
];
