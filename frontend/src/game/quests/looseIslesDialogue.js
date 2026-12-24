/**
 * Dialogue for the Loose Isles. How the Hero and the Grandmaster talk is described in
 * mistDialogue.js.
 *
 * Two captains. One has eleven islands and one has a single island, and each of them is sure
 * that the other one's raft has joined theirs. The oldest rope of the Isles is here as well,
 * with an army knot in it and nothing on the other end.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const eleven = (text) => ({ speaker: "Captain of Eleven", text });
const one = (text) => ({ speaker: "Captain of One", text });

export const BRIEFING = [
  hero("The south-east side! It came back!"),
  gm("It was only visiting."),
  one("Halt! State your business with my fleet."),
  hero("What fleet?"),
  one("This one."),
  hero("That's one island."),
  one("It is a SMALL fleet."),
  eleven("Pay no attention. I am the captain here. I have eleven islands."),
  one("And I have one. That makes twelve, and I am in charge of them."),
  hero("Grandmaster, why are the islands MOVING?"),
  gm("None of them was ever fixed to the ground. When the office was built, each one was tied to another. Most of those ropes have gone."),
  hero("So THAT'S why the signpost said that this was Fig this morning."),
  gm("Fig is over there now. It seems happy."),
  gm("Islands that are tied together are one raft, and every raft has one captain."),
  hero("What do captains DO?"),
  eleven("We are asked."),
  hero("Asked WHAT?"),
  one("Who the captain is."),
];

export const RULES = [
  gm("I shall read out the errands. Each one is about two islands. Ask both of them whom they are tied to. Then ask THAT one. Go on until there is no rope left."),
  hero("And whoever's at the top is the captain."),
  gm("Yes. If both have the same captain, they are on one raft already. Say so, and keep the rope. We shall need it."),
  hero("And if there are two captains?"),
  gm("Then tie one captain under the other. Only the captains. The smaller raft goes under the larger one."),
  one("That is an outrage."),
  hero("Why does it have to be the smaller one?"),
  gm("Because everybody on the raft that goes under has one more person to ask, from now on. It should be as few people as possible."),
  eleven("I like this one."),
];

/** Said before a lake begins, by its number. */
export const NEXT_ROUND = {
  1: [
    eleven("Splendid. Another raft has joined me."),
    one("As I understand it, YOU have joined ME."),
    hero("There's a rope round your middle, and they're holding the other end."),
    one("I am LETTING them hold it."),
    hero("If both rafts are the same size, who goes under?"),
    gm("Whichever you like. They will both complain."),
    hero("And I never have to look at the whole raft. Just up, and up, and up, and captain."),
    gm("The next lake has some ropes in it already. It changes nothing."),
  ],
  2: [
    hero("Don't say it."),
    gm("Fog."),
    hero("I ASKED you not to say it!"),
    gm("There are letters as well this time. A letter only wants to know whether it can be carried there on foot."),
    hero("So I don't tie anything. I just say if it's one raft or two."),
    gm("Yes. But be sure of it. If neither of them is a captain, you know nothing yet."),
    one("Everybody on my raft agrees with me."),
    hero("There's nobody ON your raft."),
    one("It was unanimous."),
  ],
  3: [
    hero("This is getting silly. Pea says ask Owl, and Owl says ask Tin, and Tin says ask Moss. And if I come back tomorrow, I have to do it all AGAIN."),
    gm("Then see to it that nobody has to. When you have found the captain, go back to everybody you asked, and tie them straight to the captain."),
    hero("So next time it's ONE question! For all of them!"),
    gm("Yes. It costs very little. You were there anyway."),
    eleven("They will all be tied to ME?"),
    hero("Yes."),
    eleven("Personally?"),
    hero("Yes!"),
    eleven("I shall need a larger hat."),
  ],
};

export const DELIVERED = [
  hero("That's everybody! Twelve islands, one raft, and hardly anybody has to ask twice!"),
  eleven("I should like to welcome the Captain of One to my fleet."),
  one("I should like to welcome the Captain of Eleven to MINE."),
  hero("Hang on. If the islands aren't FIXED to anything..."),
  hero("Grandmaster! The cup! It's in a different place on every single map! That's not a mistake! That island was never TIED to anything!"),
  gm("..."),
  hero("So somebody lived on an island that just went wherever it wanted? How was anybody supposed to FIND them?"),
  gm("Perhaps they did not wish to be found."),
  hero("They drew it on every MAP."),
  gm("..."),
  gm("Yes. They did do that."),
  hero("What about this rope? It's really old. It's gone all grey, and there's nothing on the other end."),
  eleven("That is the first rope that was ever tied here. Nobody can undo it. We have all tried. It is some sort of army knot."),
  gm("It is not difficult."),
  hero("You just undid it! You weren't even LOOKING!"),
  gm("One pulls here."),
  hero("And now you've tied it again! It's exactly the same!"),
  gm("Is it?"),
  hero("How do you know an ARMY knot?"),
  gm("Everybody knows one knot."),
  hero("I know the one for SHOES!"),
  gm("That is a good one too. You should write down how the captains work."),
];

export const LESSON = [
  hero("At the start, everybody's their own captain. One island each."),
  one("As it should be."),
  gm("And when there is a question?"),
  hero("I go up from both, until I get to somebody who's their own captain. If it's the same one, it's one raft."),
  gm("And a rope?"),
  hero("Same thing, and then the captain with fewer islands goes under the other one. And I add up the numbers, so I know next time."),
  gm("And on the way?"),
  hero("Everybody I asked gets tied straight to the captain."),
  gm("Good. In the trial there are almost four hundred thousand calls. Without those two habits, the way up gets as long as the lake."),
  gm("Others once called it Union-Find."),
  hero("Because you tie them together, and you find the captain?"),
  gm("Yes."),
  hero("That's... a really good name. It just says what it DOES."),
  gm("It was bound to happen once."),
];

export const AWAKE = [
  one("My fleet is delivering the post."),
  eleven("MY fleet is delivering the post."),
  hero("It's the SAME fleet!"),
  one("Exactly."),
  eleven("Exactly."),
  hero("That's four heaps gone from the office! There's only one left!"),
  hero("Grandmaster, about that knot..."),
  gm("There is one island left, on the north side. The last heap is for everybody at once. So everybody must be joined, and this time for good."),
  hero("With what?"),
  gm("With this. It is the last roll of rope in the Isles. You kept rather a lot of it."),
  hero("Is it enough?"),
  gm("It is exactly enough, if one is very careful."),
  hero("And if one ISN'T?"),
  gm("Then one of us will have to hold an island."),
];

export const AT_REST = [
  eleven("Captain's log. All is quiet."),
  one("Captain's log. All is quiet, and I noticed it first."),
  hero("You're on the same RAFT now. You could keep one log."),
  eleven("We do."),
  one("We take turns to cross out what the other one wrote."),
];

/** What the captains say when the hero talks to them, one after the other. */
export const CAPTAINS = [
  [
    hero("How did you become a captain?"),
    one("I was the only one there."),
    eleven("That is how all of us did it."),
  ],
  [
    eleven("I have eleven islands. I know every one of them by name."),
    hero("What are they called?"),
    eleven("...Raft."),
  ],
  [
    one("I have never lost a single island."),
    hero("You've only GOT a single island."),
    one("And I have never lost it."),
  ],
];

/** The oldest rope, before the Hero knows about the knot, and after. */
export const OLD_ROPE = [
  hero("This rope's ancient. It goes down into the water, and there's nothing on the other end."),
  one("Do not pull on it. It is historical."),
];

export const KNOT = [
  hero("I've been trying to do that knot. I've tied my own thumb to the post."),
  gm("Yes. That is the first step."),
  hero("How many steps ARE there?"),
  gm("Two. For the second one, you need a friend."),
  hero("...Are you offering?"),
  gm("Hold still."),
];

export const lost = (reason) => [
  gm(reason),
  eleven("Mutiny!"),
  one("I should like it noted that MY raft is fine."),
  gm("The ropes come off again. Begin with the first errand."),
];
