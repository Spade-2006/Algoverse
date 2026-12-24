/**
 * Dialogue for the Two Postmasters. How the Hero and the Grandmaster talk is described in
 * mistDialogue.js, and what the Signposts are in islesDialogue.js.
 *
 * The Red Postmaster and the Blue Postmaster have not spoken to each other for years. They
 * say everything through whoever is standing there. Now and then they say the same thing at
 * the same time, and that is always true.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const red = (text) => ({ speaker: "Red Postmaster", text });
const blue = (text) => ({ speaker: "Blue Postmaster", text });

export const BRIEFING = [
  red("Kindly tell my colleague that we have a visitor."),
  blue("Kindly tell MY colleague that I have eyes."),
  hero("You're standing right next to each other."),
  red("I am standing here alone."),
  blue("I am standing here alone."),
  gm("They ran one office once. Then red post and blue post stopped speaking."),
  hero("How long ago?"),
  gm("Every spring they write to each other, to say that they are not in touch. It fills a whole shelf in the office."),
  hero("What was it ABOUT?"),
  red("It was a matter of principle."),
  blue("It was a matter of principle."),
  hero("You two just agreed!"),
  red("We did NOT."),
  blue("We did NOT."),
  gm("The islands must be shared between them. Every island flies one flag, a red one or a blue one. And each of them wants one end of every bridge."),
  hero("And if both ends are red?"),
  blue("Then I write a complaint."),
  red("Kindly tell my colleague that their complaints are very badly spelled."),
];

export const RULES = [
  gm("Give the first island a flag. Either colour. Then cross one bridge, and give that island the other one. Then go on from THERE."),
  hero("Not back to do the other neighbours first? With the letter, I had to do everybody who was near."),
  gm("That was a question of how far. Nobody is counting today. You may go in as deep as you like, if you can find the way out again."),
  gm("So take this string. When nobody next to you is without a flag, follow it back by one island, and look around again."),
  hero("And if I come to one that's got a flag already?"),
  gm("Look at it. If it is the other colour, all is well."),
  hero("And if it's the SAME colour?"),
  gm("Then that bridge is wrong. Do not touch the flags. Point at the bridge."),
];

/** Said before a lake begins, by its number. */
export const NEXT_ROUND = {
  1: [
    red("Kindly tell my colleague that they were given more islands."),
    blue("Kindly tell MY colleague that mine are smaller."),
    hero("It didn't matter which colour I started with. Everything after that just... had to be what it was."),
    gm("Yes. You chose once. The bridges chose the rest."),
    hero("So if it ever goes wrong, it was ALWAYS going to go wrong. Whatever I'd picked."),
    gm("Hold on to that thought. The next lake is the one they stopped speaking over."),
  ],
  2: [
    hero("It can't be done! And it's not because of ME, it can't be done by ANYBODY!"),
    gm("How do you know?"),
    hero("It's a circle. Red, blue, red, blue, all the way round. If there's an odd number of islands, the last one meets the first one and they match."),
    gm("They spent eleven years on that lake, moving the flags about. You needed one string, and one bridge to point at."),
    hero("So THAT'S what the fight was about?"),
    red("No."),
    blue("No."),
    red("It was about the BLUE."),
    hero("What about it?"),
    red("It is the wrong blue."),
    blue("It is CORNFLOWER."),
    red("It is SKY."),
    hero("...Eleven YEARS?"),
    gm("There is fog coming in. I suggest that we go and stand in it."),
  ],
  3: [
    hero("In the fog I can't see if there's a bad bridge. I've got to look at every single one."),
    gm("Yes. And from both ends, if you do it properly."),
    gm("The last lake is in two pieces. No bridge joins them, so no string will take you across."),
    hero("Then how do I know there's anybody over there?"),
    gm("There is a list on the quay, with everybody's name on it. When your string is wound up, read the list. If somebody has no flag, begin again there."),
    hero("With either colour?"),
    gm("With either colour. The two pieces will never meet."),
    red("That sounds very peaceful."),
    blue("That sounds very peaceful."),
    hero("You did it AGAIN."),
  ],
};

export const DELIVERED = [
  hero("That's all of them! If a lake can be shared, it's shared. And if it can't, I can show you the exact bridge."),
  red("Kindly tell my colleague that this is acceptable."),
  blue("Kindly tell my colleague that I was about to say so."),
  hero("Can I ask you two something? There's an island with a little cup drawn next to it. On all the old maps. Whose is it?"),
  red("Not mine."),
  blue("Not mine."),
  hero("That's three times now. When the Leaves agreed, it was always TRUE."),
  red("It never had a bridge. So it never had a flag."),
  blue("There was one piece of post about it. A change of address. It was the first that I ever stamped."),
  red("That I ever stamped."),
  hero("Have you still got it?"),
  blue("It fell in the lake. Kindly ask my colleague who dropped it."),
  hero("The ink's all gone! There's no name, no island, nothing. Just the date."),
  gm("May I see that?"),
  hero("You've got your letter out. You're comparing the DATES."),
  gm("I am only looking at two pieces of paper."),
  hero("You've looked at them twice."),
  gm("The first time, I did not have my glasses on."),
  hero("You don't WEAR glasses."),
  gm("..."),
  hero("So is it the same date?"),
  gm("One of them is later than the other."),
  hero("That's how DATES work!"),
  gm("You should write down how the flags work."),
];

export const LESSON = [
  hero("The first one gets any colour. Then I go across a bridge and use the other colour, and keep going until there's nobody new. Then back along the string."),
  gm("And a neighbour that already has a flag?"),
  hero("I check it. If it matches mine, I can stop right there. It's impossible, for everybody, forever."),
  gm("And when the string is wound up?"),
  hero("I look down the list for anybody without a flag, and start again. It's only finished when the LIST is finished."),
  gm("Good. In the trial, one line of islands is two hundred thousand long. If your function calls itself on every island, the computer will run out of string."),
  hero("So I hold the string myself! The last island goes on the end, and comes off first. That's a STACK!"),
  gm("Yes. Others once called the walk Depth First Search. And a lake that two can share, they called Bipartite."),
  hero("By party. Because there's two parties?"),
  gm("Yes."),
  hero("That actually makes SENSE. Are you feeling all right?"),
];

export const AWAKE = [
  red("Kindly tell my colleague that all the red post has gone out."),
  blue("Kindly tell my colleague that all the blue post went out first."),
  hero("That's another heap gone from the office! Three to go!"),
  red("Kindly tell my colleague... that it is not such a bad blue."),
  blue("Kindly tell my colleague that the red has always been very red."),
  hero("Tell them YOURSELVES!"),
  red("One should not rush these things."),
  blue("One should not rush these things."),
  hero("Who else could know about the island with the cup?"),
  gm("There are twelve clerks on the north-east side. They keep an attendance book, with the name of everybody who ever worked here."),
  hero("Great! Let's go and ask them!"),
  gm("There is a difficulty. They are very polite."),
  hero("How's THAT a difficulty?"),
  gm("Nobody has gone in first since the autumn before last."),
];

export const AT_REST = [
  red("Kindly ask my colleague if they would like some tea."),
  blue("Kindly tell my colleague that I would."),
  hero("They'd like some tea."),
  red("Kindly tell my colleague that they have the kettle."),
  gm("This is going very well."),
];

/** What the postmasters say when the hero talks to them, one after the other. */
export const FEUD = [
  [
    red("Kindly tell my colleague that they are standing on my side."),
    hero("They haven't moved."),
    red("Exactly."),
  ],
  [
    blue("Kindly tell my colleague that they are humming."),
    red("Kindly tell my colleague that it is a RED song."),
    hero("How can a song be red?"),
    blue("Badly."),
  ],
  [
    hero("Why don't you just turn round?"),
    red("They would have to turn round first."),
    blue("They would have to turn round first."),
  ],
];

export const lost = (reason) => [
  gm(reason),
  blue("I shall be writing a complaint."),
  red("Kindly tell my colleague that mine is already in the post."),
  gm("The flags come down again. Begin with the first island."),
];
