import { SaveManager } from "../../services/saveManager.js";

/**
 * The moments where the player decides what the Hero says: one at the end of every briefing.
 * No answer is wrong, and none of them changes a puzzle. But somebody always has something to say
 * about it, and the Grandmaster remembers a few of them for later (see REMEMBERED).
 *
 * Each choice is a list of [what the Hero can say, ...what the others answer].
 */
const by = (speaker) => (text) => ({ speaker, text });
const gm = by("Grandmaster");
const hero = by("Hero");
const echo = by("Echo");
const leaves = by("Leaves");

export const CHOICES = {
  // ─── The Dungeon and the Plains ────────────────────────────────────────────
  dungeon: [
    ["I was born ready.", gm("You were born four hundred years late. But I admire the spirit.")],
    ["What if I just sit down here instead?", gm("The last one did that. That is them, in the corner."), hero("That's a pile of BONES."), gm("They were very comfortable.")],
    ["Can the stones hear us?", gm("Only the third one. Do not look at it.")],
  ],
  pillars: [
    ["I'm a wonderful singer.", gm("The pillars have asked me to say that they are not.")],
    ["Can't you do it? You know everything.", gm("I know everything except how to be surprised. You are helping with that.")],
    ["Is it going to hurt?", gm("Only if you hum along.")],
  ],
  mist: [
    ["I promise I won't forget anything.", gm("Forget what?"), hero("Forget the... oh no.")],
    ["Hold my hand?", gm("I am on the other side of the fog."), hero("It was worth a try."), gm("I am holding out my hand anyway. It is a gesture.")],
    ["If I vanish, tell everyone I was brave.", gm("I shall tell them you were here. We shall see about the rest.")],
  ],
  artillery: [
    ["Fine. I'll count.", gm("Good. Begin at one. It is traditional.")],
    ["What if I run REALLY fast?", gm("There is a crater over there named after somebody who ran really fast.")],
    ["I'll hide behind you.", gm("Then we shall need somebody else to walk in front.")],
  ],
  siege: [
    ["Sorry, boulder. Not today.", gm("It says that it understands. It is a very good boulder.")],
    ["Just ONE full-power shot? A little one?", gm("No."), hero("What about when we're finished?"), gm("...We shall see.")],
    ["You could've stopped me sooner.", gm("I wanted to see whether you could lift it.")],
  ],
  army: [
    ["ATTENTION, everybody!", gm("They have been standing at attention for four hundred years."), hero("...At ease, everybody!"), gm("One of them just cried a little.")],
    ["Do they get paid for this?", gm("There is a letter about it. It is on somebody's desk.")],
    ["I've never given an order in my life.", gm("You told the gate to open. It thought about it for days.")],
  ],

  // ─── The Temple of Echoes ──────────────────────────────────────────────────
  whispers: [
    ["Lazy? I call it efficient.", echo("I call it a fish."), hero("It's a very OLD echo, isn't it?")],
    ["Did you just say something NICE?", gm("It slipped out. The echo will be repeating it for a week."), echo("Good. Good. Good.")],
    ["I did wipe my feet. For the record.", gm("The floor disagrees."), echo("Agrees.")],
  ],
  circling: [
    ["I'll race you, echo.", echo("I have won."), hero("We haven't STARTED!"), echo("I have won twice.")],
    ["Couldn't I leave a trail of crumbs?", gm("Somebody did. It is a very clean temple. It is also a very fat mouse.")],
    ["Great care, yes. That's exactly what it is.", gm("You also fall down with great care. I have noticed it.")],
  ],
  lastWords: [
    ["I'm taking the cushion.", gm("It is also four hundred years old."), hero("It's gone completely flat."), gm("It has listened to a great deal.")],
    ["Can't I just tell them all to be quiet?", gm("Somebody did. That is the loudest one, over there.")],
    ["Whose turn IS it to fetch the water?", gm("..."), gm("It was theirs."), hero("Whose?"), gm("Shall we begin?")],
  ],
  waiting: [
    ["NEXT, please!", gm("You have waited your whole life to say that."), hero("I didn't even KNOW I had!")],
    ["Can I take a number too?", gm("You may. It will be your turn in about nine hundred years.")],
    ["Where do I keep the forms?", gm("There are no forms."), hero("There are ALWAYS forms."), gm("...You are frighteningly good at this.")],
  ],
  well: [
    ["We're here! We can hear you!", echo("...Hello?"), hero("It didn't answer."), gm("It is only an echo. It cannot hear you."), gm("I have tried.")],
    ["Whose voice is that?", gm("Somebody who was looking for water."), hero("That's not a NAME."), gm("No.")],
    ["Why is everybody taller than somebody?", gm("Because the tallest is always asked to stand at the back, and never does.")],
  ],

  // ─── The Verdant Arbor ─────────────────────────────────────────────────────
  arbor: [
    ["Hello, leaves! Nice to meet you!", leaves("It says it wants to eat us."), leaves("It says MICE will greet us."), hero("I'll just light the lamps.")],
    ["Whose bucket is it?", gm("It belongs to somebody who is coming back for it."), hero("When?"), gm("I have not been told.")],
    ["Let's not wake it up grumpy.", gm("It is a tree. It will be grumpy for a hundred years, and then it will be spring.")],
  ],
  lantern: [
    ["Which of you is the politest?", by("Lanterns")("We could not possibly say."), hero("That's quite polite."), by("Lanterns")("We know.")],
    ["You didn't answer. Every year of WHAT?", gm("No. I did not."), leaves("It said it's hot."), hero("For once, I wish they'd heard it right.")],
    ["How many lanterns are there?", gm("Three hundred and ninety-nine."), hero("You didn't even look up."), gm("One has not been hung yet.")],
  ],
  nesting: [
    ["Come on, little number. Let's go home.", by("Bird")("Chirp."), gm("It has decided that you are a tree. That is the highest honour it has.")],
    ["Can I keep one?", gm("They are numbers. You may keep one in your head."), hero("Which one?"), gm("Most people take seven.")],
    ["What was somebody watching the road for?", gm("For somebody."), hero("Did they come?"), gm("The log is very smooth.")],
  ],
  paths: [
    ["Maybe they'll meet again further on.", gm("The trail does not."), hero("I didn't mean the trail."), gm("I know what you meant.")],
    ["Maybe one of them just walked slowly.", gm("They never walked slowly. They were always ahead. It was exhausting.")],
    ["You left the wax. Didn't you?", gm("Many people have lanterns."), hero("You're holding ONE."), gm("As I said. Many people.")],
  ],
  letters: [
    ["Did you ever read any of them?", gm("No. I have only walked round the tree a few times."), hero("How many is a few?"), gm("That is where the path comes from.")],
    ["Leaves? NO kings. Please.", leaves("It says no swings, please."), leaves("It wants SWINGS."), gm("That went well.")],
    ["Late is better than never.", gm("..."), gm("I hope that you are right about that.")],
  ],

  // ─── The Paper Isles ───────────────────────────────────────────────────────
  isles: [
    ["Which way is Fig, please?", by("Signpost")("Fig is where Fig has always been."), hero("Which is WHERE?"), by("Signpost")("I know EVERYTHING. I did not say I would TELL.")],
    ["Let's get this letter home.", gm("It has come a very long way to get this lost.")],
    ["What's the reply going to say, after the date?", gm("That is the part I am considering."), hero("For four hundred years?"), gm("It is a very good date.")],
  ],
  postmasters: [
    ["I think red looks nice.", by("Blue Postmaster")("I am writing that down."), by("Red Postmaster")("I am FRAMING it.")],
    ["I think blue looks nice.", by("Red Postmaster")("I am writing that down."), by("Blue Postmaster")("I am FRAMING it.")],
    ["What about green?", by("Red Postmaster")("OUTRAGEOUS."), by("Blue Postmaster")("OUTRAGEOUS."), hero("See? You CAN agree.")],
  ],
  afterYous: [
    ["After YOU.", by("A Clerk")("No, no. After you."), hero("I insist."), gm("Stop that. You will be here until spring.")],
    ["EVERYBODY IN!", by("A Clerk")("Well! There's no need to SHOUT."), by("Another Clerk")("After you, though.")],
    ["What if I hide the kettle until they move?", gm("Put the kettle down. There are limits.")],
  ],
  looseIsles: [
    ["Can I be a captain?", by("Captain of One")("Have you got an island?"), hero("No."), by("Captain of One")("Then you're a captain of none. It's a start.")],
    ["What if we just got a map?", gm("We had one. It was right for a morning.")],
    ["I think I'm going to be seasick.", gm("You are standing on land."), hero("The land is MOVING."), gm("Then you are entitled to it.")],
  ],
  leastRope: [
    ["Whose handwriting is that?", gm("..."), gm("It is very neat."), hero("I SAID that.")],
    ["Enough for what?", gm("They always knew exactly how much. It was very annoying."), hero("WHO did?"), gm("The rope, please.")],
    ["I'm good at knots!", gm("I have seen your shoes.")],
  ],

  // ─── The Salt Roads ────────────────────────────────────────────────────────
  tollGates: [
    ["Good goat.", by("Goat")("Meh."), hero("I think it likes me."), gm("It is eating your sleeve.")],
    ["Do I need a receipt for the Receipt?", by("Tollkeeper")("In three copies."), by("Goat")("Meh."), by("Tollkeeper")("In two copies.")],
    ["Couldn't we walk AROUND the gates?", by("Tollkeeper")("Everybody could. Nobody has ever thought of it. Please don't tell them.")],
  ],
  generousRoad: [
    ["I liked being right. It was nice.", gm("It is. I was right once, in the spring."), hero("Only once?"), gm("I did not want to wear it out.")],
    ["So everything I know is a LIE?", gm("Everything you know is true somewhere. That is why one travels.")],
    ["Can you be a bit LESS generous?", by("Host")("I tried! And then I felt bad, so I gave everybody soup.")],
  ],
  tableOfTowns: [
    ["The shortest thing you know? Is it a joke?", gm("No. My jokes are very long. The last one began in the autumn.")],
    ["That is a LOT of boxes.", by("Accountant")("It is every box."), by("Accountant")("Isn't it lovely?")],
    ["I appeal against the noughts too.", by("Tollkeeper")("At last. Somebody who understands."), by("Accountant")("That is nothing plus nothing. I can do that one for you now.")],
  ],
  lastRound: [
    ["Then we'll carry it together.", gm("..."), gm("It is not heavy."), hero("I know."), gm("Thank you.")],
    ["What if nobody's home?", gm("I have thought about that."), hero("And?"), gm("I have thought about it for four hundred years. I should like to stop.")],
    ["Do you want me to knock?", gm("I should like to knock. I have been practising."), hero("On WHAT?"), gm("On the goat."), by("Goat")("Meh.")],
  ],

  // ─── The Long Water ────────────────────────────────────────────────────────
  gooseStair: [
    ["I will be as quiet as a mouse.", by("Goose")("HONK."), gm("Geese hate mice.")],
    ["How bad can a goose BE?", gm("There is a statue of the last person who asked that. It is running.")],
    ["Nice goosey. Good goosey.", by("Goose")("..."), gm("It has remembered your face."), hero("Is that good?"), gm("It is long.")],
  ],
  exactJar: [
    ["I'll mop the floor, too.", by("Cooper")("I like this one. Can I keep them?"), gm("No. I have only just finished the introductions.")],
    ["Couldn't you sell jugs that STOP?", by("Cooper")("And what would people come back to complain about?")],
    ["They looked happy? This morning?", by("Cooper")("Whistling! All out of tune."), gm("They never could."), hero("..."), gm("Whistle. In general. People can't.")],
  ],
  rucksack: [
    ["The duck is coming with us.", gm("The duck weighs more than you do."), hero("It has a kind face."), gm("It has no face. It is a beak and a rumour.")],
    ["Please, Maybe?", by("Maybe")("No."), hero("Pretty please?"), by("Maybe")("..."), gm("That is the longest anybody has made it think.")],
    ["Cheese first. Always cheese.", gm("I have crossed this mountain with somebody who said exactly that."), hero("And were they right?"), gm("It was extremely good cheese.")],
  ],
  twoDiaries: [
    ["Your book must be VERY thin.", gm("It is a leaflet, really.")],
    ["Who won the argument about the duck?", gm("It was a very small argument."), hero("So THEY won."), gm("It says here that it rained.")],
    ["You kept it all this time.", gm("One ought to keep notes."), hero("Just notes."), gm("Just notes.")],
  ],
  oneWord: [
    ["What about \"sorry\"?", gm("That one is good too. I have it ready, in my other pocket.")],
    ["Take your time. I'll sit down as well.", by("Maybe")("..."), hero("The mule moved OVER for me!"), gm("It has never done that for anybody. Do not mention it. It will be embarrassed.")],
    ["\"Honk\"?", gm("No."), hero("It's short! Everybody knows it!"), gm("That is how the last postman ended his letter.")],
  ],
};

/** What is said later on about an answer: the choice it was, and then lines for each answer. */
export const REMEMBERED = {
  waiting: ["whispers", [
    [gm("Here is a desk. I thought of you, since you are so efficient."), hero("Are you ever going to let that go?"), gm("No. We have a long line, and plenty of time.")],
    [hero("Say the nice thing again."), gm("What nice thing?"), echo("Good. Good."), gm("It will stop on Thursday.")],
    [gm("Did you wipe your feet?"), hero("TWICE."), gm("Then you may come in.")],
  ]],
  siege: ["artillery", [
    [hero("Do I have to count this time, too?"), gm("Yes. But these stones will wait for you. It is a great improvement.")],
    [gm("The wall has heard that you can run REALLY fast."), hero("Is it scared?"), gm("It is a wall.")],
    [gm("You are standing behind me again."), hero("Just in case."), gm("It is a wall. It has not attacked anybody."), hero("YET.")],
  ]],
  paths: ["arbor", [
    [leaves("It is the one who eats mice!"), hero("They REMEMBER me."), gm("In a way.")],
    [hero("Did anybody come back for that bucket?"), gm("Not yet. I looked this morning."), gm("I was passing.")],
    [hero("Is the big tree still grumpy?"), gm("It asked after you. It was not a compliment, but it asked.")],
  ]],
  leastRope: ["isles", [
    [hero("The signpost still won't tell me where Fig is."), gm("It has lost it. It is too proud to say so.")],
    [hero("That first letter. Did it get home?"), gm("It did. They have already written back to complain about the delay.")],
    [hero("How's the reply? Is there anything after the date?"), gm("There is a comma."), hero("That's PROGRESS!"), gm("I thought so too.")],
  ]],
  oneWord: ["letters", [
    [gm("You asked me once whether I had read the letters."), hero("You just walked round and round the tree."), gm("I have read one now."), hero("I know. You take it out when you think I'm asleep.")],
    [hero("At least there aren't any leaves up here."), gm("No. I find that I miss them."), hero("...Me too."), gm("They would have had you missing a shoe.")],
    [gm("You told me once that late is better than never."), hero("Did I?"), gm("I have been walking on that for quite some time.")],
  ]],
};

/** A briefing with what is remembered before it, and the choice after it. */
export function withChoice(lines, name) {
  const [asked, reactions] = REMEMBERED[name] ?? [];
  const answer = asked ? SaveManager.loadAnswers()[asked] : undefined;
  return [...(reactions?.[answer] ?? []), ...lines, askFor(name)];
}

/** The choice alone, as one entry of a dialogue. */
export const askFor = (name) => ({ speaker: "Hero", text: "...", choice: name, options: CHOICES[name] });

/** What goes on after an answer: the Hero says it, and then the others reply. */
export function answerTo({ choice, options }, picked) {
  SaveManager.saveAnswer(choice, picked);
  const [said, ...replies] = options[picked];
  return [{ speaker: "Hero", text: said }, ...replies];
}
