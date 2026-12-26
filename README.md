<div align="center">

# ⚔️ AlgoVerse

### Learn Data Structures & Algorithms by living through them.

**A pixel-art adventure in which every puzzle is an algorithm.**<br>
**You solve it with your hands first, and then in code.**

[![Checks](https://github.com/Spade-2006/Algoverse/actions/workflows/checks.yml/badge.svg)](https://github.com/Spade-2006/Algoverse/actions/workflows/checks.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Quests](https://img.shields.io/badge/quests-30-orange.svg)

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Phaser](https://img.shields.io/badge/Phaser-1E1E1E?style=for-the-badge&logo=phaser&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

![The Goose Stair: which way up wakes fewer geese?](docs/screenshots/goose-stair.jpg)

</div>

---

## 🎮 What is AlgoVerse?

The Hero only wanted to leave the Dungeon. The Grandmaster only wanted to explain something first.
Thirty quests later they are up a mountain with a mule, looking for somebody who went to fetch water.

In every quest you meet a problem before you hear its name:

1. **Play it.** Load a catapult, sort out a queue, tie islands together, climb past sleeping geese.
2. **Notice the trick.** Guessing works at first, and then it stops working.
3. **Hear the rule.** The Grandmaster says it in a few lines. The Hero complains, and is usually right.
4. **Write it.** A Code Trial asks for the same idea in C++, Java, Python or JavaScript.
5. **Keep it.** The Ancient Codex gets a new page, with your own solution in it.

> **What if learning an algorithm felt like discovering a power instead of memorizing a solution?**

You don't have to know how to program. The Grandmaster will gladly write the code for you, and the story
goes on. Every trial can still be taken later from the Codex.

## 📸 Screenshots

<div align="center">

<img src="docs/screenshots/two-diaries.jpg" width="49%" alt="The Two Diaries: red threads tie the same days together">
<img src="docs/screenshots/toll-gates.jpg" width="49%" alt="The Toll Gates: towns, roads and what each road costs">
<img src="docs/screenshots/least-rope.jpg" width="49%" alt="The Least Rope: islands to be tied together">
<img src="docs/screenshots/lantern-tree.jpg" width="49%" alt="The Lantern Tree: a tree of lanterns, lit level by level">

</div>

## 🕹️ How to play

- Walk with **WASD**, the arrow keys, or by holding the mouse button where the Hero should go.
- Every key is written on the screen, as in `[E] Talk`. Pressing the key and clicking the words do the same.
- Stuck? **H** opens the Old Book. It has three hints for every quest under three seals: a nudge, the idea, and the very next step.
- One mistake ends the round, and the next one is a new puzzle: only the way to solve it helps, not the old answer.
  Rounds that are done stay done.
- Once in every quest you decide what the Hero says. The Grandmaster remembers some of it.
- Every region and every quest has music of its own. The three volumes are in the settings.
- On a phone or a tablet, turn it sideways. The keys appear as buttons.
- The game saves by itself, in your browser. There are no accounts.

## 🌎 The world and its 30 quests

### 🏰 The Dungeon and 🌿 the Plains of Origins

*Arrays*

| | Quest | What you do | What it teaches |
|---|---|---|---|
| 1 | **The Fifteen Stones** | Find one stone out of fifteen in four tries | Binary Search |
| 2 | **The Soul-Bind Pillars** | Find two runes that together make the right sound | Two Pointers |
| 3 | **The Crimson Mist Corridor** | Cross a corridor while seeing only a few tiles of it | Sliding Window |
| 4 | **The Artillery Strike Zones** | Add up a whole field before the next shell lands | Prefix Sum |
| 5 | **The Titan-Breaker Siege** | Find the weakest catapult that still breaks the wall | Binary Search on Answer |
| 6 | **The Fallen Army** | Decide when to carry on and when to start again | Kadane's Algorithm |

### 🏛️ The Temple of Echoes

*Linked lists, stacks and queues*

| | Quest | What you do | What it teaches |
|---|---|---|---|
| 7 | **The Hall of Whispers** | Turn a line of statues around without losing one | Linked List |
| 8 | **The Circling Hall** | Find out where a corridor bites its own tail | Fast and Slow Pointers |
| 9 | **The Hall of Last Words** | Settle an argument in which everybody interrupts | Stack |
| 10 | **The Waiting Hall** | Run a waiting room. It is as bad as it sounds | Queue |
| 11 | **The Well** | Tell every echo which louder one comes next | Monotonic Stack |

### 🌳 Verdant Arbor

*Trees*

| | Quest | What you do | What it teaches |
|---|---|---|---|
| 12 | **The Root Maze** | Walk through every root, and come back up | Tree Traversal |
| 13 | **The Lantern Tree** | Light a tree one level at a time | Level Order |
| 14 | **The Nesting Tree** | Find every bird its place | Binary Search Tree |
| 15 | **The Two Paths** | Find where two ways home become one | Lowest Common Ancestor |
| 16 | **The Last Letters** | Always deliver the most urgent letter first | Heap |

### 🏝️ The Paper Isles

*Graphs*

| | Quest | What you do | What it teaches |
|---|---|---|---|
| 17 | **The First Round** | Bring the post to every island in the fewest crossings | Breadth First Search |
| 18 | **The Two Postmasters** | Share out the islands so that neighbours never agree | Two Colours (Depth First Search) |
| 19 | **The After-Yous** | Get people through a door who all insist on going second | Topological Sort |
| 20 | **The Loose Isles** | Keep track of which rafts are tied together | Union-Find |
| 21 | **The Least Rope** | Tie all the islands together, with one roll of rope | Minimum Spanning Tree |

### 🧂 The Salt Roads

*Roads with prices*

| | Quest | What you do | What it teaches |
|---|---|---|---|
| 22 | **The Toll Gates** | Find the cheapest way across the salt, with a goat | Dijkstra |
| 23 | **The Generous Road** | Some roads pay you. One circle pays for ever | Bellman-Ford |
| 24 | **The Table of Towns** | Work out every price between every two towns | Floyd-Warshall |
| 25 | **The Last Round** | Go down every road once, and down none of them twice | Euler Path (Hierholzer) |

### 🏔️ The Long Water

*Dynamic programming*

| | Quest | What you do | What it teaches |
|---|---|---|---|
| 26 | **The Goose Stair** | Climb a mountain and wake as few geese as possible | Climbing at the lowest cost |
| 27 | **The Exact Jar** | Fill a jar to the brim with the fewest buckets | Fewest Coins |
| 28 | **The Rucksack** | Tea or socks? The mule carries only so much | 0/1 Knapsack |
| 29 | **The Two Diaries** | Tie together the days on which two diaries agree | Longest Common Subsequence |
| 30 | **One Word** | Turn one word into another, a letter at a time | Edit Distance |

And then somebody knocks. **The next chapter is coming soon.**

## 📜 The Ancient Codex

Every algorithm you discover gets a page: the idea, the steps, how fast it is, an example worked out step by step,
common mistakes, a solution in four languages, and the solution you wrote yourself.

---

## 🚀 Run it yourself

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/Spade-2006/Algoverse.git
cd Algoverse
npm run build
npm start
```

Then open <http://localhost:3001>.

JavaScript solutions run in your browser, so this is all you need to play. To run C++, Java and Python too, copy
`.env.example` to `.env` and point `CODE_EXECUTION_URL` at a [Judge0](https://github.com/judge0/judge0) or
[Piston](https://github.com/engineer-man/piston) server.

### Work on it

```bash
npm --prefix frontend install
npm run backend     # the server
npm run frontend    # the game, in a second terminal
npm test            # every puzzle, every trial, the saves and the server
```

C++, Java and Python solutions are tested too if `g++`, `javac` and `python` are installed. GitHub tests all of
them on every push.

### Publish it

The [Publish workflow](.github/workflows/publish.yml) puts the game on GitHub Pages. This and other ways are explained
under [Hosting](docs/game-design/GAME_ARCHITECTURE.md#hosting).

## 🏗️ How it is built

| Part | Made with | Job |
|---|---|---|
| `frontend/src/pages` | React | Menus, the Codex, the Code Trials |
| `frontend/src/game` | Phaser | Maps, the Hero, puzzles and dialogue |
| `frontend/src/challenges` | JavaScript | Tasks, starter code, visible tests and solutions |
| `backend` | Plain Node.js, no packages | Serves the game and checks solutions against hidden tests |
| `assets/maps` | [Tiled](https://www.mapeditor.org) | The maps |

The rules of the puzzles from Quest 3 on are plain functions without any graphics, so the tests can play them. They also
prove that the right method always wins and that lucky guessing does not.

- [Game architecture](docs/game-design/GAME_ARCHITECTURE.md): how it fits together, and how to add a quest
- [Roadmap](docs/ROADMAP.md): how every quest was planned, and what comes next

---

## 👨‍💻 Developer

**Satyansh Acharya**

B.Tech Computer Science & Engineering

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Spade-2006)

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

### ⚔️ Explore. Learn. Solve. Conquer.

**AlgoVerse — Where Algorithms Become Adventures.**

</div>
