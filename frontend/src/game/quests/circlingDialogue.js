/**
 * Dialogue for the Circling Hall. How the two of them talk is described in
 * mistDialogue.js, and what the Echo is in whispersDialogue.js.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const echo = (text) => ({ speaker: "Echo", text });

export const BRIEFING = [
  hero("I went out of the door on the right, and I came in through the door on the left."),
  gm("Yes. The rooms all look alike."),
  hero("So it's a different room?"),
  gm("Sometimes."),
  hero("How do I tell?"),
  gm("You could leave a mark on the floor."),
  hero("Great! I'll just..."),
  gm("It will be wiped. It is a very clean temple."),
  hero("...So I could be walking in a circle right now and never know it."),
  gm("There was a visitor who did. We used to wave."),
  echo("I could come with you."),
  hero("The echo can WALK?"),
  gm("Twice as fast as you."),
  hero("...Do I walk slowly?"),
  gm("You walk with great care."),
];

export const RULES = [
  gm("Every path starts at the entrance. Some end at a wall. In others, the last room leads back into an earlier one."),
  gm("You and the Echo set out together. You may walk one room each, or let the Echo walk two while you walk one."),
  hero("And what will I be able to see?"),
  gm("Whether the Echo is in the room with you."),
  hero("That's it?"),
  gm("On a path that ends, the Echo will only ever be ahead of you."),
  hero("And if it isn't ahead? If it comes up behind me?"),
  gm("Then you know something about the path."),
  gm("Do not answer until the walk has proved it. The first path is drawn on the floor for you. The others are not."),
];

/** Said before a path begins, by the number of the path. */
export const NEXT_PATH = {
  1: [
    hero("It left before me and walked in BEHIND me! You can only do that in a circle."),
    gm("Precisely. It gained one room on you with every step, until there were none left."),
    gm("Now without the drawing."),
  ],
  2: [
    echo("Ow."),
    hero("It found the wall."),
    gm("It always finds the wall. It has never once slowed down for it."),
  ],
  3: [
    hero("Ends, or circles. I can tell now, without marking a thing."),
    gm("Good. And where does the circle begin?"),
    hero("...Where we met?"),
    gm("No. That is only where it caught you."),
    hero("Then how would ANYONE know?"),
    gm("Meet once. Then go back to the entrance alone, and leave the Echo where it stands."),
    gm("After that, walk one room each. No hurrying. The next room you meet in is the one."),
    hero("That can't possibly work."),
    gm("It is drawn on the floor again. Watch it work, and be annoyed."),
  ],
  4: [
    hero("It worked. I'm annoyed."),
    gm("From the entrance to the circle, and from your meeting to the circle: if you both keep walking, the distance comes out the same."),
    hero("Who FOUND that?"),
    gm("Someone who was lost for a very long time."),
    gm("Once more, in the dark. The lamp has a little oil. It is enough, if you do nothing twice."),
  ],
};

export const FOUND = [
  hero("Here. The circle begins here."),
  hero("...Wait. Listen. Footsteps."),
  gm("It repeats things."),
  hero("They're leaving. Now they're coming back."),
  echo("I forgot the bucket."),
  hero("That's the voice from the statues! The young one!"),
  gm("One should take a bucket, when one goes for water."),
  hero("They're leaving again. And coming back AGAIN. What did they forget this time?"),
  gm("Nothing. They stood at the door for a while."),
  hero("And the third time?"),
  gm("The third time, they did not come back."),
  hero("...You said 'they'."),
  gm("It is a very roomy word."),
  gm("Come and write this down, before we have to do it again."),
];

export const LESSON = [
  hero("One goes slowly and one goes fast. If there's a wall, the fast one finds it. If there's a circle, the fast one laps the slow one."),
  gm("And to find the beginning?"),
  hero("Put one back at the start. Same speed for both. They meet at the door of the circle."),
  gm("How many rooms did you have to remember?"),
  hero("None. Just where the two of us were standing."),
  gm("Others once called them Fast and Slow Pointers. Some prefer the Tortoise and the Hare."),
  hero("I'm the hare, right?"),
  gm("..."),
  echo("..."),
  hero("I'm the tortoise."),
  gm("The tortoise is very well thought of."),
];

export const CIRCLED = [
  hero("So the visitor who walked in circles. Did they ever get out?"),
  gm("Yes. They wrote it all down, and then they left by the side door."),
  hero("The side door that's locked now?"),
  gm("They locked it. They had had enough of doors."),
  hero("Something's dripping."),
  gm("There is water in one more of the cups on the altar. The Temple keeps count."),
  hero("Of what?"),
  gm("Of what is being remembered."),
  gm("Another veil has lifted, up by the altar. You will not need directions. You will hear the shouting."),
];

export const AT_REST = [
  hero("If you walk twice as fast as I do, does that make you the hare?"),
  gm("I have never been seen walking."),
  hero("That's not a no."),
  echo("That's not a no."),
];

export const lost = (reason) => [gm(reason), gm("Back to the entrance. This will be a different path. Or the same one. They do all look alike.")];
