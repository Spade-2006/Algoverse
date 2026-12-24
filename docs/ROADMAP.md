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
| 18 | Quest 19: The After-Yous | Topological Sort |
| 19 | Quest 20: The Loose Isles | Union-Find |
| 20 | Quest 21: The Least Rope, and an ending for the Isles | Minimum Spanning Tree |
| 21 | The Salt Roads, and Quest 22: The Toll Gates | Dijkstra |
| 22 | Quest 23: The Generous Road | Bellman-Ford |
| 23 | Quest 24: The Table of Towns | Floyd-Warshall |
| 24 | Quest 25: The Last Round | Every Road Once (Hierholzer) |
| 25 to 29 | Quests 26 to 30, not planned yet | |
| 30 (prepared) | Public release, once there are 30 quests | |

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

### Quest 19: The After-Yous (Topological Sort)

- **Scene:** twelve very polite clerks. Each one waits until certain others have started, and
  nobody has started for a long time.
- **Offices 1 and 2:** write above each clerk how many they are waiting for. Call one with a
  zero, and lower the number of everyone who was waiting for them.
- **Offices 3 and 4:** the arrows can't be seen, only the numbers. In office 4 the last few
  wait for each other in a circle, and the Hero must say so.
- **Why luck fails:** calling a clerk who is still waiting ends the attempt. "It is a circle"
  counts only when no zero is left and somebody is.
- **Trial:** `startingOrder(n, waits)`: any order that works, or an empty list. The speed test
  has 200,000 clerks and only one order that works, so a summary of it can be checked.
- **Joke:** "After you." "No, after YOU." The Grandmaster holds the door for all of them.

### Quest 20: The Loose Isles (Union-Find)

- **Scene:** the islands were never fixed to the ground. Some have drifted off, and the
  bridges with them. Each rope that is tied makes one raft out of two.
- **Lakes 1 and 2:** each raft has one captain. To compare two islands, ask upwards until
  both captains are found. To join two rafts, tie captain to captain, the smaller raft under
  the larger.
- **Lakes 3 and 4:** in fog, with ropes and questions mixed. In lake 4, everyone who was
  asked on the way up gets tied straight to the captain.
- **Why luck fails:** the Hero has a limited number of questions to ask. Checked with 2,000 lakes of 12 islands:
  the method never needed more than 17, and careless tying never fewer than 46.
- **Trial:** `sameRaft(n, calls)`: each call ties two islands or asks about two. One test has
  400,000 calls, where searching the raft each time is too slow.
- **Joke:** each captain is convinced the other raft joined theirs.

### Quest 21: The Least Rope (Minimum Spanning Tree, and the end of the Isles)

- **Scene:** every island must be joined to the rest for good, and there is one roll of rope.
- **Lakes 1 and 2:** take the ropes from the shortest to the longest. Tie one if its two ends
  are on different rafts, and leave it if not. This is Quest 20's question, used as a tool.
- **Lakes 3 and 4:** in fog. The rafts can't be seen, so the captains must be asked.
- **Why luck fails:** the roll is exactly long enough. Tying or leaving by the toss of a coin
  won 0.07% of 20,000 lakes with seven islands.
- **Trial:** `leastRope(n, ropes)`: the total length, or -1. One test has 400,000 ropes.
- **Joke:** the longest rope is very beautiful, and the Hero may not use it. "Not even to LOOK at?"
- **Ending:** the last letter leaves, and the floor of the office can be seen. The road up to
  the Salt Roads opens.

### The Salt Roads

Dry hills above the lake, with four old towns and a toll gate on every road.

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

- **Map:** a new scene, `SaltRoadsScene`, 84 × 56 tiles, on the desert and rock sheets, which
  the Plains hardly use.
- **What opens the way:** a toll gate before each town. It lifts when the quest before it is
  solved.
- **What fills up:** the Grandmaster's reply. It arrives with a date. Each quest adds a few
  words, and usually loses some.
- **A new voice:** the Tollkeeper, who charges for everything. "That will be one coin." "For
  WHAT?" "For asking. That is two."

### Quest 22: The Toll Gates (Dijkstra)

- **Scene:** each road has a price. The way with the fewest gates is rarely the cheapest, and
  the cheapest next gate is a worse guide still.
- **Roads 1 and 2:** keep a list of towns with the best price known for each. Always settle the
  cheapest one, then see whether it makes its neighbours cheaper.
- **Roads 3 and 4:** in a sandstorm. Only this town, its roads and the top of the list can be
  seen. The list is the tree from the Last Letters.
- **Why luck fails:** settling a town too early ends the attempt. Only maps on which both
  shortcuts fail are used: about a fifth of random maps defeat "fewest gates", and three
  quarters defeat "cheapest next gate".
- **Trial:** `cheapestWay(n, roads, start, goal)`: a price, or -1. One test has 100,000 towns,
  where looking through every town for the cheapest is too slow.
- **Joke:** the Hero asks whether there is a discount for saving the kingdom. There is a fee.

### Quest 23: The Generous Road (Bellman-Ford)

- **Scene:** some roads pay the traveller. A settled town can now become cheaper later, so
  yesterday's method gives a wrong price.
- **Roads 1 and 2:** go through all the roads, one after another, and ask of each: does it make
  the next town cheaper? Then go through all of them again, until a whole round changes
  nothing.
- **Roads 3 and 4:** in a sandstorm, with only one road in view. With seven towns, six rounds
  are always enough. If a seventh still finds something cheaper, there is a circle that pays
  forever, and the Hero must say so.
- **Why luck fails:** each road in each round is a decision. Only maps on which Quest 22's
  method gives a wrong price are used, about one random map in five.
- **Trial:** `pricesWithGifts(n, roads)`: the cheapest price of every town from town 0, or an
  empty list if a circle pays forever. 1,500 towns are enough here: the method itself is slow.
- **Joke:** the Hero finds the circle that pays, and is not seen again until dinner.

### Quest 24: The Table of Towns (Floyd-Warshall)

- **Scene:** a wall in a counting house, with the price from every town to every other. Half
  of it is empty.
- **Tables 1 and 2:** open one town at a time as a stop on the way. For every pair, ask: is it
  cheaper through here? Point at every price that improves, then open the next.
- **Tables 3 and 4:** by candle. Only the row and the column of the open town can be seen, and
  the one price in question. That is all it needs.
- **Why luck fails:** one price missed, or one too many, ends the attempt. Tables are chosen
  so that at least eight improve.
- **Trial:** `everyPrice(n, roads)`: the whole table, row by row. Some roads pay, so Dijkstra
  from every town gives a wrong answer. Opening the towns in the innermost loop, the usual
  mistake, gives a wrong table in about a third of random cases, and the tests include those.
- **Joke:** the price from a town to itself is zero. The Tollkeeper is still appealing this.

### Quest 25: The Last Round (Every Road Once, Hierholzer)

- **Scene:** the Hero must walk every road once, and none twice, with the post for every
  door. The Grandmaster has already set off, and is stuck.
- **Rounds 1 and 2:** count the roads at each town. With no odd towns, the walk ends where it
  began. With two, it must start at one and it can only end at the other. With more, it can't
  be done.
- **The walk:** always take the road to the smallest number. When there is none left, write
  this town down, step back, and look again. The list, read backwards, is the round.
- **Rounds 3 and 4:** in a sandstorm. Only this town's roads and the end of the way back can be seen.
  One of the rounds can't be walked, and the Hero must say so first.
- **Why luck fails:** the walk itself is not the test. From the right start, stumbling along
  finishes most maps. So every step is judged: a road must be taken while there is one, and a town
  written down only when there is none.
- **Trial:** `everyRoadOnce(n, roads)`: the round with the smallest numbers first, or an empty
  list. That has one right answer, so a big test can be checked. One has 200,000 roads.
- **Joke:** a town with seven bridges, whose people have argued about this for years. The Hero
  counts for ten seconds. Nobody thanks them.
- **Why it is last:** two odd towns decide where a round ends. It can only end at one door.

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
- This leaves Quests 26 to 30 something to finish.

### Order of work

1. **Groundwork, with Quest 17 (done):** the scene and map of the Isles, the road out of the Arbor,
   a helper that draws islands and bridges, and one harness for all nine trials. Each gets a
   number of places and a list of roads, `[a, b]` or `[a, b, price]`, and some more numbers.
2. **Quests 18 to 21**, one at a time, each played through before the next.
3. **Quest 22, with the scene and map of the Salt Roads.**
4. **Quests 23 to 25**, one at a time.

In the code these are `quest16` to `quest24`.

### Checked before building

- **Time:** a plain Python solution of every trial, at the sizes above, takes about one second
  or less on the computer this was planned on. The limit is five seconds on Judge0, which may be slower.
- **One answer:** the server sees only a summary of a large answer, so each large test must
  have exactly one. That holds for all nine. For Quest 25, the smallest-first walk was
  compared with trying everything on 4,000 small maps, and always agreed.
- **Fairness:** each puzzle's generator must throw away maps on which a shortcut happens to
  work, and a test must prove it.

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

To do:

- Choose where to host the game, and a code runner for C++, Java and Python. JavaScript
  already works in the browser without one.
- Watch five people who don't know these algorithms play it, and fix where they stall.
- Decide whether phones are supported. The game needs a keyboard today.

## Open decision

Quest 2's Code Trial accepts a slow solution that tries every pair, because its
inputs are small. The speed test from Phase 2 could be added there too, so
the trial checks the technique and not just the answer. Recommended: yes.
