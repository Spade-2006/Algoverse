# AlgoVerse roadmap

What gets built next, in order. Each phase ends with something playable.
Quests are counted from the Dungeon: Quest 1 is the Fifteen Stones and Quest 2 is
the Soul-Bind Pillars (called `quest1` in the code and "Quest I" in the README).

| Phase | Result | Teaches |
|---|---|---|
| 1 (built) | Both quests, Settings and the Codex finished | Binary Search, Two Pointers |
| 2 (built) | Quest 3: The Crimson Mist Corridor | Sliding Window |
| 3 (built) | Quest 4: The Artillery Strike Zones | Prefix Sum |
| 4 (built) | Quest 5: The Titan-Breaker Siege | Binary Search on Answer |
| 5 (built) | Quest 6: The Fallen Army, and an ending for the Plains | Kadane's Algorithm |
| 6 (built) | The Temple of Echoes, and Quest 7: The Hall of Whispers | Linked List |
| 7 (built) | Quest 8: The Circling Hall | Fast and Slow Pointers |
| 8 (built) | Quest 9: The Hall of Last Words | Stack |
| 9 (built) | Quest 10: The Waiting Hall | Queue |
| 10 (built) | Quest 11: The Well, and an ending for the Temple | Monotonic Stack |
| 11 | Public release | |

## The rule every quest follows

The puzzle must be winnable by the algorithm and not by luck or brute force.
Quest 1 does this with four looks at fifteen stones. Quest 2 does it by hiding
the sum on the second pillar. Quest 3 does it by never showing the whole ward at
once. Quest 4 does it by allowing two looks per strike. Quest 5 does it by allowing just
enough tests to halve the range. Quest 6 does it by hiding every soldier but one.
Quest 7 does it by really cutting and tying the threads: of the 24 orders of its four
moves, one works. A quest is ready for the Code Trial only when a
test proves both halves: the right method always wins, and guessing does not.

## Phase 2: The Crimson Mist Corridor (built)

The south-west region of the Plains, across the bridge that Quest 2 opens.

- **Rules:** `frontend/src/game/puzzles/mistCorridor.js`
- **Quest, scenery and dialogue:** `frontend/src/game/quests/`
- **Map:** the "Mist Corridor" object layer in `plains-of-origin.tmx`. Move a prop
  there, export to JSON, and the game follows.
- **Speed test:** a hidden test can give `length` instead of an array. The harness
  then builds the values inside the player's program.

Quest 2 still lives inside `PlainsOfOriginsScene.js`. New quests should follow the
`quests/` pattern: one class that draws the rules, reads the keys and reports its
own save flags.

## Phase 3: The Artillery Strike Zones (built)

The south-east of the Plains. A stone rises in the river when Quest 3 is solved.

- **Rules:** `frontend/src/game/puzzles/artilleryField.js`
- **Quest and dialogue:** `artilleryQuest.js` and `artilleryDialogue.js` in
  `frontend/src/game/quests/`
- **Shared by all new quests:** `regionQuest.js` (panel, camera, scenery, prompts)
  and `props.js` (scenery art)
- **Map:** the "Artillery Field" object layer
- **Art:** the project has no siege engines, so they stay unseen behind the hills.
  Craters, smoke, shells and flashes are drawn in code.

Every pass includes a strike of five or seven craters. Without one, carving "the
last three craters" could answer everything.

## Phase 4: The Titan-Breaker Siege (built)

The east of the Plains, through the gate at the end of the artillery road.

- **Rules:** `frontend/src/game/puzzles/siegeWall.js`
- **Quest and dialogue:** `siegeQuest.js` and `siegeDialogue.js` in
  `frontend/src/game/quests/`
- **Map:** the "Titan-Breaker Siege" object layer
- **Story:** the wall guards a list of the people who first worked out each method.
  One name is worn away after "Grand...". The last row is an army that marched north.

## Phase 5: The Fallen Army (built, and last in the Plains)

The north of the Plains, across the river from the garden behind the wall.

- **Rules:** `frontend/src/game/puzzles/fallenArmy.js`
- **Quest and dialogue:** `armyQuest.js` and `armyDialogue.js` in
  `frontend/src/game/quests/`
- **Map:** the "Fallen Army" object layer
- **Art:** the project has no soldiers, so they are drawn in code from a small grid
  of letters at the top of `armyQuest.js`.
- **Story:** someone left the last rank long ago and walked south. The Grandmaster
  changes the subject. The road north leads to the Temple of Echoes.

## Phase 6: The Temple of Echoes and the Hall of Whispers (built)

A region of its own, reached by the road north. Walking out of its south door leads back.

- **Region:** `TempleOfEchoesScene.js`. What every region shares (hero, dialogue box,
  camera, saving, travel) is in `regionScene.js`, and what every quest shares is in
  `regionQuest.js`.
- **Map:** `assets/maps/temple-of-echoes/`, 68 × 44 tiles: an entrance, a nave and
  four halls. The "Temple" object layer holds the scenery and the veils.
- **Rules:** `frontend/src/game/puzzles/whisperChain.js`
- **Quest and dialogue:** `whispersQuest.js` and `whispersDialogue.js` in
  `frontend/src/game/quests/`
- **Story:** the echoes repeat old conversations. The last row speaks in the
  Grandmaster's voice, but young: "Tell them I only went for water."

## Phases 7 to 10: the rest of the Temple (built)

Five quests in all. Four halls stand around the nave, and the fifth is underneath.

```text
                    ┌─────────┐
                    │  altar  │ ─ ─ stairs down ─ ─ ┐
 ┌──────────────┐   │ 4 cups  │   ┌──────────────┐  │  ┌─────────────────┐
 │ Last Words ✓ │   │         │   │Waiting Hall ✓│  └─▶│                 │
 │  Q9  Stack   ├───┤  nave   ├───┤  Q10  Queue  │     │   The Well ✓    │
 └──────────────┘   │         │   └──────────────┘     │  Q11 Monotonic  │
 ┌──────────────┐   │         │   ┌──────────────┐     │      Stack      │
 │   Whispers   │   │         │   │Circling Hall✓│     │                 │
 │ Q7 Linked ✓  ├───┤         ├───┤ Q8 Fast/Slow │     └─────────────────┘
 └──────────────┘   ├─────────┤   └──────────────┘
                    │ entrance│ ─ ─ road to the Plains
                    └─────────┘
```

- **Halls:** the three empty ones are already built, 21 × 12 tiles each. A veil lifts
  when the quest before it is solved.
- **Cups:** four empty cups stand on the altar. Each solved hall fills one with water.
  When all four are full, the altar moves aside and shows a stair.
- **The Well:** a new room of 26 × 20 tiles, added east of the halls (columns 84–109,
  rows 10–29), so nothing already on the map moves and old saves stay valid. The map
  grew from 68 to 114 columns, far enough apart that a wide screen never shows both. The stair fades to it, and the camera is kept inside
  whichever area the hero is in.

### Quest 8: The Circling Hall (Fast and Slow Pointers, built)

- **Code:** `circlingHall.js` in `puzzles/`, `circlingQuest.js` and
  `circlingDialogue.js` in `quests/`, and the "Circling Hall" object layer.

- **Scene:** rooms that all look alike, joined one way. The Hero keeps arriving where
  they started. The Echo offers to help, and walks twice as fast.
- **Paths 1 to 3:** does each one end, or circle? The first is drawn on the floor. Send the Hero one room and the
  Echo two. If they ever meet, it circles.
- **Paths 4 and 5:** find the room where the circle begins. Path 4 is drawn. After they meet, one goes back to
  the entrance, and both walk one room at a time until they meet again.
- **Why luck fails:** the rooms are dark and nothing can be marked. The only news is
  whether the two are in the same room. An answer the walk has not proved always
  loses, a first meeting is never accepted as the beginning, and the last lamp has oil for the method and two spare steps.
- **Trial:** `circleStart(head)`. One test is a chain of 300,000. A solution that
  remembers every node also passes, because the tests can't measure memory.
- **Joke:** the Echo keeps arriving first. "I walked." "You did NOT, I was THERE."

### Quest 9: The Hall of Last Words (Stack, built)

- **Code:** `lastWords.js` in `puzzles/`, `lastWordsQuest.js` and
  `lastWordsDialogue.js` in `quests/`, and the "Hall of Last Words" object layer.

- **Scene:** masks argue. Each opening word must be answered by its partner, and the
  last mask to speak must be answered first.
- **Arguments 1 and 2:** put each question on the pile. When an answer comes, compare it
  with the top one. The pile is visible. The first is sound. In the second, one answer
  fits an earlier question instead of the last.
- **Arguments 3 and 4:** only the top mask can be seen. In the third, someone is never
  answered. The fourth may have any fault, or none.
- **Why luck fails:** every word is a decision, and one wrong decision ends the row.
- **Trial:** `isAnswered(words)`, the matching brackets problem, with one test nested
  300,000 deep.
- **Joke:** the argument is about whose turn it is to fetch the water.

### Quest 10: The Waiting Hall (Queue, built)

- **Code:** `waitingHall.js` in `puzzles/`, `waitingQuest.js` and
  `waitingDialogue.js` in `quests/`, and the "Waiting Hall" object layer.

- **Scene:** spirits have waited four hundred years in the order they came. Their
  tablets can only be kept in piles, and a pile gives back the newest first.
- **Line 1:** two piles. Pour one onto the other and the order turns around.
- **Line 2:** new spirits keep arriving between calls. Pour only when the serving pile
  is empty, or someone is served out of turn.
- **Lines 3 and 4:** the same, with a limit on lifting. In the last, only the top tablet
  of each pile can be read.
- **Why luck fails:** there are exactly enough moves for each tablet to be lifted
  twice, so pouring back and forth runs out.
- **Trial:** `serveInOrder(calls)`: a number arrives, or a zero asks for the next one.
  One test has a line of 400,000. Any fast queue passes.
- **Joke:** the Hero is given number 4,000,001. "Now serving: four."

### Quest 11: The Well (Monotonic Stack, and the end of the Temple, built)

- **Code:** `theWell.js` in `puzzles/`, `wellQuest.js` and `wellDialogue.js` in
  `quests/`, and the "Well" object layer. The altar and the stairs are in
  `TempleOfEchoesScene.js`.

- **Scene:** statues of different heights line the shaft. Each voice rises until a
  taller statue stops it. For each one: who stops it?
- **Rows 1 and 2:** heights are visible. Walk down the row once, keeping a pile of voices that
  have not been stopped. A taller statue answers every shorter one on top of the pile.
- **Rows 3 and 4:** in the dark. Only the statue in front and the top of the pile can be seen.
- **Why luck fails:** the row is walked once, and each voice can be added once and
  removed once. Looking back is not possible.
- **Trial:** `whoAnswers(heights)`: the next taller height for each one, or -1. One
  test is 600,000 heights, mostly falling, where checking pairs is too slow.
- **Why it is last:** it needs the pile from Quest 9 and the patience from Quest 10.

### The story across the five

| Quest | What the echoes repeat |
|---|---|
| 7 (built) | "Tell them I only went for water." The Grandmaster's voice, but young |
| 8 | Footsteps that leave, and come back three times before they leave for good |
| 9 | Two people arguing about who should go. One says: "I will. I walk faster." |
| 10 | A place was kept in the line. Every day, someone said: "They are just behind me." |
| 11 | At the bottom, the well is dry. It always was. The young voice finds this out, and does not go back |

At the end the Grandmaster drinks from one of the four cups and says only: "It is
warmer than I expected." The Hero now knows who left the army, and does not say it.
The name stays unknown. A door on the far side of the Well leads to the next region.

### Order of work

One quest at a time, each played through before the next. The cups came with Quest 8,
and the Well's room and stair with Quest 11.

## How the two of them talk

Described at the top of `mistDialogue.js`. In short: the Hero complains and is
right to, the Grandmaster is calm and mentions danger slightly too late, and the
joke comes before the rule so the rule is what stays.

## Land left in the Plains

The map is 90 × 60 tiles. A full-size quest uses about 32 × 18.

| Empty area | Columns, rows | Size | Fits |
|---|---|---|---|
| Hills behind the artillery field | 45–66, 30–41 | 22 × 12 | One small quest |
| North-east corners | 62–76 and 79–89, 0–7 | 15 × 8 and 11 × 8 | Secrets or scenery |

## Phase 11: release

- Host the game, and a code runner for C++, Java and Python. JavaScript already
  works in the browser without one.
- Run the tests automatically on every push.
- Watch five people who don't know these algorithms play it, and fix where they stall.
- Check it on small laptops. Decide whether phones are supported.
- Replace the outdated `docs/game-design/GAME_ARCHITECTURE.md`.

## Open decision

Quest 2's Code Trial accepts a slow solution that tries every pair, because its
inputs are small. The speed test from Phase 2 could be added there too, so
the trial checks the technique and not just the answer. Recommended: yes.
