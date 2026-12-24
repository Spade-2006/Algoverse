/**
 * Dialogue for the Least Rope, and the end of the Paper Isles. How the Hero and the
 * Grandmaster talk is described in mistDialogue.js, and what the Signposts are in
 * islesDialogue.js.
 *
 * The island with the cup comes back, and can be tied at last. The neat hand ran the office,
 * and left. One letter was sent after all, and lay here because there was no bridge. The Hero
 * understands who wrote it and who it was for, and never says so.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const signpost = (text) => ({ speaker: "Signpost", text });
const eleven = (text) => ({ speaker: "Captain of Eleven", text });
const one = (text) => ({ speaker: "Captain of One", text });
const red = (text) => ({ speaker: "Red Postmaster", text });
const blue = (text) => ({ speaker: "Blue Postmaster", text });
const clerk = (text) => ({ speaker: "A Clerk", text });
const another = (text) => ({ speaker: "Another Clerk", text });

export const BRIEFING = [
  signpost("That way is the Office."),
  hero("I know. I've just come from there."),
  signpost("Then you know EVERYTHING."),
  hero("Grandmaster! I've got the rope! Where do you want it?"),
  gm("There. A little to the left."),
  hero("It's REALLY heavy!"),
  gm("Yes. A little more to the left."),
  hero("So what's in the last heap? You said it was for everybody."),
  gm("It is a notice. It goes from island to island, and each of them reads it and passes it on."),
  hero("What does it SAY?"),
  gm("\"The bridges will be closed on Thursday.\""),
  hero("WHICH Thursday?"),
  gm("Nobody could tell them. So the bridges have stayed closed, to be on the safe side."),
  gm("Every island must be joined to all the others. How far round the notice has to go does not matter."),
  hero("Then let's tie EVERYTHING to EVERYTHING!"),
  gm("There is one roll of rope."),
  hero("There's a label on it. It says \"Enough\". In really neat handwriting."),
  gm("..."),
  gm("Then it is enough for the least that will do. Not for one knot more."),
];

export const RULES = [
  gm("These are all the ropes that could be tied. The number is how much of the roll each one takes."),
  hero("That one's huge, and they're right NEXT to each other!"),
  gm("There is a hole between them. The rope must go down, and come up again."),
  hero("How deep's the hole?"),
  gm("About half of the number."),
  gm("Take the shortest rope that is left. If its two ends are on different rafts, tie it. If they are on one raft already, leave it."),
  hero("And then the next shortest. And that's IT? Shouldn't I plan ahead?"),
  gm("There is nothing to plan. Those two rafts must be joined by something, and nothing shorter is left that could do it."),
  hero("What about the GOLD one? Look at it! It's beautiful!"),
  gm("It is the longest of them all. You will not need it."),
  hero("Can't I even LOOK at it?"),
  gm("You may look."),
];

/** Said before a lake begins, by its number. */
export const NEXT_ROUND = {
  1: [
    signpost("That way is Moss. And after Moss there is... there is something after Moss."),
    hero("Yes! It's Fig!"),
    signpost("Since WHEN?"),
    hero("Some of the ropes I left out were really SHORT. It felt wrong."),
    gm("They led from a raft to itself. The cheapest thing that you do not need is still too dear."),
    hero("Did you just make that up?"),
    gm("It was on a sign in a shop. I bought the sign."),
    gm("There are more islands in the next lake, and more ropes that look like a bargain."),
  ],
  2: [
    hero("Let me guess. This is the third one. So it's fog."),
    gm("I had hoped to surprise you."),
    hero("You have NEVER surprised me with fog."),
    gm("You will see one rope and its two ends. You will not see what else hangs on them."),
    hero("Then how do I know if they're on one raft?"),
    one("AHEM."),
    eleven("AHEM."),
    hero("Oh! I ask for the captains! And if it's the same one twice, the rope's no good!"),
    gm("I try not to teach you things that are of no use."),
    hero("You taught me to fold a letter into a BOAT."),
    gm("You have been sailing in it for days."),
  ],
  3: [
    hero("Wait. There's one more. That island wasn't there before."),
    signpost("That way is... I do not know."),
    hero("You ALWAYS know!"),
    signpost("It has never been next to me."),
    hero("It's got a little house, and a window that looks out at the road. Grandmaster, get the map! It's the island with the CUP!"),
    gm("..."),
    gm("Is there a rope that reaches it?"),
    hero("Just one. It's the gold one. And you said I'd never need it."),
    gm("What is the rule?"),
    hero("The shortest one that joins two rafts. So if nothing shorter gets there... then the longest one IS the shortest one!"),
    gm("Yes."),
    hero("But is there enough on the roll for that?"),
    gm("What does the label say?"),
    hero("\"Enough.\" ...They counted themselves IN."),
    gm("..."),
    gm("There is fog coming. I am told that it is not a surprise."),
  ],
};

export const DELIVERED = [
  hero("It FITS! Everybody's joined up, and there isn't enough left to tie a SHOE!"),
  signpost("That way is Moss. And after that, Fig. And after that, Duck. And after that..."),
  hero("Go ON!"),
  signpost("...there is a little house. And after that, there is a road."),
  signpost("I did not know EVERYTHING."),
  hero("How does it feel?"),
  signpost("Large."),
  hero("I went over and knocked. Nobody lives there any more. But there are two hooks by the window, for cups."),
  gm("Two."),
  hero("And no cups. They took them both."),
  gm("..."),
  hero("Who needs TWO cups, if they live on their own?"),
  gm("Somebody who is expecting company."),
  hero("Grandmaster? You're still holding the end of the rope. It's tied. You can let go."),
  gm("In a moment."),
  gm("You should write down how the ropes work."),
];

export const LESSON = [
  hero("First I put all the ropes in order. Shortest to longest."),
  gm("And then?"),
  hero("I take them one by one, and ask for both captains. If there are two, I tie it and add it up. If there's only one, I throw it away."),
  gm("When have you finished?"),
  hero("When it's all one raft. That's always one rope less than there are islands. And if the ropes run out before that, it can't be done."),
  gm("Good. In the trial there are almost four hundred thousand ropes. Put them in order once, and not again after every knot."),
  gm("Others once called what you get a Minimum Spanning Tree."),
  hero("A TREE? There's no tree! It's a LAKE!"),
  gm("Everybody is joined, and nothing goes round in a circle. That is all that a tree is."),
  hero("So I've been standing in front of a tree this whole time?"),
  gm("That is how most people meet them."),
];

export const AWAKE = [
  signpost("Passing it on! It is from the Office! It is for EVERYBODY!"),
  red("The bridges will be closed on Thursday."),
  blue("Thank you for telling me."),
  hero("You just TALKED to each other!"),
  red("We did NOT."),
  blue("We did NOT."),
  clerk("After you with the notice."),
  another("No, no. After YOU."),
  hero("Just READ it!"),
  eleven("As captain of the whole lake, I should like to say..."),
  one("As captain of the whole lake, I should like to say..."),
  hero("It's all one raft now! So there's only ONE captain! Which of you is it?"),
  gm("Fig."),
  hero("FIG?"),
  one("I have always looked up to Fig."),
  hero("That's the last heap! It's going! Grandmaster, come ON! I want to see the office floor!"),
  gm("It is only a floor."),
  hero("It's the only bit of this place I've never SEEN!"),
];

/** On the floor of the office, where the last heap was. */
export const ENDING = [
  hero("FLOOR! Look at it! It's... there's something painted on it."),
  gm("..."),
  hero("It's the neat hand. With a little frame round it and everything. \"This office has moved. Kindly send everything on to:\""),
  gm("To?"),
  hero("\"Somewhere nearer the road.\""),
  gm("..."),
  hero("So they didn't just WORK here. It was THEIR office. And when they left, they told everybody where to find them. And then everybody put a heap of letters on top."),
  gm("It was at the bottom."),
  hero("It's ALWAYS at the bottom!"),
  hero("Hang on. There's one letter left. It's the one from our first round. The one with no bridge."),
  gm("There is a bridge now."),
  hero("Only one island NEVER had a bridge. So it's for the little house. And the writing leans over, like somebody was in a rush."),
  gm("..."),
  hero("It's got a STAMP on it. You said that none of those letters were ever sent."),
  gm("None of those in the tree."),
  hero("But this one WAS. The very first one. It came all the way here, and then it just lay in a heap."),
  gm("And so there was never an answer."),
  hero("Because they never GOT it! They thought that nobody had written! And somebody ELSE thought that nobody had answered! And they both just WAITED?"),
  gm("Yes. That appears to be what happened."),
  hero("That's the STUPIDEST thing I've ever HEARD!"),
  gm("Yes."),
  gm("It took a great many years, too."),
  hero("..."),
  hero("Give me your pen."),
  gm("What are you going to do?"),
  hero("Cross out the address. \"Please forward. Somewhere nearer the road.\" There. It's already got a stamp."),
  gm("There is no postman who goes that way."),
  hero("Yes, there is. There's two of us. Where's this road?"),
  signpost("That way are the Salt Roads."),
  hero("And after that?"),
  signpost("I do not know. Will you tell me?"),
  hero("I'll write to you!"),
  signpost("A letter. For ME."),
];

export const AT_REST = [
  hero("Any more of the reply?"),
  gm("I have a word."),
  hero("A whole WORD? Which one?"),
  gm("\"Dear\"."),
  hero("Dear WHO?"),
  gm("Let us not rush into things."),
];

export const FLOOR = [
  hero("\"Somewhere nearer the road.\" That's not even an address."),
  gm("It is, if there is only one road."),
];

/** The label on the roll, while there is rope on it, and after. */
export const LABEL = [
  hero("\"Enough.\" That's all it says. Who writes just ENOUGH on a label?"),
  gm("Somebody who did not like to be asked."),
];

export const EMPTY_ROLL = [
  hero("It's empty. There's only the label left."),
  gm("Keep it. It was right."),
];

/** What the Signpost says when it is asked, one after the other. */
export const SIGNPOST = [
  [
    signpost("That way is the Office."),
    hero("And the other way?"),
    signpost("There is only one way. I am a signpost, not a crossroads."),
  ],
  [
    hero("Don't you ever get lonely out here?"),
    signpost("I am next to the Office. The Office is next to me."),
    hero("Does it ever SAY anything?"),
    signpost("It creaked once."),
  ],
  [
    signpost("Ask me anything."),
    hero("Who left that roll of rope?"),
    signpost("That way is the Office."),
  ],
];

export const SIGNPOST_AFTER = [
  signpost("That way is the Office. And after that is the Landing. And after that there are nineteen more things."),
  hero("Do you know them all?"),
  signpost("I am learning them by heart. I am at Tin."),
];

export const lost = (reason) => [
  gm(reason),
  signpost("I could have told you that."),
  hero("You only know ONE WAY!"),
  signpost("It was not that way."),
  gm("The knots come undone, and the rope goes back on the roll. Begin with the shortest."),
];
