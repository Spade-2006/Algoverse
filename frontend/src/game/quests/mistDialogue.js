/**
 * Dialogue for the Crimson Mist Corridor.
 *
 * How these two talk, in every Plains quest:
 * - The Grandmaster is calm and brief. He answers the question that was asked,
 *   not the one that was meant, and mentions danger slightly too late.
 * - The Hero complains, is right to, and works the method out alone.
 * - The joke comes first and the rule comes last, so the rule is remembered.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });

export const MIST_TOUCH = [
  hero("Wait. Why did I come over here?"),
  gm("You walked into the mist."),
  hero("No, I didn't."),
  gm("You said that last time."),
  hero("...Last time?"),
  gm("And the time before."),
  hero("What IS this stuff?"),
  gm("It takes whatever you are not holding on to."),
  hero("You could've put up a sign."),
  gm("There is a sign. You liked it."),
];

export const BRIEFING = [
  hero("You were behind me a minute ago."),
  gm("Yes."),
  hero("And now you're on the other side of the deadly fog."),
  gm("Yes."),
  hero("How did you get over there?"),
  gm("I walked."),
  hero("Great. Very helpful."),
  gm("There was a village here, once."),
  gm("Then there was the memory of a village."),
  hero("And now?"),
  gm("Now there is a very good view."),
  hero("What happened to it?"),
  gm("Someone forgot how it was made."),
  hero("That's all? Somebody forgot, and it just... went?"),
  gm("You asked me why AlgoVerse is dying."),
  hero("You said you'd only tell me if I was worth it."),
  gm("You have opened one gate and one barrier. I am being generous."),
  gm("The altar holds a ward. It covers three slabs, side by side."),
  hero("Could it cover four?"),
  gm("Three."),
  hero("What if I ask nicely?"),
  gm("Three."),
  gm("Find the three where the mist is calmest. Cross there."),
  hero("So I add up every group of three and take the smallest. Easy."),
  gm("The ones behind you said that as well."),
  hero("There's nobody behind me. Just a row of... oh."),
  gm("They were very thorough."),
];

export const RULES = [
  gm("The ward slides one slab at a time. It does not go back."),
  hero("Why not?"),
  gm("It has seen what is back there."),
  gm("When it moves, one slab arrives and one slab leaves. The ward adds what arrives. It can add."),
  hero("And what leaves?"),
  gm("You must tell it. It cannot remember. Between the two of you, there is nearly one whole wizard."),
  gm("And take the lantern. Leave it wherever the mist was weakest."),
  hero("Only one lantern?"),
  gm("There were nine. People kept forgetting to bring them back."),
  hero("And if I get something wrong?"),
  gm("Then the mist moves, and every number in it is new."),
  hero("So I can't just remember the answers?"),
  gm("Nobody ever could. You will have to remember how. It is the same all the way up the road."),
];

export const SECOND_PASS = [
  hero("Ha! That wasn't so bad."),
  gm("No. That was the edge of it."),
  hero("...The edge."),
  gm("The mist has noticed you now."),
  hero("Is that good?"),
  gm("It will stop showing you what you leave behind."),
  hero("So that's a no."),
  gm("Remember each slab until it leaves. Then let it go."),
  hero("That's oddly good advice."),
  gm("It was on the sign."),
];

export const PARTED = [
  hero("It's opening!"),
  gm("Three slabs. Walk."),
  hero("Is it safe?"),
  gm("Walk quickly."),
];

export const FAR_SIDE = [
  hero("You stood here and watched the whole thing."),
  gm("I did."),
  hero("You could have helped!"),
  gm("I nodded. Twice."),
  hero("I couldn't SEE you. There was FOG."),
  gm("How many times did you add three numbers together?"),
  hero("Seven. No, wait... once. Right at the start."),
  gm("And after that?"),
  hero("One left, one arrived. The middle never changed, so I never touched it."),
  gm("The others counted the middle. Every time."),
  hero("And that's why they're..."),
  gm("Thorough. Yes."),
  gm("Others once called it the Sliding Window."),
  hero("Let me guess. Now I have to build it."),
  gm("Write it down. Before you forget."),
  hero("I'm not going to forget."),
  gm("You liked the sign."),
];

export const MIST_LIFTED = [
  gm("Look behind you."),
  hero("It's gone. All of it!"),
  gm("You gave it something to remember."),
  hero("So that's what the Codex is for. It's not a prize. It keeps this place alive."),
  gm("You are quicker than the last one."),
  hero("What happened to the last one?"),
  gm("You walked past them."),
  hero("..."),
  hero("You really need to work on your compliments."),
  gm("There are engines in the hills to the east. They have been firing for centuries."),
  hero("Firing at what?"),
  gm("Whoever takes that road."),
  hero("And which road do I take?"),
  gm("That road."),
];

export const AT_REST = [
  hero("Are you ever going to tell me your name?"),
  gm("I told you. By the mist."),
  hero("...You did?"),
  gm("You said it was a nice name."),
];

export const wardBreaks = (reason) => [gm(reason), gm("The ward is broken. The mist has moved. Begin again.")];
