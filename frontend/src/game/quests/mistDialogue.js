/**
 * Dialogue for the Crimson Mist Corridor.
 *
 * The Grandmaster's voice: short sentences. He answers the question that was
 * asked, not the one that was meant. He never praises outright and never
 * explains the method; the Hero has to say it.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });

export const MIST_TOUCH = [
  hero("What was I... why did I come over here?"),
  gm("Step back."),
  hero("The mist. I had a thought, and then I didn't."),
  gm("It takes whatever is not being held."),
  hero("Is that supposed to be comforting?"),
  gm("No."),
];

export const BRIEFING = [
  gm("You are on the wrong side."),
  hero("And you're on the right one. How did you get over there?"),
  gm("I walked."),
  hero("Of course you did."),
  gm("There was a village here. Then there was the memory of a village."),
  hero("And now there's this. What happened?"),
  gm("Someone forgot how it was made."),
  hero("That's all? Someone forgot?"),
  gm("That is all it has ever taken."),
  gm("You once asked me why AlgoVerse is dying."),
  hero("You said you'd tell me if I was worth it."),
  gm("Look around you."),
  hero("..."),
  gm("The altar holds a ward. It covers three slabs. Never two. Never four."),
  gm("Nine slabs. Seven places it can stand. One is calmer than the rest. Cross there."),
  hero("So I add up all seven and pick the smallest."),
  gm("Three numbers, seven times over. The ones behind you did that."),
  hero("Those are graves behind me."),
  gm("They were very thorough."),
];

export const RULES = [
  gm("The ward slides one slab at a time. Never back. What it leaves, the mist takes."),
  gm("So do not ask what lies under it. Ask what changed."),
  gm("And take a lantern. You have only the one. Let it stand where the mist was weakest."),
];

export const SECOND_PASS = [
  hero("That wasn't so bad."),
  gm("That was the edge of it."),
  hero("There's more?"),
  gm("The mist has noticed you. It will no longer show you what you leave behind."),
  hero("Then I'll have to remember it."),
  gm("Only until it leaves. Then let it go. You will find that is the harder half."),
];

export const PARTED = [
  hero("It's opening."),
  gm("Three slabs. Walk."),
];

export const FAR_SIDE = [
  hero("You stood there and watched the whole thing."),
  gm("I did."),
  hero("You could have helped."),
  gm("How many times did you add three numbers together?"),
  hero("Seven. No... once. At the very start."),
  gm("And after that?"),
  hero("One left, one arrived. The middle never changed, so I never touched it."),
  gm("The others counted the middle every time. The mist was patient with them."),
  gm("There was a name for what you did. The Sliding Window."),
  hero("And now you want me to build it."),
  gm("I want you to write it down. Before you forget."),
];

export const MIST_LIFTED = [
  gm("Look behind you."),
  hero("It's gone. All of it."),
  gm("You gave it something to remember."),
  hero("That's what the Codex is for. It isn't a reward. It's... keeping this place alive."),
  gm("You are quicker than the last one."),
  hero("The last one? What happened to the last one?"),
  gm("You walked past them."),
  hero("..."),
  gm("There are engines in the hills to the east. They have been firing since before I had a name."),
  hero("At what?"),
  gm("Whatever crosses the river. Follow the road, when you have rested."),
];

export const AT_REST = [
  hero("Are you ever going to tell me your name?"),
  gm("I was hoping you would remember it."),
];

export const wardHolds = (reason) => [gm(reason), gm("The ward holds. It will not hold twice.")];
export const wardBreaks = (reason) => [gm(reason), gm("The ward is broken. The mist has moved. Begin again.")];
