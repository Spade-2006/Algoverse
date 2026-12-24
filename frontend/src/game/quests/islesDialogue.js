/**
 * Dialogue for the Paper Isles and their first quest, the First Round. How the two of
 * them talk is described in mistDialogue.js.
 *
 * The Signposts are the voice of the Isles. The Echo repeated, and the Leaves got it
 * wrong. A Signpost is always right, about the very next island and nothing else, and
 * very proud of it. It is also exactly what a graph gives a program: a place, and its
 * neighbours.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const signpost = (text) => ({ speaker: "Signpost", text });

export const ARRIVAL = [
  signpost("Welcome to the Landing. Population: you."),
  hero("It's a lake! A whole lake, full of islands! What IS this place?"),
  signpost("The Landing."),
  hero("No, I mean all of it."),
  signpost("This is the Landing. That way is the Office. That is everything."),
  hero("I can see at least four more islands from here."),
  signpost("You cannot. I know EVERYTHING."),
  hero("So what's on the other side of the Office?"),
  signpost("It has another side?"),
];

export const BRIEFING = [
  gm("Mind your feet. That one is from a duke."),
  hero("The letters! They all came down HERE?"),
  gm("Three thousand, nine hundred and eleven. The kingdom sorted its post on these islands. Letters still come here, when they do not know where else to go."),
  hero("Didn't anybody put an ADDRESS on them?"),
  gm("It is difficult to write an address when one does not know it."),
  hero("...Right. Sorry."),
  hero("How's your reply coming along?"),
  gm("It has a date."),
  hero("STILL just the date?"),
  gm("It has the wrong date now. I am considering it."),
  hero("So how do we find out where things go? Can't we ask the signposts?"),
  gm("You may. Each one knows the islands next to its own, and nothing else. They are never wrong, and never any help."),
  signpost("I know EVERYTHING."),
  gm("This letter has the name of an island on it, and nobody knows the way. So we shall ask, until somebody is standing next to it."),
];

export const RULES = [
  gm("Begin at the office. Look at each island next to it, and stamp it with a one. It is one bridge away."),
  hero("And the ones next to THOSE get a two."),
  gm("Yes. Every island you stamp joins the line. Then you choose whom to ask next: the first in line, or the last."),
  hero("I know this one! It's the lanterns again! What's different?"),
  gm("A tree never leads you back to where you were. Bridges do."),
  hero("Oh. So I'd go round in a circle, and find the same island again. And again. And AGAIN."),
  gm("There is a postman out there who still does. If an island has a stamp, leave it alone."),
  gm("When the address has a stamp, begin there, and follow the stamps back to the office. Each step must be one less."),
];

/** Said before a round begins, by its number. */
export const NEXT_ROUND = {
  1: [
    signpost("A letter! For us! However did you find us?"),
    hero("I asked everybody."),
    signpost("You should have asked me. We are right here."),
    hero("Why did I have to walk it backwards, though?"),
    gm("From the office there are many ways out, and you cannot tell which one is yours. From the address, every stamp points home."),
    gm("The next isles are larger. They were joined up by somebody who was very fond of bridges."),
  ],
  2: [
    hero("If two islands have the same number, it doesn't matter which one I ask first."),
    gm("No. But never go out to a three while a two is still waiting."),
    hero("Because the first stamp has to be the SHORTEST way. And it only is if I finish everything near before I go far."),
    gm("Yes. That is why nobody ever needs a second stamp."),
    hero("What's that white stuff coming in?"),
    gm("Fog. You will see the island you are on, and the ones next to it. As much as a Signpost sees."),
    signpost("As much as there IS."),
  ],
  3: [
    hero("I posted a letter too. While you were looking at the fog."),
    gm("To whom?"),
    hero("To us! At the office!"),
    signpost("Return to sender. Not known here."),
    hero("We're standing RIGHT HERE!"),
    gm("One more round. This letter has been in the office longer than any other."),
    hero("Why did nobody ever deliver it?"),
    gm("That is what I would like you to find out."),
  ],
};

export const DELIVERED = [
  hero("There's no bridge to it. There's no way at ALL. And I asked everyone!"),
  gm("How do you know that you asked everyone?"),
  hero("Because the line's empty. If there was a way, somebody in that line would've been standing next to it."),
  gm("Then that is an answer too. It is the one that the other postmen never wrote down. They only looked tired."),
  hero("What do we do with the letter?"),
  gm("We keep it, until there is a bridge."),
  hero("Grandmaster, have you seen these old maps? Somebody's drawn on them. There's a little cup next to one of the islands."),
  gm("Perhaps they were thirsty."),
  hero("It's on EVERY map. A new map every year, and every year the same little cup. It's really neat. It looks like..."),
  gm("..."),
  hero("It looks like the writing on the last letter."),
  gm("What is the island called?"),
  hero("It doesn't say. There's just the cup."),
  gm("..."),
  gm("You should write down how the round works."),
  hero("You ALWAYS say that when it gets interesting."),
];

export const LESSON = [
  hero("Everything next to the office gets a one. Then I ask the ones, and stamp the twos. And nothing gets stamped twice."),
  gm("When do you stamp an island? When you find it, or when you reach it?"),
  hero("When I find it! Or two different islands would both put it in the line, and it'd get two postmen."),
  gm("And when may you stop?"),
  hero("When the address has a stamp. Or when there's nobody left in the line. Then there's no way."),
  gm("Good. You will be given the bridges in no order at all. So first make a list for every island of who is next to it."),
  hero("So I have to BE the signposts."),
  signpost("You are not qualified."),
  gm("Others once called it Breadth First Search."),
  hero("That's what you called the LANTERNS!"),
  gm("It is the same walk. The lanterns only had nowhere to get lost."),
];

export const AWAKE = [
  signpost("The post has arrived!"),
  hero("There's a whole heap gone from the office! I can see the floor! Well, some floor."),
  gm("About a fifth of it. The rest will need more than a good walk."),
  hero("And the island with the cup?"),
  gm("I have looked at a hundred and twelve maps. It is in a different place on every one of them."),
  hero("Islands don't MOVE."),
  signpost("Of course not. That way is... hm."),
  gm("There are two postmasters on the north-west side. They might know."),
  hero("There's no bridge to them."),
  gm("No. They could never agree on who should build it. So I told each of them that the other one could not."),
  hero("...And?"),
  signpost("There is a bridge."),
  gm("It took them four minutes. They built one half each, and did not say a word."),
];

export const AT_REST = [
  hero("Any more of the reply?"),
  gm("I have crossed out the date."),
  hero("That's going BACKWARDS!"),
  gm("It is called a draft."),
];

/** What the Signpost says at each missing bridge. */
export const GAPS = {
  postmasters: [
    signpost("That way are the two postmasters."),
    hero("There's no bridge."),
    signpost("You asked which way. You did not ask how."),
  ],
  afteryous: [
    signpost("That way is the island of the clerks."),
    hero("Can I go over?"),
    signpost("They would say: after you."),
    hero("Great! And then?"),
    signpost("Nobody has ever found out."),
  ],
  loose: [
    signpost("That way is an island."),
    hero("Which one?"),
    signpost("It was Fig this morning."),
    hero("What do you mean, it WAS?"),
    signpost("It left."),
  ],
  rope: [
    signpost("That way is a very long piece of rope."),
    hero("I can't see any rope."),
    signpost("That is what they are all so upset about."),
  ],
  salt: [
    signpost("That way is a road."),
    hero("Where does it go?"),
    signpost("Up."),
    hero("And after that?"),
    signpost("There is nothing after up."),
  ],
};

export const lost = (reason) => [
  gm(reason),
  signpost("I could have told you that."),
  hero("Then why DIDN'T you?"),
  signpost("You did not ask."),
  gm("The stamps wash off. Begin again at the office."),
];
