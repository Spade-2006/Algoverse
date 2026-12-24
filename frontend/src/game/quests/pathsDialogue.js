/**
 * Dialogue for the Two Paths. How the two of them talk is described in
 * mistDialogue.js, and what the Leaves are in arborDialogue.js.
 *
 * This is where the Arbor's story turns. One traveller carried a bucket and one a
 * lantern, and they never met. The Hero works it out. Nobody says who they were.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const leaves = (text) => ({ speaker: "Leaves", text });

export const BRIEFING = [
  leaves("Nine came this way. And a horse."),
  gm("Two came this way."),
  leaves("Nine."),
  hero("Was there at least a horse?"),
  gm("There was never a horse."),
  leaves("The horse says otherwise."),
  hero("There are footprints. Old ones. And here's a dent, like somebody kept putting down a... a bucket."),
  gm("Yes."),
  hero("And drips of wax over here. That one had a lantern."),
  gm("Yes."),
  hero("You're not going to tell me who they were, are you?"),
  gm("I am going to tell you that both came in at the top, and that the trail forks downhill, and never joins again."),
  hero("So they walked together for a while, and then they split up!"),
  gm("They walked the same way. That is not together."),
  hero("...Where did they split up?"),
  gm("That is a very good question. Ask the signposts."),
];

export const RULES = [
  gm("There is a signpost at every place. It says one thing to the fork above it: who can be found here, or anywhere below."),
  hero("The bucket, the lantern, both, or nobody."),
  gm("It has not looked. Signposts do not walk. It knows who stopped right beside it, and what its two sides told it."),
  hero("So I start at the bottom, where there's nothing further down to ask."),
  gm("You write the answers. If one of them is wrong, every post above it will repeat the mistake with great confidence."),
  hero("Like the leaves."),
  leaves("Like the THIEVES?"),
  gm("When the top one has spoken, walk down again, and show me the place where their ways part. You may point once."),
];

/** Said before a trail begins, by its number. */
export const NEXT_TRAIL = {
  1: [
    hero("Lots of posts said both. Every one above the right one, all the way to the top!"),
    gm("Of course. If both are below you, they are also below whoever is above you."),
    hero("So it's the LAST one that says both. The lowest."),
    leaves("The slowest."),
    gm("This is another evening, another year. They walked it many times."),
    hero("Both of them? Every year?"),
    gm("Mind the step."),
  ],
  2: [
    hero("They keep splitting up in different places. Didn't they ever just wait for each other?"),
    gm("Each of them did."),
    hero("Then why didn't they..."),
    gm("Not on the same night."),
    hero("..."),
    gm("It is getting dark. You will see one post, and what its two sides have said. This time, one of them had already stopped on the way that the other one took."),
    hero("Then they walked RIGHT PAST each other?"),
    gm("Only the footprints did."),
  ],
  3: [
    hero("One of the two can BE the place. I nearly forgot to ask the person standing next to me."),
    gm("It is the most common way to miss somebody."),
    hero("Grandmaster, that one sounded sad."),
    gm("It was a remark about signposts."),
    leaves("The last one is the longest."),
    leaves("The last one is the STRONGEST."),
    hero("Come on. Let's find them."),
  ],
};

export const FOUND = [
  hero("Here. This is it. There's a flat stone, and... two cups."),
  gm("Two."),
  hero("One's got wax on it. The other one's been washed. Really, REALLY washed."),
  gm("Go on."),
  hero("The one with the bucket sat here and waited, and left a cup for the other one. Then went home."),
  hero("And the one with the lantern came, on some other night, and saw a cup, and thought... what a nice place. Somebody left a cup."),
  gm("..."),
  hero("And left one too. And neither of them KNEW! They were both here! EVERY YEAR! They were looking for EACH OTHER!"),
  leaves("Two came this way."),
  leaves("Two came this way."),
  gm("There you are. It only took them four thousand years to count."),
  hero("How do you make a joke NOW?"),
  gm("With great care."),
  hero("..."),
  gm("Leave the cups where they are, please. And write it down."),
];

export const LESSON = [
  hero("Every place asks its left side and its right side. If only one of them has found somebody, pass that on. If neither has, say nobody."),
  gm("And if both have?"),
  hero("Then the bucket's on one side and the lantern's on the other, and this is where they split up. Nobody lower down could have known."),
  gm("And if one of them is standing right here?"),
  hero("Then I say so, and I don't even need to look further down. If the other one's below, this is still the place."),
  gm("You asked every place once, and never remembered the way."),
  hero("It's the roots again! Left side, right side, and then me. I just had to wait until they'd both answered."),
  gm("Others once called it the Lowest Common Ancestor."),
  hero("That's a horrible name for two people having a cup of tea."),
  gm("They did not have it together. But yes."),
];

export const AWAKE = [
  leaves("Four branches!"),
  leaves("Poor branches!"),
  hero("Only one left. Grandmaster, did they ever write to each other?"),
  gm("What makes you ask?"),
  hero("If I went away for water and couldn't come back, I'd write. I'd say where I was. I'd say sorry."),
  gm("There is a hollow tree on the east side. It is full of letters."),
  hero("So they DID write!"),
  gm("One of them did. Writing is the easy part."),
  hero("What's the hard part?"),
  gm("The stamp."),
];

export const AT_REST = [
  hero("Can we stay for a bit?"),
  gm("Of course."),
  leaves("Two are sitting here."),
  leaves("Nine are sitting here."),
  leaves("The horse is standing."),
];

const RESTARTS = {
  misheard: [leaves("We would never repeat something wrong."), gm("The posts have been wiped. Begin again at the bottom.")],
  pointed: [hero("Sorry. It LOOKED like a good place to split up."), gm("The rain has washed out the prints. Here are some others.")],
};

export const lost = (reason, isMisheard) => [gm(reason), ...RESTARTS[isMisheard ? "misheard" : "pointed"]];
