/**
 * Dialogue for the Temple of Echoes and the Hall of Whispers. How the two of
 * them talk is described in mistDialogue.js. The Echo repeats things people once
 * said here. It is never clear whose words they are, and the Grandmaster would
 * rather not say.
 */
const gm = (text) => ({ speaker: "Grandmaster", text });
const hero = (text) => ({ speaker: "Hero", text });
const echo = (text) => ({ speaker: "Echo", text });

export const ARRIVAL = [
  hero("Hello?"),
  echo("Hello?"),
  hero("Oh. It's just an echo."),
  echo("You took your time."),
  hero("..."),
  hero("I didn't say that."),
  echo("Somebody did."),
];

export const BRIEFING = [
  hero("The echo in here talks BACK."),
  gm("It repeats things."),
  hero("It told me I took my time!"),
  gm("It is repeating me. I say that a great deal."),
  hero("And how did you get here first? No, wait. You walked."),
  gm("There is a side door."),
  hero("There's a SIDE DOOR?"),
  gm("It is locked now."),
  hero("...Fine. What's with the statues?"),
  gm("Each holds a thread to the next. A whisper goes down the thread, one statue at a time."),
  hero("And the last one says it out loud?"),
  gm("Listen."),
  echo("First. Feet. Your. Wipe. Please."),
  hero("...Please wipe your feet first?"),
  gm("They were strung in the wrong direction. It has been bothering people for four hundred years."),
  hero("So we swap the statues around."),
  gm("They weigh four tons each."),
  hero("So we turn the THREADS around."),
  gm("You are learning to be lazy. Good."),
];

export const RULES = [
  gm("A statue knows only the one its thread leads to. Ask it who comes before, and it looks embarrassed."),
  gm("You can keep track of three: one in your left hand, one in your right, and the one you stand at."),
  gm("Your right hand takes the next statue. Your left hand takes the one you are at. A step takes you to your right."),
  hero("And turning a thread?"),
  gm("That cuts it, and ties it to whoever is in your left hand."),
  hero("Cuts it? Then what happens to all the statues after it?"),
  gm("That depends on whether you are holding them."),
  gm("A statue that no one holds, and no thread leads to, is gone. We have lost a few that way. One was shaped like a duck."),
  hero("How do you lose a four-ton duck?"),
  gm("Quickly."),
  gm("When every thread is turned, let them speak, starting from your left hand."),
];

export const SECOND_HALL = [
  hero("That's IT? 'Please wipe your feet first'? THAT'S the ancient wisdom?"),
  gm("It was a very clean temple."),
  gm("There is a second row. No one has heard it in a long time."),
  hero("Why did it just go dark?"),
  gm("You will see only the statues you are holding. And the candle is a small one."),
  hero("How small?"),
  gm("Seven statues. Twenty-eight steps."),
  hero("That's exactly four each."),
  gm("Precisely."),
];

export const SPOKEN = [
  hero("'Tell them I only went for water.'"),
  hero("Whose voice is that?"),
  gm("The statues are very old. The quality is poor."),
  hero("It sounded like you. But young."),
  gm("Everyone was young. It was very popular."),
  hero("Tell WHO, though? Who was waiting?"),
  gm("..."),
  gm("Come here. You should write this down while you still remember it."),
];

export const LESSON = [
  hero("Each one only knew the next. So before I cut anything, I had to be holding the rest already."),
  gm("And if you were not?"),
  hero("Duck."),
  gm("Duck."),
  hero("Hold the next one. Turn this one back. Bring my left hand up. Step. The same four things, every time."),
  gm("And how many statues did you move?"),
  hero("None! I only ever moved the threads."),
  gm("Others once called it a Linked List."),
  hero("That's... a perfectly sensible name."),
  gm("There were complaints."),
];

export const TURNED = [
  hero("So the messages go the right way now. Could we send one back?"),
  gm("To whom?"),
  hero("To 'them'. Whoever was still waiting for the water."),
  gm("..."),
  gm("You already did. You told them they were relieved."),
  hero("Grandmaster..."),
  gm("Look at the altar when you pass it. Something is filling up."),
  gm("And the veil across the way has lifted. I can hear that hall from here. It is going around in circles."),
];

export const AT_REST = [
  hero("Did you ever find the duck?"),
  gm("We do not speak of the duck."),
  echo("Quack."),
];

/** At the altar, by how many of its cups are full. */
export const CUPS = [
  [hero("Four cups, all empty."), gm("Do not wash them. They are not dirty, they are waiting.")],
  [hero("One of the cups is full. Where did the water come from?"), gm("You remembered something.")],
  [hero("Two full cups. If I drink one, do I forget it?"), gm("Nobody has been thirsty enough to find out.")],
  [hero("Three. One to go."), gm("Do not tip the altar. It is thinking.")],
];

/** At the altar once it has moved aside, before and after the Well is answered. */
export const CUPS_MOVED = [
  hero("Four full cups, and a hole in the floor. Is it safe to go down?"),
  gm("It has been there for four hundred years."),
  hero("That's not what I asked."),
];
export const CUPS_DRUNK = [
  hero("Three full, one empty."),
  gm("I meant to wash it."),
  hero("Leave it. It looks better like that."),
];

/** What each sealed hall says to anyone who listens at the door. */
export const VEILS = {
  circle: [
    echo("This way."),
    hero("Which way?"),
    echo("Which way?"),
    hero("You said THIS way."),
    echo("This way."),
    hero("...Is it going around in circles, or am I?"),
  ],
  stack: [
    echo("Last one in, first one out."),
    hero("Out of what?"),
    echo("Last one in, first one out."),
    hero("That's a terrible way to run a queue."),
    echo("The queue is across the hall."),
  ],
  queue: [
    echo("Please wait your turn."),
    hero("There's nobody else here."),
    echo("Please wait your turn."),
    hero("I'm the only one in the whole temple!"),
    echo("Then it will not be long."),
  ],
};

export const lost = (reason) => [gm(reason), gm("They have been strung again. Backwards, as always. They have their pride.")];
