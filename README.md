<div align="center">

# ⚔️ AlgoVerse

### Learn Data Structures & Algorithms by living through them.

**An RPG-based educational game where algorithms become quests, puzzles, and challenges.**

<br>

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Phaser](https://img.shields.io/badge/Phaser-1E1E1E?style=for-the-badge&logo=phaser&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

<br>

🚧 **Currently in active development**

</div>

---

## 🎮 What is AlgoVerse?

AlgoVerse is an **RPG-based educational game** that transforms Data Structures & Algorithms from traditional coding problems into:

- ⚔️ Quests
- 🧩 Interactive puzzles
- 🗺️ Exploration
- 📜 Story-driven challenges
- 💻 Coding trials
- 🏆 Progression systems

Instead of simply reading about an algorithm, the player **experiences the problem first**, discovers the underlying pattern through gameplay, and then implements the algorithm in an integrated coding trial.

### The Traditional Loop

**Learn Algorithm → Solve Problem → Repeat**

### The AlgoVerse Loop

**Explore → Encounter Problem → Discover Pattern → Solve Physically → Code the Algorithm → Unlock Progress**

> **What if learning an algorithm felt like discovering a power instead of memorizing a solution?**

---

## 🌎 The World

### 🎮 How to play

- Walk with **WASD**, the arrow keys, or by holding the mouse button where the Hero should go.
- Every key is written on the screen as `[E] Talk`. Pressing the key and clicking the words do the same.
- A golden arrow points to where the story goes on.
- Three mistakes a round can be taken back. **[H]** repeats the rules.
- Would you rather not write code today? The Grandmaster will write it for you, and the story goes on. Every trial can be taken later from the Codex.
- On a phone or a tablet, turn it sideways. The keys appear as buttons.

### 🏰 The Dungeon

The player's journey begins inside an ancient dungeon under the guidance of the **Grandmaster**.

The Dungeon introduces AlgoVerse's core gameplay systems and the first algorithmic trials.

Players must complete both physical and coding challenges before the Dungeon gate recognizes their progress and allows them to enter the outside world.

---

### 🌿 Plains of Origins

After escaping the Dungeon, the Hero reaches the first major open region:

**The Plains of Origins**

The region contains multiple algorithm-based quest areas connected through exploration and story progression.

The first completed quest introduces the **Two Pointer technique** through the mysterious **Soul-Bind Pillars**.

---

## ⚔️ Quest I — Disarming the Soul-Bind Pillars

A magical resonance field prevents the Hero from progressing deeper into the Plains.

Two ancient pillars maintain the barrier using rune stones containing sorted harmonic frequencies.

The Hero must find two frequencies whose combined resonance matches the target frequency.

### 🧩 Physical Trial

The player interacts with the rune system using two pointers:

- One begins at the lowest frequency.
- One begins at the highest frequency.
- The pointers move inward based on the current sum.
- The correct pair breaks a pillar. The first pillar shows the current sum; the second leaves it to the player.

This allows the player to understand the **Two Pointer technique visually** before writing any code.

### 💻 Code Trial

After solving the physical puzzle, the Grandmaster asks the Hero to encode what they learned.

The player implements:

```javascript
findResonancePair(frequencies, target)
```

The solution is executed against multiple test cases using AlgoVerse's integrated code execution system.

Only after successfully passing the coding trial is the algorithm considered mastered.

---

## 🌫️ Quest II — The Crimson Mist Corridor

Beyond the bridge, a wall of mist nine slabs wide takes whatever is not being held in mind.

A ward covers three neighbouring slabs. The Hero slides it across the corridor and crosses where the mist is weakest. The ward can add, but it cannot remember, so the Hero has to tell it which number just left.

- When the ward moves, one slab leaves and one arrives. Only those two matter.
- A single lantern marks the calmest stretch so far.
- The second pass no longer shows the slab that leaves.

The Code Trial asks for `findCalmestStretch(mist, k)`. One of its tests is a corridor a million slabs long, so adding up every stretch from scratch runs out of time.

---

## 💥 Quest III — The Artillery Strike Zones

Across the eastern river, engines behind the hills still fire at anything that moves.

The Hero walks past eight craters once and chooses what to carve on each stump: this crater, everything so far, or a duck. Then smoke hides the craters. Each strike names a range, and the Hero raises a shield between two stumps, as strong as the difference between them.

- Carving what each crater cost is not enough. Carving the running total is.
- On the second pass some of the ground heals, so totals can go down.

The Code Trial asks for `strikeDamage(field, strikes)`. One of its tests is a field of a million craters with 400,000 strikes.

---

## 🏰 Quest IV — The Titan-Breaker Siege

Behind the engines stands the wall they were guarding, and a catapult that has never met a titan.

The Hero must find the weakest strength that clears a row of stones in the shots allowed. Too weak and the wall stands. Too strong and it lands on whatever is behind it.

- The first wall shows its weights. The Hero loads the catapult stone by stone, and throws when the next one does not fit.
- The second wall hides them: 64 strengths, 6 tests, and only "enough" or "too weak" for an answer.

The Code Trial asks for `weakestStrength(stones, shots)`. One of its tests is a wall of 300,000 stones.

---

## ⚔️ Quest V — The Fallen Army

North of the wall, an army is still holding back the mist. It was told to stand until relieved, and nobody came.

The Hero walks past each rank once and must plant the only banner on its strongest unbroken line. At each soldier: keep the line, or start a new one?

- The first rank shows every number and adds up the line.
- The second shows one soldier at a time. The Hero must carry two numbers: this line, and the best one so far.
- In the last rank everyone is tired, and someone must still be chosen.

The Code Trial asks for `strongestLine(strengths)`. One of its tests is a rank of 300,000 soldiers. Relieving the army ends the Plains of Origins, and the road north opens.

---

## 🏛️ Quest VI — The Hall of Whispers

The road leads to the **Temple of Echoes**, where the echo answers back. Its first hall holds a row of statues that pass a whisper down a thread, and they were strung in the wrong direction.

The Hero must turn every thread around while holding on to only three statues: one in each hand, and the one they stand at.

- A thread cut while no one holds the other end loses every statue after it.
- The second row is in the dark. Only the statues being held can be seen, and the candle lasts exactly four steps for each one.

The Code Trial asks for `reverseChain(head)`. One of its tests is a chain of 300,000 statues.

---

## 🌀 Quest VII — The Circling Hall

Every room looks the same, and marks on the floor are wiped. The echo offers to come along, and it walks twice as fast.

The Hero must find out whether each path ends or circles, and then where the circle begins. The only thing to see is whether the echo is in the same room.

- An answer counts only when the walk has proved it. A lucky guess is still a guess.
- The last path is in the dark, with just enough oil for the method.

The Code Trial asks for `circleStart(head)`. One of its tests is a path of 300,000 rooms.

---

## 🎭 Quest VIII — The Hall of Last Words

Masks have argued for four hundred years about whose turn it is to fetch the water, and nobody remembers who asked what.

The Hero hears each word once. A question goes on top of a pile, and an answer must fit the one on top. If it does not, the argument went wrong at that word.

- The wrong answer always fits someone, just not the last one who asked.
- In the dark, only the top of the pile can be seen. That turns out to be enough.

The Code Trial asks for `isAnswered(words)`. One of its tests is an argument 300,000 questions deep.

---

## 🎟️ Quest IX — The Waiting Hall

Four million spirits are waiting in line for water. The Hero takes a number, and then takes over the desk.

Whoever came first must be served first, but their tablets can only be kept in two piles, and a pile gives back the newest first. Pouring one pile onto the other turns it around.

- New spirits keep arriving. Pour at the wrong moment, and someone is served out of turn.
- There is only strength to lift each tablet twice.

The Code Trial asks for `serveInOrder(calls)`. One of its tests is a line of 400,000.

---

## 🕳️ Quest X — The Well

When the fourth cup is full, the altar moves aside. Under it, a stair goes down to a well that was always dry.

A voice rises from each statue in a row and travels until a taller statue stops it. The Hero walks the row once, and must find who stops each voice.

- A tall statue may stop many voices at once. One of the same height stops none.
- In the dark, only the statue in front and the voice on top of the pile can be seen.

The Code Trial asks for `whoAnswers(heights)`. One of its tests is a row of 600,000 statues. After it comes the end of the Temple.

---

## 🌳 Quest XI — The Root Maze

The door in the Well opens into **Verdant Arbor**, a forest where the leaves pass everything on and get it slightly wrong. In the middle stands the Great Tree, bare and asleep.

Its roots fork downwards in the dark. The Hero must leave a light at every knot, from left to right, with a lamp that lasts for one way in and one way out of each root.

- Turn back before a side is finished, and it can't be finished at all.
- In the dark, only the knot the Hero stands at can be seen. Knowing which side they came back from is enough.

The Code Trial asks for `rootsInOrder(root)`, with a `TreeNode` in all four languages.

---

## 🏮 Quest XII — The Lantern Tree

The brambles pull back from a tree of lanterns, one for every year somebody waited. They used to hang in the Waiting Hall, and they would like you to take a number.

They must be lit row by row from the top. Only a lantern that is lit lets down the ones below it, so the Hero keeps the rest in a line.

- Each new lantern goes to the front of the line or to the back. The wrong end shows only when its turn comes.
- In the dark, only the lantern lit last can be seen. The line is enough.

The Code Trial asks for `brightestOfEachRow(root)`. One of its tests is a tree 150,000 rows deep.

---

## 🪺 Quest XIII — The Nesting Tree

A weeping tree where birds nest by number: smaller ones to the left, larger ones to the right, all the way down.

- First the Hero leads lost birds home. One look at one nest must decide the way, because the birds won't fly back up.
- Then one nest holds something that is not a bird. It agrees with the nest right above it, and is wrong because of one much higher up.
- In the dark, only one nest can be seen, so the Hero carries two numbers: nothing below this, nothing above that.

The Code Trial asks for `isInOrder(root)`. Checking each nest only against the one above it fails.

---

## 👣 Quest XIV — The Two Paths

Two travellers walked the same trail, one with a bucket and one with a lantern. The Leaves insist that there were nine, and a horse.

- Every signpost tells the fork above it who can be found below: the bucket, the lantern, both or nobody. The Hero writes the answers from the bottom up.
- One wrong answer is repeated by every post above it, and shows only at the top.
- Then the Hero walks down again, and points once at the place where the two ways part.

The Code Trial asks for `whereTheyMeet(root, a, b)`. In some tests one of the two is the answer.

---

## ✉️ Quest XV — The Last Letters

A hollow tree is full of letters that were never sent. Each has a number for how much it matters, and the most urgent always hangs on top.

- When the top letter leaves, the last one takes its place. The Hero lets it sink, always changing places with the more urgent of the two below.
- New letters land at the bottom, and rise past every less urgent one.
- The last two trees are dark: only one letter and its neighbours can be seen.

The Code Trial asks for `sendMostUrgent(calls)`. Looking through every letter, or sorting them again each time, is too slow.

Solving it brings the last branch of the Great Tree into leaf, and ends the story of the Arbor.

---

## 💌 Quest XVI — The First Round

The 3,911 letters came down in the **Paper Isles**, a lake where the old kingdom sorted its post. One letter has to go to an island nobody knows the way to, and each Signpost knows only the islands next to its own.

- The Hero stamps each neighbour with its number of bridges from the office, and sends it to the back of the line. Then the first in line is asked.
- The bridges run in circles, so an island that has a stamp must be left alone.
- When the address has a stamp, the stamps lead back to the office by the shortest way.
- The last two rounds are in fog, and one address can't be reached at all.

The Code Trial asks for `fewestBridges(n, bridges, start, goal)`. One test has 200,000 islands, and looking through every bridge for each of them is too slow.

Each solved quest in the Isles delivers one of the five heaps of letters in the sorting office.

---

## 🚩 Quest XVII — The Two Postmasters

Red post and blue post have not spoken for years. Each of them wants one end of every bridge, so two islands joined by a bridge can't fly the same flag.

- The Hero gives the first island any flag, and every neighbour the other one, always going on as deep as the bridges lead. A string leads back.
- Only the first flag is a choice. If a bridge has two ends of one colour, nobody could have done better, and that bridge is the proof.
- The last two lakes are in fog. One is in two pieces, and the second needs a first flag of its own.

The Code Trial asks for `canBeShared(n, bridges)`. Two tests have a ring of about 200,000 islands, which is too deep for a function that calls itself.

---

## 🎩 Quest XVIII — The After-Yous

Twelve clerks are so polite that nobody has gone in first since the autumn before last. A ribbon runs from each clerk to whoever is waiting for them.

- The Hero writes down how many each clerk is waiting for, and calls in one with a zero.
- Everybody who was waiting for that clerk is told once, and their number goes down by one. That is where the next zero comes from.
- If no zero is left and somebody is still outside, the rest wait in a circle, and the Hero must say so.
- The last two shifts are in fog. The numbers are in the attendance book, but the ribbons can only be seen from close by.

The Code Trial asks for `startingOrder(n, ribbons)`, and any order that works is right. One test has 200,000 clerks and only one such order.

---

## 🪢 Quest XIX — The Loose Isles

The islands were never tied to the ground, and some have drifted off. Every rope makes one raft out of two, and every raft has exactly one captain.

- To compare two islands, the Hero asks up from both until a captain answers. The same captain means the same raft.
- To join two rafts, one captain goes under the other: the smaller raft under the larger, so that no way up gets long.
- The last two lakes are in fog, and letters come between the ropes: are these two on one raft or on two?
- In the last lake, everybody who was asked on the way up gets tied straight to the captain.

The Code Trial asks for `sameRaft(n, calls)`. One test has 200,000 islands and almost 400,000 calls, which careless ropes can't answer in time.

---

## 🧵 Quest XX — The Least Rope

One notice is left, and it has to go round from island to island. So everybody must be joined to everybody else, and there is a single roll of rope. Its label says "Enough".

- The Hero takes the shortest rope that is left. If its two ends are on different rafts, it gets tied. If they are on one raft already, it is left, however cheap it is.
- The roll is exactly long enough for the least that will do, and not for one knot more.
- The last two lakes are in fog. Only one rope can be seen at a time, so the captains must be asked.
- The golden rope is the longest of all, and useless three times. In the last lake, nothing else reaches the island with the cup.

The Code Trial asks for `leastRope(n, ropes)`, the smallest total length, or -1 if somebody can't be joined. One test has 200,000 islands and almost 400,000 ropes.

This delivers the last heap. Under it is the floor of the sorting office, with something painted on it, and then there is a road up into the hills.

---

## 🪙 Quest XXI — The Toll Gates

Above the lake are the Salt Roads, where the sea used to be. Every road has a gate, every gate has a price, and the Tollkeeper charges for everything, questions included. The Hero can't pay, so there are four parcels to deliver, as cheaply as possible.

- A goat called Receipt carries a list with the lowest price known for each town. From the town it stands in, the Hero writes down everything that got cheaper.
- Then the goat goes to the cheapest town on the list, because that price can't fall any more. It is never the town the Hero wants to go to.
- The way with the fewest gates is always too dear, and so is always taking the cheapest gate.
- The last two maps are in a sandstorm. Only the town with the goat and the roads that leave it can be seen. In the last one, one road costs nothing, and that is being looked into.

The Code Trial asks for `cheapestWay(n, roads, start, goal)`, the lowest price, or -1 if there is no way. One test has 100,000 towns and almost 250,000 roads.

This opens the toll book, and it lights the first lamp in front of the Resting House.

---

## 🎁 Quest XXII — The Generous Road

Behind the next gate, some roads pay the traveller. The Host gives everything away, above all chairs, and needs a new board with the price to every town. The old one was worked out with a goat's list, and nearly every price on it was too high.

- A town that was settled can still get cheaper, so the method from the Toll Gates is wrong here. The Hero has only just learned it.
- There is a ticket for each road, and each road goes one way. The Hero asks them in order: is the town at its end cheaper this way?
- If anything fell in a round, the Hero goes round again. When a whole round goes by and nothing falls, the board is finished.
- The last two boards are in a sandstorm, with one road in view. In the last one there is a circle that pays for ever, and the Hero must be able to prove it.

The Code Trial asks for `pricesWithGifts(n, roads)`, the lowest price of every town, or an empty list if a circle pays for ever.

The Hero finds the circle, and is not seen again until dinner. This lights the second lamp.

---

## 🧮 Quest XXIII — The Table of Towns

Only one wall is left of the counting house. The Accountant is adding up everything the Generous Road will ever pay, and loses count whenever somebody says a number. On the wall is a table with the price from every town to every other, and half of it is empty.

- The towns are opened in turn. While a town is open, the Hero looks for every pair that is cheaper through it: the price to the open town plus the price from there.
- When nothing gets cheaper any more, the next town is opened. No town is ever opened twice, so nothing may be left behind.
- The last two walls are filled in by candle. Only the row and the column of the open town can be seen, and the one price in question.
- On the last wall, one town has no name. Somebody has already worked out the way to it, from every town there is.

The Code Trial asks for `everyPrice(n, roads)`, the whole table.

The Accountant learns something about the way home. This lights the third lamp.

---

## 📜 Ancient Codex

Algorithms discovered during the journey are permanently recorded inside the **Ancient Codex**.

The Codex acts as the player's growing DSA reference book.

Unlocked concepts can contain:

- 📖 Concept explanation
- 💡 Core intuition
- 🧭 Algorithm steps
- ⏱️ Complexity analysis
- 🔍 Worked example, step by step
- ⚠️ When to use it, and common mistakes
- 💻 Reference implementation in C++, Java, Python and JavaScript
- ✍️ The player's own solution that passed the trial

The Codex grows alongside the player's progression through AlgoVerse.

---

## 💻 Integrated Coding Trials

AlgoVerse contains an in-game coding environment where players implement the algorithms encountered during quests.

The system connects:

**Gameplay → Understanding → Implementation**

### Current Coding-Trial Architecture

- Starter code templates
- Language selection
- Code execution
- Visible test cases
- Hidden test cases
- Runtime feedback
- Success / failure states
- Quest progression integration

```text
                 QUEST
                   │
                   ▼
           Physical Puzzle
                   │
                   ▼
            Learn Pattern
                   │
                   ▼
            Coding Terminal
                   │
                   ▼
            Submit Solution
                   │
          ┌────────┴────────┐
          ▼                 ▼
       Passed             Failed
          │                 │
          ▼                 ▼
     Unlock Quest        Try Again
```

---

## 💾 Save & Continue

AlgoVerse includes persistent progression so players can continue their journey without restarting completed content.

Progression can include:

- Story progress
- Completed trials
- Quest progression
- Unlocked Codex entries
- Region progression

---

## 🗺️ Current Game Progression

```text
🏰 THE DUNGEON
       │
       ▼
🌿 PLAINS OF ORIGINS
       │
       ├── ⚔️ Soul-Bind Pillars
       │       └── Two Pointers
       │
       ├── 🌫️ Crimson Mist Corridor
       │       └── Sliding Window
       │
       ├── 💥 Artillery Strike Zones
       │       └── Prefix Sum
       │
       ├── 🗿 Titan-Breaker Siege
       │       └── Binary Search on Answer
       │
       └── ⚔️ Fallen Army
               └── Kadane's Algorithm
       │
       ▼
🏛️ TEMPLE OF ECHOES
       │
       ├── 🗿 Hall of Whispers
       │       └── Linked List
       │
       ├── 🌀 Circling Hall
       │       └── Fast & Slow Pointers
       │
       ├── 🎭 Hall of Last Words
       │       └── Stack
       │
       ├── 🎟️ Waiting Hall
       │       └── Queue
       │
       └── 🕳️ The Well
               └── Monotonic Stack

          │
          ▼

🌳 VERDANT ARBOR
       │
       ├── 🌱 Root Maze
       │       └── Tree Traversal
       │
       ├── 🏮 Lantern Tree
       │       └── Level Order
       │
       ├── 🪺 Nesting Tree
       │       └── Search Tree
       │
       ├── 👣 Two Paths
       │       └── Common Ancestor
       │
       └── ✉️ Last Letters
               └── Heap

          │
          ▼

🏝️ THE PAPER ISLES
       │
       ├── 💌 First Round
       │       └── Breadth First Search
       │
       ├── 🚩 Two Postmasters
       │       └── Two Colours (Depth First Search)
       │
       ├── 🎩 After-Yous
       │       └── Topological Sort
       │
       ├── 🪢 Loose Isles
       │       └── Union-Find
       │
       └── 🧵 Least Rope
               └── Minimum Spanning Tree

          │
          ▼

🧂 THE SALT ROADS
       │
       ├── 🪙 Toll Gates
       │       └── Dijkstra's Algorithm
       │
       ├── 🎁 Generous Road
       │       └── Bellman-Ford Algorithm
       │
       └── 🧮 Table of Towns
               └── Floyd-Warshall Algorithm
```

---

## 🧠 Planned DSA Challenges

| Quest | Concept |
|---|---|
| ⚔️ Soul-Bind Pillars | Two Pointers |
| 🌫️ Crimson Mist Corridor | Sliding Window |
| 💥 Artillery Strike Zones | Prefix Sum |
| 🗿 Titan-Breaker Siege | Binary Search on Answer |
| ⚔️ Fallen Army | Kadane's Algorithm |
| 🗿 Hall of Whispers | Linked List |
| 🌀 Circling Hall | Fast & Slow Pointers |
| 🎭 Hall of Last Words | Stack |
| 🎟️ Waiting Hall | Queue |
| 🕳️ The Well | Monotonic Stack |
| 🌱 Root Maze | Tree Traversal (Depth First) |
| 🏮 Lantern Tree | Level Order (Breadth First) |
| 🪺 Nesting Tree | Binary Search Tree |
| 👣 Two Paths | Lowest Common Ancestor |
| ✉️ Last Letters | Heap |
| 💌 First Round | Breadth First Search on a graph |
| 🚩 Two Postmasters | Two Colours (Depth First Search on a graph) |
| 🎩 After-Yous | Topological Sort |
| 🪢 Loose Isles | Union-Find |
| 🧵 Least Rope | Minimum Spanning Tree |
| 🪙 Toll Gates | Dijkstra's Algorithm |
| 🎁 Generous Road | Bellman-Ford Algorithm |
| 🧮 Table of Towns | Floyd-Warshall Algorithm |

Each concept is designed to be introduced through **gameplay first**, followed by its coding challenge.

---

## 🛠️ Tech Stack

### 🎨 Frontend

- React
- JavaScript
- Phaser
- Vite
- HTML / CSS

### ⚙️ Backend

- Node.js (built-in HTTP server, no framework)

### 🎮 Game Development

- Phaser Tilemap System
- Tiled Map Editor
- TMX / JSON Tilemaps
- Custom Pixel-Art Assets

### 💻 Code Execution

- Multi-language execution pipeline
- Automated test-case evaluation
- Runtime handling
- Timeout handling

### 🔧 Development

- Git
- GitHub
- ESLint

---

## 🏗️ Architecture

```text
                    ALGOVERSE
                        │
        ┌───────────────┴───────────────┐
        │                               │
        ▼                               ▼
   React + Phaser                     Node.js
        │                               │
        │                         Backend Services
        │                               │
        ▼                               ▼
   Game Engine                    Code Execution
        │                               │
        ├── Scenes                      ├── Languages
        ├── Player                      ├── Test Cases
        ├── Quests                      ├── Runtime
        ├── Dialogue                    └── Results
        ├── Codex
        └── Progression
```

---

## 📁 Project Structure

```text
AlgoVerse/
│
├── assets/                 # Shared game assets
├── backend/                # API and code-execution services
│
├── docs/
│   ├── ROADMAP.md
│   └── game-design/        # Game design and architecture
│
├── frontend/               # React + Phaser game client
│   └── src/
│       └── game/
│           └── scenes/
│
├── scripts/                # Checks on the built game
├── .env.example
├── package.json
└── README.md
```

---

## 📸 Screenshots

Screenshots will be added as the game continues to evolve.

---

## 🚧 Development Status

### ✅ Implemented

- [x] RPG game foundation
- [x] Main menu and game flow
- [x] Dungeon environment
- [x] Story / dialogue system
- [x] Player movement and collision
- [x] Code Terminal
- [x] Algorithm coding trials
- [x] Save & Continue system
- [x] Ancient Codex
- [x] Plains of Origins map
- [x] Barrier and region progression
- [x] Soul-Bind Pillars storyline
- [x] Two Pointer physical puzzle
- [x] Two Pointer coding challenge
- [x] Quest-based Codex unlocking

### 🔨 Currently In Development

Nine quests about graphs, in two new regions: the **Paper Isles** and the **Salt Roads**. Eight of them can be played. All 16 quests in the Dungeon, the Plains, the Temple and the Arbor can be played. The first public release comes after Quest 30.

---

## 🗺️ Roadmap

The detailed plan is in [docs/ROADMAP.md](docs/ROADMAP.md).

- [x] Core RPG foundation
- [x] Dungeon
- [x] Plains of Origins
- [x] First DSA quest
- [x] Two Pointer physical puzzle
- [x] Integrated coding trial
- [x] Ancient Codex
- [x] Save & Continue
- [x] Sliding Window quest
- [x] Prefix Sum quest
- [x] Binary Search quest
- [x] Kadane's Algorithm quest
- [x] Temple of Echoes, and the Linked List quest
- [x] Fast & Slow Pointers quest
- [x] Stack quest
- [x] Queue quest
- [x] Monotonic Stack quest, and the end of the Temple
- [x] Verdant Arbor, and the Tree Traversal quest
- [x] Level Order quest
- [x] Search Tree quest
- [x] Common Ancestor quest
- [x] Heap quest, and the end of the Arbor
- [x] The Paper Isles, and the Breadth First Search quest
- [x] Two Colours quest (Depth First Search on a graph)
- [x] Topological Sort quest
- [x] Union-Find quest
- [x] Minimum Spanning Tree quest, and the end of the Isles
- [x] The Salt Roads, and the Dijkstra quest
- [x] Bellman-Ford quest
- [x] Floyd-Warshall quest
- [ ] One more graph quest on the Salt Roads
- [ ] Quests 26 to 30
- [ ] Public release
- [ ] More programming languages

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Spade-2006/AlgoVerse.git
```

### 2. Enter the project

```bash
cd AlgoVerse
```

### 3. Install dependencies

Requires Node.js 22 or newer.

```bash
npm --prefix frontend install
```

### 4. Configure code execution

Copy `.env.example` to `.env` and point `CODE_EXECUTION_URL` at your code execution service. Self-hosted [Judge0](https://github.com/judge0/judge0) is the default.

Without an execution service, only JavaScript solutions can be run (in the browser).

### 5. Start the backend

```bash
npm run backend
```

### 6. Start the game in a second terminal

```bash
npm run frontend
```

### Run the tests

```bash
npm test
```

C++, Java and Python solutions are tested too if `g++`, `javac` and `python` are installed.

### Host it

```bash
npm run build
npm start
```

This serves the game and its API from one address. The settings for a hosting service are explained in [the architecture document](docs/game-design/GAME_ARCHITECTURE.md#hosting).

---

## 🎯 Vision

AlgoVerse is built around one simple idea:

> **What if learning an algorithm felt like discovering a power instead of memorizing a solution?**

The long-term vision is to create a world where DSA concepts become:

```text
Algorithms
    ↓
Abilities
    ↓
Puzzles
    ↓
Enemies
    ↓
Quests
    ↓
World Mechanics
    ↓
Memories
```

The goal isn't simply to make DSA more entertaining.

It is to make the **intuition behind algorithms something players experience and remember.**

---

## 👨‍💻 Developer

**Satyansh Acharya**

B.Tech Computer Science & Engineering

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Spade-2006)

---

## 📄 License

This project is licensed under the **MIT License**.

---

<div align="center">

### ⚔️ Explore. Learn. Solve. Conquer.

**AlgoVerse — Where Algorithms Become Adventures.**

</div>
