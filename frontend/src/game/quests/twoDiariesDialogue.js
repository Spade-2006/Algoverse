/**
 * Dialogue for the Two Diaries. Nobody else is here. There is only a fire that is still warm, and
 * a book on a bench.
 *
 * The turn: both of them wrote down the same quiet day. On the last page, written today, it says that
 * they went home by the upper path. There are two paths, so they have already passed each other.
 */
import { gm, hero } from "./waterDialogue";

export const BRIEFING = [
  hero("A FIRE! It's still warm! They were just HERE!"),
  gm("They have a gift for it."),
  hero("And there's a book on the bench. It's the neat hand. It's a DIARY!"),
  gm("One does not read other people's diaries."),
  hero("On the front it says \"For whoever is late\"."),
  gm("..."),
  gm("That does change things."),
  hero("\"Rain. Rain. Sun. Argued about a duck.\" WHAT duck?"),
  gm("There was a duck."),
  hero("Do YOU keep a diary?"),
  gm("I keep a few notes."),
  hero("That's a DIARY."),
  gm("It has fewer feelings in it."),
  hero("Let me SEE! \"Rain. Sun. Rain. Argued about a duck.\" It's the same WALK! You were both THERE!"),
  gm("We wrote different things down. I leave out the days on which I was wrong."),
  hero("Is that a lot of days?"),
  gm("It is a thin book."),
];

export const RULES = [
  gm("Lay the two next to each other. If two days are the same, tie them together with a thread."),
  hero("ANY two that are the same?"),
  gm("One thread for each day, and no thread may cross another. What came later in one came later in the other."),
  hero("So if I tie the first rain to the LAST rain..."),
  gm("Then nothing fits in between, and that was a good walk. Tie as many as you can. And say when there can't be any more."),
];

export const TABLE_RULES = [
  gm("In every place stands the most threads for the days so far. Look only at the last two days."),
  hero("If they're the same, I tie them. One MORE than before both of them."),
  gm("And if not, one of the two is not needed. Leave out the one or the other, and keep the larger number."),
];

/** Said before the next pages, by its number. */
export const NEXT_ROUND = {
  1: [
    hero("There! That's all the days you BOTH had!"),
    gm("I had forgotten the second rain."),
    hero("They didn't."),
    gm("No. They would not have."),
    gm("The next pages are longer."),
  ],
  2: [
    hero("My threads are getting all TANGLED. How long is this diary?"),
    gm("Rather long. Let us do it with a table. Your days go down the side, theirs go along the top."),
    ...TABLE_RULES,
    hero("That's it? No tangles?"),
    gm("A table can't tangle. It is its best quality."),
  ],
  3: [
    hero("It's snowing on the diaries!"),
    gm("Only on the old rows. You need this one, and the one above."),
    hero("You're not even WORRIED about them?"),
    gm("I know how it goes. I was there."),
  ],
};

export const DELIVERED = [
  hero("Look at THIS one. You both wrote it. The same day, the same WORDS."),
  hero("\"Tea. Nobody said anything. It was a good day.\""),
  gm("..."),
  gm("Yes."),
  gm("It was."),
  hero("..."),
  hero("Are we not saying anything NOW?"),
  gm("We were not."),
  hero("Sorry."),
];

export const LESSON = [
  gm("Both books go on for a long time. Fifteen hundred days each."),
  hero("You were THERE for fifteen hundred days? And you wrote down RAIN?"),
  gm("It was very thorough rain."),
  gm("Write it down in general. If the last two days are the same, take both off, and add one thread. If not, try without the one and without the other."),
  hero("But that asks the same thing over and over AGAIN."),
  gm("It does. So put the answers in a table, and begin with the empty books. Two empty books have no threads."),
];

export const AWAKE = [
  hero("There's something on the LAST page! It's got TODAY on it!"),
  hero("\"The water is further up this year. If anybody comes: the kettle is at home.\""),
  hero("\"I shall take the upper path back. The view is better.\""),
  gm("..."),
  hero("The UPPER path?"),
  hero("There are TWO PATHS?!"),
  gm("It would appear so."),
  hero("So while WE were coming UP..."),
  gm("I suggest that we walk a little faster."),
  hero("You're RUNNING!"),
  gm("I am walking a LOT faster."),
];

export const AT_REST = [
  hero("Did you two ever stop arguing about the duck?"),
  gm("It is not that kind of argument."),
  hero("What kind IS it?"),
  gm("The kind one keeps."),
];

/** At the fire, one after the other. */
export const CAMP = [
  [
    hero("There are two dents in the snow on the bench. Next to each other."),
    gm("One of them is from the bucket."),
    hero("Oh."),
  ],
  [
    hero("They left us some WOOD."),
    gm("They left somebody some wood."),
    hero("That's US. We're somebody."),
  ],
];

export const lost = (reason) => [
  gm(reason),
  hero("Everything's TANGLED!"),
  gm("Threads can be untied. That is the best thing about threads. Begin again."),
];
