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
| 7 | Quest 8: The Circling Hall | Fast and Slow Pointers |
| 8 | Quest 9: The Hall of Last Words | Stack |
| 9 | Quest 10: The Waiting Hall, and an ending for the Temple | Queue |
| 10 | Public release | |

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

## Phases 7 to 9: the other three halls

Each is 21 × 12 tiles, already on the map, and closed by a veil that talks.

| Hall | Where | Teaches |
|---|---|---|
| The Circling Hall | Lower east (gold) | Fast and Slow Pointers |
| The Hall of Last Words | Upper west (purple) | Stack |
| The Waiting Hall | Upper east (rust) | Queue |

Each hall gives one more old conversation about the person who left the army. The
Hero learns more in every one, but never the name. The altar at the top of the nave
is where the Temple can end.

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

## Phase 10: release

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
