# AlgoVerse roadmap

What gets built next, in order. Each phase ends with something playable.
Quests are counted from the Dungeon: Quest 1 is the Fifteen Stones and Quest 2 is
the Soul-Bind Pillars (called `quest1` in the code and "Quest I" in the README).

| Phase | Result | Teaches |
|---|---|---|
| 1 (built) | Both quests, Settings and the Codex finished | Binary Search, Two Pointers |
| 2 (built) | Quest 3: The Crimson Mist Corridor | Sliding Window |
| 3 (built) | Quest 4: The Artillery Strike Zones | Prefix Sum |
| 4 | The Titan-Breaker Siege | Binary Search on Answer |
| 5 | The Fallen Army, and an ending for the Plains | Kadane's Algorithm |
| 6 | Public release | |

## The rule every quest follows

The puzzle must be winnable by the algorithm and not by luck or brute force.
Quest 1 does this with four looks at fifteen stones. Quest 2 does it by hiding
the sum on the second pillar. Quest 3 does it by never showing the whole ward at
once. Quest 4 does it by allowing two looks per strike. A quest is ready for the Code Trial only when a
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
- **Shared by all new quests:** `plainsQuest.js` (panel, camera, scenery, prompts)
  and `props.js` (scenery art)
- **Map:** the "Artillery Field" object layer
- **Art:** the project has no siege engines, so they stay unseen behind the hills.
  Craters, smoke, shells and flashes are drawn in code.

Every pass includes a strike of five or seven craters. Without one, carving "the
last three craters" could answer everything.

## Land left in the Plains

The map is 90 × 60 tiles. The artillery field, a full-size quest, uses 32 × 18.

| Empty area | Columns, rows | Size | Fits |
|---|---|---|---|
| North, east of the ruins | 25–59, 0–27 | 35 × 28 | Two full-size quests, or one very large |
| East, above the lower river | 61–89, 10–27, and 69–89, 28–39 | 29 × 18 and 21 × 12 | One full-size quest |
| Hills behind the artillery field | 45–66, 30–41 | 22 × 12 | One small quest |
| Strip beyond the fence | 79–89, 42–59 | 11 × 18 | A path to the east area |
| North-east corners | 62–76 and 79–89, 0–7 | 15 × 8 and 11 × 8 | Secrets or scenery |

Suggested: the Titan-Breaker Siege in the east area, through the fence, and the
Fallen Army in the north. That leaves room for one more full-size quest and a small one.

## Phases 4–5: the rest of the Plains

| Quest | Puzzle idea | What stops brute force |
|---|---|---|
| Titan-Breaker Siege | Find the weakest catapult strength that still breaks the wall in time | Few test shots; each one says only "enough" or "not enough" |
| Fallen Army | Find the strongest unbroken line of soldiers, some of whom weaken it | One pass, and the player must choose when to abandon a line and start again |

The Titan-Breaker Siege deliberately calls back to the Fifteen Stones: the same
halving, but over answers instead of positions.

## Phase 6: release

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
