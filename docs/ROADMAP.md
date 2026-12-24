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
| 11 (built) | Verdant Arbor, and Quest 12: The Root Maze | Tree Traversal (Depth First) |
| 12 (built) | Quest 13: The Lantern Tree | Level Order (Breadth First) |
| 13 (built) | Quest 14: The Nesting Tree | Binary Search Tree |
| 14 (built) | Quest 15: The Two Paths | Lowest Common Ancestor |
| 15 (built) | Quest 16: The Last Letters, and an ending for the Arbor | Heap |
| 16 (built) | The Paper Isles, and Quest 17: The First Round | Breadth First Search on a graph |
| 17 (built) | Quest 18: The Two Postmasters | Two Colours (Depth First Search on a graph) |
| 18 (built) | Quest 19: The After-Yous | Topological Sort |
| 19 (built) | Quest 20: The Loose Isles | Union-Find |
| 20 (built) | Quest 21: The Least Rope, and an ending for the Isles | Minimum Spanning Tree |
| 21 (built) | The Salt Roads, and Quest 22: The Toll Gates | Dijkstra |
| 22 (built) | Quest 23: The Generous Road | Bellman-Ford |
| 23 (built) | Quest 24: The Table of Towns | Floyd-Warshall |
| 24 (built) | Quest 25: The Last Round | Every Road Once (Hierholzer) |
| 25 (built) | The Long Water, and Quest 26: The Goose Stair | One table row (climbing at the lowest cost) |
| 26 (built) | Quest 27: The Exact Jar | Fewest coins |
| 27 (built) | Quest 28: The Rucksack | 0/1 knapsack |
| 28 (built) | Quest 29: The Two Diaries | Longest common subsequence |
| 29 (built) | Quest 30: One Word, and the end of the first chapter | Edit distance |
| 30 (prepared) | Public release | |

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

## Phases 11 to 15: Verdant Arbor (built)

A forest, reached through the door at the bottom of the Well. Everything here is about
trees. Five quests again, each using something from the Temple.

```text
                 ┌───────────────────────────┐
                 │  The Two Paths            │
                 │  Q15  Common Ancestor     │
                 └─────────────┬─────────────┘
 ┌──────────────────┐   ┌──────┴──────┐   ┌──────────────────┐
 │ The Nesting Tree │   │             │   │ The Last Letters │
 │ Q14 Search Tree  ├───┤  The Great  ├───┤ Q16  Heap        │
 └──────────────────┘   │    Tree     │   └──────────────────┘
 ┌──────────────────┐   │             │   ┌──────────────────┐
 │ The Root Maze    │   │             │   │ The Lantern Tree │
 │ Q12 Depth First  ├───┤             ├───┤ Q13 Level Order  │
 └──────────────────┘   └──────┬──────┘   └──────────────────┘
                               │
                      roots up from the Well
```

- **Map:** a new scene, `VerdantArborScene`, 90 × 64 tiles. The Great Tree stands in
  the middle, with a path around it and five clearings of about 26 × 16.
- **Art:** the Plains sheets already have green, autumn and dead trees, pines, ferns,
  mushrooms, logs and stumps. Roots, branches, lanterns and nests are drawn in code.
- **What opens the way:** thick brambles close each clearing, and pull back when the
  quest before it is solved.
- **What fills up:** the Great Tree is bare on arrival. Each solved quest brings one of
  its five branches into leaf.
- **A new voice:** the Leaves. The Echo repeated things exactly. The Leaves gossip: they
  pass everything on, and each one gets it slightly wrong. The Grandmaster did say there
  would be a warning about them.

### Quest 12: The Root Maze (Tree Traversal, Depth First, built)

- **Code:** `rootMaze.js` in `puzzles/`, `rootMazeQuest.js` and `arborDialogue.js` in
  `quests/`, and the "Root Maze" object layer. `TreeNode` is in
  `challenges/depth-first/treeNode.js`, and the harness for trees takes any function
  from a tree to a list.
- **Scene:** the roots of the Great Tree fork downwards and never join again. A light must
  be left at every knot, from left to right.
- **Mazes 1 and 2:** the roots can be seen. Finish the left side, light the knot, finish
  the right side, go back up.
- **Mazes 3 and 4:** in the dark. Only the knot the Hero stands at can be seen, and which
  side they came back from.
- **Why luck fails:** each root can be entered once, so a side left unfinished stays
  unfinished, and lighting a knot too early ends the attempt.
- **Trial:** `rootsInOrder(root)`: every value, left side first, then the fork, then the
  right side. Several tests are lopsided.
- **Joke:** "Which way is out?" "Up." "Which way is up?" "Out."

### Quest 13: The Lantern Tree (Level Order, Breadth First, built)

- **Code:** `lanternTree.js` in `puzzles/`, `lanternQuest.js` and `lanternDialogue.js`
  in `quests/`, and the "Lantern Tree" object layer. The scene's `clearBrambles()` opens
  a path; the next quests call it in the same way.
- **Scene:** a tree of lanterns that must be lit row by row from the top. A lantern lit
  out of turn goes out, and takes offence.
- **Trees 1 and 2:** the whole tree can be seen. Lighting one lets down the lanterns below
  it, and the Hero puts each at the front or the back of the line.
- **Trees 3 and 4:** in the dark. Only the lantern lit last can be seen, and what hangs
  from it.
- **Why luck fails:** one lantern sent to the wrong place in the line puts the rows out of
  order, and that shows only when its turn comes.
- **Trial:** `brightestOfEachRow(root)`: the largest value in each row. One test is a tree
  that is one long line, where starting again from the top for every row is too slow.
- **Joke:** the lanterns remember the Waiting Hall. "Please take a number."

### Quest 14: The Nesting Tree (Binary Search Tree, built)

- **Code:** `nestingTree.js` in `puzzles/`, `nestingQuest.js` and `nestingDialogue.js`
  in `quests/`, and the "Nesting Tree" object layer.
- **Scene:** birds nest by number: smaller to the left, larger to the right. Something in
  the tree is not a bird.
- **Trees 1 and 2:** lead three lost birds home, with one look for each row of the tree and
  no way back up.
- **Trees 3 and 4:** find the intruder. Every nest agrees with the one right above it, and
  one of them is still wrong, because of a nest much higher up. Tree 3 shows the two
  limits. Tree 4 is dark, and the Hero must carry them.
- **Why luck fails:** one accusation for each tree, and the obvious check, a nest against
  its parent, always comes out clean.
- **Trial:** `isInOrder(root)`: true or false. The tests fail the parent check, limits that
  a real number can reach, and equal numbers.
- **Joke:** the intruder is the four-ton stone duck lost in Quest 7. Nobody asks how it got
  up there. "Quickly."

### Quest 15: The Two Paths (Lowest Common Ancestor, built)

- **Code:** `twoPaths.js` in `puzzles/`, `pathsQuest.js` and `pathsDialogue.js` in
  `quests/`, and the "Two Paths" object layer.
- **Scene:** two travellers came in at the top of a trail that forks downhill, one with a
  bucket and one with a lantern. Somewhere their ways part.
- **Trails 1 and 2:** from the bottom up, every place says one thing to the fork above:
  nobody, the bucket, the lantern, or both. Then the Hero walks down again and points once
  at the lowest place that said both.
- **Trails 3 and 4:** in the dark. Only one place and its two answers can be seen. In trail
  3, one traveller stopped on the other one's way.
- **Why luck fails:** every place must be answered, with four choices each, and a wrong
  answer travels all the way up.
- **Trial:** `whereTheyMeet(root, a, b)`: the value of the lowest place above both. In some
  tests one of the two is that place.
- **Joke:** the Leaves insist that there were nine travellers and a horse.

### Quest 16: The Last Letters (Heap, and the end of the Arbor, built)

- **Code:** `lastLetters.js` in `puzzles/`, `lettersQuest.js` and `lettersDialogue.js` in
  `quests/`, and the "Last Letters" object layer.
- **Scene:** a hollow tree full of letters that were never sent. The most urgent must
  always go first, and more keep falling in.
- **Trees 1 and 2:** the most urgent sits on top. It leaves, the last letter takes its
  place, and the Hero lets that sink, always changing places with the more urgent of the
  two below.
- **Trees 3 and 4:** in the dark. New letters arrive at the bottom between sendings, and
  rise. Only the loose letter and its neighbours can be seen. In tree 4, the letter marked
  with a one is there, and is never sent.
- **Why luck fails:** the first wrong move ends the attempt. Every tree needs both sides,
  and at least one letter that must stop before the bottom.
- **Trial:** `sendMostUrgent(calls)`: a number means a letter arrives, 0 asks for the most
  urgent, -1 if there is none. It uses the list harness from Quest 10. The speed test mixes
  arrivals and sendings, so that sorting once is not enough.
- **Joke:** it is the Waiting Hall with one rule changed. "They would riot."

### The story across the five

The Temple asked who left. The Arbor asks where they went, and why they never came back.

| Quest | What the forest remembers |
|---|---|
| 12 | An empty bucket, left at the first fork. It has been cleaned and mended many times since |
| 13 | One lantern hung for every year that somebody waited. For once the Leaves agree: there were two of them |
| 14 | An old campfire, and a log worn smooth, with a view of the old army road. Somebody watched the wrong road |
| 15 | Two trails that part, and a flat stone with a cup from each traveller. One trail is the young voice's. The other is the tired one's, who left the line at last and went looking |
| 16 | The letters. Every one begins "I only went for water", and none was sent |

- **The turn, in Quest 15:** both came to the same place, year after year, and never on the
  same night.
- **The ending:** one letter at the bottom is in a different hand. It says: "I kept your
  place. Come when you like." The Grandmaster reads it, folds it, and asks the Hero what
  the date is.
- **What stays unsaid:** the Hero still never says who it is. The army's name and both
  travellers' names stay unknown.

### Order of work

1. **Groundwork, with Quest 12:** the new scene and map, the door in the Well, and a
   `TreeNode` for all four languages. Trees are written as rows with gaps, such as
   `[5, 3, 8, null, 4]`, and one helper draws them for the first four quests.
2. **Quests 13 to 16**, one at a time, each played through before the next.
3. **The Great Tree's last branch and the ending**, with Quest 16.

In the code these are `quest11` to `quest15`.

### Things to settle early

- **Deep trees:** Python stops after about 1,000 nested calls. Trials whose natural answer
  calls itself (Quests 12, 14 and 15) keep their trees shallow, so they check the idea and
  not the speed. Quests 13 and 16 have the speed tests.
- **Java:** the checks on GitHub compile and run every Java solution. To run them here too,
  install a compiler (`javac`).

## Phases 16 to 24: graphs

Nine quests, each with a different graph algorithm, in two new regions. A tree is a graph
whose roads never meet again. Here they do.

| Region | Quests | The question it asks |
|---|---|---|
| The Paper Isles | 17 to 21 | What is joined to what? |
| The Salt Roads | 22 to 25 | What does it cost to get there? |

**How it starts:** the 3,911 letters from the Last Letters had no address. The Leaves only
pass things on, so all of them came down in one place: the sorting office of the old
kingdom's post. The Grandmaster has a reply to send too. So far it is one date long.

### The Paper Isles

A lake full of small islands, where the kingdom sorted its post. The road there leads out
of the north side of the Arbor, and opens when Quest 16 is solved. The Hero lands in the south.

```text
                          ┌─────────────┐
                          │ Least Rope  │ ─ ─ up to the Salt Roads
                          │ Q21 Spanning│
                          └──────┬──────┘
 ┌────────────────────┐   ┌──────┴──────┐   ┌──────────────────┐
 │ The Two Postmasters│   │ The Sorting │   │  The After-Yous  │
 │ Q18  Two Colours   ├───┤   Office    ├───┤  Q19  Order      │
 └────────────────────┘   │3,911 letters│   └──────────────────┘
                          └──────┬──────┘
 ┌────────────────────┐   ┌──────┴──────┐   ┌──────────────────┐
 │ The First Round    │   │ The Landing │   │  The Loose Isles │
 │ Q17  Breadth First ├───┤ (from the   ├───┤  Q20  Union-Find │
 └────────────────────┘   │   Arbor)    │   └──────────────────┘
                          └─────────────┘
```

- **Map:** a new scene, `PaperIslesScene`, 90 × 64 tiles, with the grass and water of the Plains.
  The shores and bridges have a small tileset of their own (`shore.png`). The office, the
  letters and the small islands of the puzzle are drawn in code.
- **What opens the way:** a missing bridge before each island. It is let down when the quest
  before it is solved: the new quest calls `scene.buildBridge(path)` with `postmasters`,
  `afteryous`, `loose` or `rope`. Until then a Signpost has something to say about it.
- **What fills up, or rather empties:** the office is buried in letters. Each solved quest
  delivers one of five heaps.
- **A new voice:** the Signposts. The Echo repeated, and the Leaves got it wrong. A Signpost
  is always right, about the very next island and nothing else, and very proud of it. "I know
  EVERYTHING. That way is Elm Island." "And after that?" "There is nothing after that."
  This is also exactly what a graph gives a program: a place, and its neighbours.

### Quest 17: The First Round (Breadth First Search on a graph) (built)

- **Scene:** a letter goes to every island, ring by ring. The bridges run in circles, so
  Quest 13's line of lanterns would never end.
- **Rounds 1 and 2:** look at each neighbour of this island. New: stamp it with the number of
  bridges so far, and it joins the line. Already stamped: leave it. Then ask the first in
  line. When the address has a stamp, follow the stamps back for the shortest way.
- **Rounds 3 and 4:** in fog. Only this island and its neighbours can be seen. In round 4 the
  address can't be reached at all, and the Hero must say so.
- **Why luck fails:** each neighbour is a decision. In a test, 20,000 guessed rounds
  delivered no letter.
- **Files:** `firstRound.js` (rules), `firstRoundQuest.js`, `islesDialogue.js`, and
  `GRAPH_HARNESSES` in `backend/harnesses.js`, which the next graph trials can use too.
- **Trial:** `fewestBridges(n, bridges, start, goal)`: a number, or -1. One test has 200,000 islands.
- **Joke:** the Hero posts a letter to the office they are standing in. It comes back marked
  "Not known here".

### Quest 18: The Two Postmasters (Two Colours, Depth First Search on a graph) (built)

- **Scene:** red post and blue post stopped speaking long ago. Each wants one end of every
  bridge, so two islands joined by a bridge must fly different flags.
- **Lakes 1 and 2:** give the first island a flag, and go on as far as one bridge leads, then
  back along a string. Every neighbour of red must be blue. In lake 2 it can't be done, and the
  Hero must point at the bridge that proves it.
- **Lakes 3 and 4:** in fog, and about half of them can't be shared. Lake 4 is in two pieces, and
  the second needs a start of its own. A list on the quay shows who has no flag yet.
- **Why luck fails:** an island gets a flag only next to one that has a flag, so each colour is
  forced. A bridge may be accused only when both its ends have the same colour, and "all is
  well" counts only when everybody has been asked. In a test, 20,000 guessed lakes were all lost.
- **Files:** `twoPostmasters.js` (rules), `postmastersQuest.js`, `postmastersDialogue.js`. What
  all quests of the Isles share is in `puzzles/isles.js` (growing a lake) and
  `quests/islesQuest.js` (drawing it, fog, the boat, and the way from briefing to trial).
- **Trial:** `canBeShared(n, bridges)`: true or false. Two tests are a ring of about 200,000
  islands, one even and one odd. That is too deep for a function that calls itself, and the
  task says so.
- **Joke:** nobody remembers the reason for the feud. It was the shade of blue.

### Quest 19: The After-Yous (Topological Sort) (built)

- **Scene:** twelve very polite clerks and a door. The building fell in the lake. Each clerk
  stepped back to let the others pass, again and again, until each stood on an island alone.
- **Shifts 1 and 2:** a ribbon runs from each clerk to whoever is waiting for them. Write down
  how many arrive at each clerk. Call one with a zero, and tell everyone who was waiting for
  them: their number goes down by one.
- **Shifts 3 and 4:** in fog. Everybody's number is in the attendance book on the quay, but
  only the ribbons of one clerk can be seen. About half of the third shifts have a circle, and
  the last one always does. The Hero must say so.
- **Why luck fails:** calling a clerk who is still waiting ends the attempt, and so does telling
  somebody twice or not at all. "It is a circle" counts only when no zero is left. In a test,
  20,000 guessed shifts were all lost.
- **Files:** `afterYous.js` (rules), `afterYousQuest.js`, `afterYousDialogue.js`.
- **Trial:** `startingOrder(n, ribbons)`: any order that works, or an empty list. The speed test
  has 200,000 clerks and only one order that works, so a summary of it can be checked. The row
  runs to and fro between both ends, so looking for the next zero is slow from either side. The
  graph harness can now print lists, which Quest 25 needs too.
- **Joke:** "After you." "No, after YOU." The Grandmaster holds the door for all of them.
- **The turn:** the first line of the book has been empty for years. It isn't manners. They are
  keeping somebody's place.

### Quest 20: The Loose Isles (Union-Find) (built)

- **Scene:** the islands were never fixed to the ground. Some have drifted off, and the
  bridges with them. Each rope that is tied makes one raft out of two.
- **Lakes 1 and 2:** each raft has one captain, and is drawn with the captain on top. To compare
  two islands, ask upwards until both captains are found. To join two rafts, tie captain to
  captain, the smaller raft under the larger. Some ropes are for two islands that are on one
  raft already, and the Hero must say so.
- **Lakes 3 and 4:** in fog, with ropes and letters mixed. A letter asks whether two islands are
  on one raft. In lake 4, everyone who was asked on the way up gets tied straight to the captain.
- **Why luck fails:** the plan was a limited number of questions. Now each mistake ends the attempt
  at once, and the Grandmaster says which rule it broke and on which island. Pressing any key wins
  about 1 in 10,000 of the first lakes. Always tying the first raft under the second loses at
  least three of four second lakes, and never winding up the ropes loses every last one.
- **Files:** `looseIsles.js` (rules), `looseIslesQuest.js`, `looseIslesDialogue.js`. The island
  quests now share the drawing of ribbons and ropes.
- **Trial:** `sameRaft(n, calls)`: each call ties two islands or asks about two. The speed test has
  200,000 islands and almost 400,000 calls. Half of the islands are tied from one side and half
  from the other, so tying without a rule grows a row of 100,000 either way. Either habit alone,
  the sizes or the shorter ropes, is fast enough.
- **Joke:** a captain of eleven and a captain of one, each convinced that the other raft joined
  theirs.
- **The turn:** the oldest rope of all has an army knot, and nothing on its other end. The
  Grandmaster ties it without looking. The island with the cup was never tied to anything, so it
  is in a different place on every map.

### Quest 21: The Least Rope (Minimum Spanning Tree, and the end of the Isles) (built)

- **Scene:** every island must be joined to the rest for good, and there is one roll of rope.
- **Lakes 1 and 2:** take the ropes from the shortest to the longest. Tie one if its two ends
  are on different rafts, and leave it if not. This is Quest 20's question, used as a tool.
- **Lakes 3 and 4:** in fog. Only one rope and its two ends can be seen, so the captains must be
  asked. In lake 4 the island with the cup is there, and only the longest rope reaches it.
- **Any right order counts:** a rope may be tied if it is a shortest one that joins some raft to
  the rest. So growing one raft (Prim) works as well as going from short to long (Kruskal).
- **Why luck fails:** the roll is exactly long enough, and the first mistake ends the attempt. Of
  20,000 lakes each, the shortest first with a coin for tie or leave won 1.3%, 0.15%, 0.07% and
  none. Asking the captains but taking the ropes in any order won 4%, 1.5%, 0.5% and 0.3%.
- **Files:** `leastRope.js` (rules), `leastRopeQuest.js`, `leastRopeDialogue.js`.
- **Trial:** `leastRope(n, ropes)`: the total length, or -1. The speed test has 200,000 islands and
  almost 400,000 ropes, in no order. Tying captains without a rule and looking through all ropes for
  every knot are both too slow. Growing one raft with a heap is fast enough.
- **Joke:** the longest rope is very beautiful, and the Hero may not use it. "Can't I even LOOK at it?"
- **Ending:** the last heap leaves, and the floor of the office can be seen: the neat hand has moved
  to "Somewhere nearer the road". The letter from Quest 17 that had no bridge was the only one ever
  sent, and nobody got it. The Hero and the Grandmaster take it along.
- **The road:** a bridge leads to the foot of the hills. A toll gate shuts the road there: "One coin.
  Back in five minutes." There is moss on the sign. Whoever rings the bell gets the Tollkeeper.

### The Salt Roads

Dry hills above the lake, where the sea used to be, with a toll gate on every road.

```text
 ┌──────────────────┐   ┌─────────────┐   ┌─────────────────────┐
 │ The Generous Road│   │             │   │ The Table of Towns  │
 │ Q23 Bellman-Ford ├───┤ The Resting ├───┤ Q24 Floyd-Warshall  │
 └──────────────────┘   │    House    │   └─────────────────────┘
 ┌──────────────────┐   │             │   ┌─────────────────────┐
 │ The Toll Gates   │   │  one lamp   │   │ The Last Round      │
 │ Q22 Dijkstra     ├───┤  for each   ├───┤ Q25 Every Road Once │
 └──────────────────┘   └──────┬──────┘   └─────────────────────┘
                               │
                     down to the Paper Isles
```

- **Map:** a new scene, `SaltRoadsScene`, 90 × 56 tiles, on the desert sheet, which the Plains
  hardly use. The white pan, the roads and the edges have a small tileset of their own (`salt.png`).
- **What opens the way:** a toll gate before each place. It lifts when the quest before it is
  solved. Until Quest 25 is built, a sign on each gate says why it is shut.
- **The Resting House** has a light on, no guests, and is always fully booked.
- **What the four quests share:** `TownsQuest` (`townsQuest.js`) draws towns, roads with a price,
  the sandstorm and the goat. It extends `IslesQuest`, so it plays like the lakes.
- **What fills up:** the Grandmaster's reply. It arrives with a date. Each quest adds a few
  words, and usually loses some.
- **A new voice:** the Tollkeeper, who charges for everything. "That will be one coin." "For
  WHAT?" "For asking. That is two."

### Quest 22: The Toll Gates (Dijkstra) (built)

- **Scene:** each road has a price. The way with the fewest gates is rarely the cheapest, and
  the cheapest next gate is a worse guide still.
- **Maps 1 and 2:** a list holds the best price known for each town. The goat stands in one town.
  Write down every neighbour that gets cheaper from there, then send the goat to the cheapest town
  on the list. The list is in the order the towns were found, so the cheapest one must be looked for.
- **Maps 3 and 4:** in a sandstorm. Only this town, its roads and the list can be seen. In map 4 one
  road costs nothing, which changes nothing about the method.
- **Three mistakes:** writing down a price that is not lower, leaving a town before every lower price
  is written down, and going to a town that is not the cheapest. Each one ends the attempt, and the
  Grandmaster says which prices were wrong.
- **Why luck fails:** both shortcuts are too dear on every map, some prices fall at least twice, and
  the goal gets a price before its lowest one. Writing everything down correctly but going to the
  towns in the order they were found wins 8%, 5.5%, 2.3% and 0.3% of the four maps, and going to any
  town on the list 4.5%, 1%, 0.8% and 0.5%. Tossing a coin, always writing and going straight to the
  goal never win.
- **Files:** `tollGates.js` (rules), `tollGatesQuest.js`, `tollGatesDialogue.js`, and
  `saltDialogue.js` for the region.
- **Trial:** `cheapestWay(n, roads, start, goal)`: a price, or -1. The speed test has 100,000 towns
  and almost 250,000 roads. Town 0 leads to every other town, and a row of cheap roads is a little
  cheaper each time. So looking through every town for the cheapest is too slow, and so is taking the
  towns in the order they were found and correcting them again and again.
- **Jokes:** the Hero asks whether there is a discount for saving the kingdom. There is a fee. The
  goat is called Receipt, because people kept asking for one.
- **Ending:** the toll book shows the neat hand on the same day of every year, paying for two: "The
  other one is just behind me." The Tollkeeper held the gate for five minutes each time, and then
  went to look down the road. That was the sign. The Grandmaster uses one of the tolls that are
  still open. The Hero pays one coin.
- **How they could afford it:** they always went home by the Generous Road. That is Quest 23.

### Quest 23: The Generous Road (Bellman-Ford) (built)

- **Scene:** some roads pay the traveller. A settled town can now become cheaper later, so
  yesterday's method gives a wrong price. Every road goes one way: if one that pays went both
  ways, walking up and down it would already pay for ever.
- **Boards 1 and 2:** 5 and 6 towns. Go through the tickets of all roads, one after another, and ask
  of each: does it make the town at its end cheaper? A mark on the ticket shows what fell in this
  round. If anything did, go round again. If a whole round changes nothing, the board is finished.
- **Boards 3 and 4:** in a sandstorm, with only one road in view. Board 3 has a circle that does not
  pay in the end. Board 4 has one that does, two coins each time round. With five towns, four rounds
  are always enough, so if a fifth still finds something cheaper, the Hero must say so. It also
  counts earlier, as soon as the ways on the board lead into themselves.
- **Six mistakes**, each explained with the real numbers: writing down a price that is not lower,
  missing one that is, stopping too early, going round once too often, calling a circle that is not
  proven, and not calling one that is.
- **Why luck fails:** a board takes 21 to 35 decisions. Only boards on which Quest 22's method gives a
  wrong price are used. Tossing a coin and always writing never win. Writing down only first prices
  wins 7%, 10%, 4% and none. Whoever gets every road right but guesses after each round wins 2%, 4%,
  1% and 5%.
- **Files:** `generousRoad.js` (rules), `generousRoadQuest.js`, `generousRoadDialogue.js`.
- **Trial:** `pricesWithGifts(n, roads)`: the lowest price of every town from town 0, or an empty list
  if a circle pays for ever. Every town can be reached. The speed test has 1,500 towns and almost
  3,000 roads in the worst order, so each round gets only one more town right. That is enough: the
  method itself is slow, and only trying every way is too slow.
- **A new voice:** the Host, who gives everything away and is hurt by a no. The opposite of the
  Tollkeeper, and just as hard to get away from.
- **Joke:** the Hero finds the circle that pays, and is not seen again until dinner.
- **Ending:** the neat hand went round the circle once a year, and never twice. Two coins, one toll
  for each of two. "They said there was only one thing missing at home." The road opens again, with a
  sign: "Once round each".
- **To pick up later:** the counting house is adding up everything this road will ever pay (Quest 24).
  The one thing the neat hand ever asked for was a second chair, and the Host gave them two. So
  there are three chairs at the end (Quest 25).

### Quest 24: The Table of Towns (Floyd-Warshall) (built)

- **Scene:** all that is left of the counting house is one wall, because the rest was a cost. On it is
  the price from every town to every other, and half of it is empty.
- **Walls 1 and 2:** 4 and 5 towns. The towns are opened in turn as a stop on the way. For every pair,
  ask: is it cheaper through here? Two frames show the prices that have to be added. Write down
  everything that is cheaper, then open the next town.
- **Walls 3 and 4:** by candle. Only the row and the column of the open town can be seen, and the one
  price in question. That is all it needs.
- **The town without a name** is on wall 4. Somebody has already written the lowest price from every
  town to it. No way leads out of it, so nothing ever gets cheaper through it.
- **Mistakes**, each explained with the real numbers: writing down a price that is not lower, or for a
  pair that has no way through the open town, and opening the next town while something is left behind.
- **Why luck fails:** about 7, 15, 15 and 8 prices have to be written down, and between 7 and 19 others
  look possible and are not cheaper. Tossing a coin, only filling the gaps, and always writing never
  win. Whoever gets 19 of 20 pairs right wins 49%, 21%, 21% and 30%.
- **Files:** `tableOfTowns.js` (rules), `tableOfTownsQuest.js`, `tableOfTownsDialogue.js`.
- **Trial:** `everyPrice(n, roads)`: the whole table, row by row, with 1000000 where there is no way.
  Some roads pay, so Dijkstra from every town gives a wrong answer. The tests also catch the usual
  mistake, opening the towns in the innermost loop, and adding a gift to "no way". The big test has
  200 towns.
- **A new voice:** the Accountant, who loses count whenever somebody says a number. The Hero shouts
  them, and the Grandmaster says "one" instead of "you".
- **Joke:** the price from a town to itself is zero. The Tollkeeper is still appealing this.
- **Ending:** the Accountant has known since the second year that the sum never ends. "It was a long way
  home." The wall says it is three, and not eleven. They go home, and leave a note.
- **To pick up later:** the way to the town without a name was worked out from everywhere, because
  nobody knew where the other one was. It is the last door on the post round (Quest 25).

### Quest 25: The Last Round (Every Road Once, Hierholzer) (built)

- **Scene:** the post goes down every road once, and down none of them twice. The Grandmaster has
  already set off, and is stuck after eight steps.
- **Rounds 1 and 2:** count the roads at each town. With no odd towns, the walk ends where it
  began. With two, it must start at one and it can only end at the other.
- **The walk:** take any open road. When there is none, go back along the string to the last town
  that has one. Every town left backwards is written down, from the end of the round to its beginning.
- **Round 3** can't be walked, and the Hero must say so. Two Neighbours have argued about its seven
  bridges for a hundred years.
- **Round 4:** in a sandstorm. Only one town and its roads can be seen. One of the two odd towns
  is the last door, so the round has to begin at the other.
- **Five mistakes**, each explained with the real numbers: beginning in an even town, beginning at the
  last door, beginning where nobody can, giving up too early, and going back while a road is open.
- **Why luck fails:** from the right start the walk can't go wrong, so the choice of the start is the
  test. Only maps are used on which careless walking gets stuck often.
- **Files:** `lastRound.js` (rules), `lastRoundQuest.js`, `lastRoundDialogue.js`.
- **Trial:** `everyRoadOnce(n, roads)`: the round with the smallest numbers first, or an empty
  list. That has one right answer, so a big test can be checked. One has 200,000 roads. The solution
  was compared with trying every walk on 4,400 small maps, with several roads between two towns.
- **Ending:** the Grandmaster can't knock, and calls it being thorough. Nobody answers. There are two
  cups, one of them warm, and a note: "Gone for water. Back soon." The table is carried outside, and
  it has three chairs. The Tollkeeper charges nothing for the last stop.

### The story across the nine

The Arbor ended with a letter in a neat hand: "I kept your place. Come when you like." The
Isles ask where the one who wrote it went. The Salt Roads ask what it takes to follow.

| Quest | What the post remembers |
|---|---|
| 17 | On every old map in the office, somebody drew a small cup beside one island. The same neat hand |
| 18 | A change of address, the first ever posted here. The water has taken everything but the date. The Grandmaster checks it against their own, twice |
| 19 | The clerks' attendance book. One name is first every morning for years, and it is smudged |
| 20 | The first rope ever tied here has an army knot. The Grandmaster unties it, and ties it again, without looking |
| 21 | The neat hand ran this office, and left. Forwarding address: "Somewhere nearer the road" |
| 22 | The toll book. Every year, one traveller paid for two. "The other one is just behind me" |
| 23 | Why they could afford it: they found the circle that pays, went round it exactly enough, and left it |
| 24 | One row of the table has no name. Somebody measured the way to it from every town there is |
| 25 | The round can only end at one door. There is a light on |

- **The reply:** it never gets past "Dear". By Quest 25 the Grandmaster gives it to the Hero to
  carry, and then takes it back. Some letters are delivered by hand.
- **The ending:** nobody answers. The door is open, there are two cups on the table, and one
  is still warm. A note in the neat hand says: "Gone for water. Back soon." The Hero: "You
  have GOT to be joking." The Grandmaster takes the chair by the cold cup, and waits.
- **What stays unsaid:** both names, and whose table it is. The Hero counts the chairs, and
  there are three.

### Order of work

1. **Groundwork, with Quest 17 (done):** the scene and map of the Isles, the road out of the Arbor,
   a helper that draws islands and bridges, and one harness for all nine trials. Each gets a
   number of places and a list of roads, `[a, b]` or `[a, b, price]`, and some more numbers.
2. **Quests 18 to 21**, one at a time, each played through before the next.
3. **Quest 22 (done), with the scene and map of the Salt Roads.**
4. **Quests 23 to 25 (done).**

In the code these are `quest16` to `quest24`.

### Checked before building

- **Time:** a plain Python solution of every trial, at the sizes above, takes about one second
  or less on the computer this was planned on. The limit is five seconds on Judge0, which may be slower.
- **One answer:** the server sees only a summary of a large answer, so each large test must
  have exactly one. That holds for all nine. For Quest 25, the smallest-first walk was
  compared with trying everything on 4,000 small maps, and always agreed.
- **Fairness:** each puzzle's generator must throw away maps on which a shortcut happens to
  work, and a test must prove it.

## Phases 25 to 29: The Long Water (dynamic programming) (built)

"Soon" gets longer and longer. Two rows of footprints lead up the mountain behind the last door, and
between them the marks of two buckets. The Hero leaves a note, "Gone to look for you. Back soon.",
and they follow. All five quests are about the same idea: work out the small answers first, write
them down, and never work one out twice.

- **Map:** a new scene, `LongWaterScene`, on snow, with a frozen stream. Five terraces, one above
  the other. Each stair is opened by the quest below it.
- **What the five share:** `table.js` (rules) and `waterQuest.js` (drawing). A table is filled in
  one place at a time. For each place the hero clicks the place it comes from. A choice is right if
  its value is the best one, so ties can go either way.
- **Trials** share one harness. Each gets lists, words and numbers, and returns one number.

| Quest | The puzzle | Trial and speed test |
|---|---|---|
| 26 The Goose Stair | Every step has geese on it. Climb one step or two at a time, and wake as few as possible. In the snow only the last two signs can be read, and that is enough | `fewestHonks(geese)`, 1,000,000 steps |
| 27 The Exact Jar | Fill a jar to the brim with as few buckets as possible. The largest bucket first is wrong | `fewestBuckets(sizes, jar)`, a jar of 100,000 |
| 28 The Rucksack | First pack by hand, then by table: take the thing, or leave it? | `bestPack(limit, weights, worths)`, 100 things and a limit of 10,000 |
| 29 The Two Diaries | First tie the same days together with threads that never cross, then by table | `sharedDays(a, b)`, 1,500 days each |
| 30 One Word | Turn one word into another with as few changes as possible | `fewestChanges(from, to)`, 1,500 letters each |

- **New voices:** the Goose ("HONK."), the Cooper, who makes excellent buckets with one small
  problem each, and the Mule, called Maybe, who says "No."
- **What each quest leaves behind:** the quietest steps are worn, by somebody who knows them. The
  Cooper sold two buckets, one of them "for somebody who is late". The list in the rucksack has three
  cups on it, and one small coat. The two diaries agree on more days than either would admit, and
  the last page says "I shall take the upper path home".
- **The end of Quest 30 is not the end of the story.** At the spring stands a full bucket, and the
  water in it still moves. They run home. Their note has been turned over: "Gone to look for YOU.
  Back soon." They left the door open, and it is shut. Then somebody knocks, from the inside.
  Black, and a card: "BACK SOON."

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

## Phase 30: release

Done:

- One command serves the game and its API, ready for a hosting service. See Hosting in
  [GAME_ARCHITECTURE.md](game-design/GAME_ARCHITECTURE.md#hosting).
- Every push runs the tests, with every reference solution in all four languages.
- Menus, puzzles and Code Trials fit on small laptops, down to 1280 × 600.
- The architecture document describes the real game.
- The game can be played with a mouse, or by touch on a phone held sideways.

To do:

- Choose a domain, then publish on GitHub Pages. The workflow is ready, and the steps are under
  [Hosting](game-design/GAME_ARCHITECTURE.md#hosting). JavaScript trials work there.
- Later, if players ask for it: a server and a code runner for C++, Java and Python.
- Watch five people who don't know these algorithms play it, and fix where they stall.
