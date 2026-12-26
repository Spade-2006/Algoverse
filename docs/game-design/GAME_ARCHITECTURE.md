# Game architecture

How AlgoVerse is put together, and where to change what.

```text
Browser                                            Server                      Code runner
┌──────────────────────────────────────────┐      ┌─────────────────────┐     ┌──────────────┐
│ React: menus, Codex, Code Trial, saves   │ HTTP │ backend/server.js   │ HTTP│ Judge0 or    │
│   ▲ gameEvents ▼                         │─────▶│ joins the solution  │────▶│ Piston       │
│ Phaser: maps, hero, puzzles, dialogue    │      │ to the tests        │     │ (sandboxed)  │
└──────────────────────────────────────────┘      └─────────────────────┘     └──────────────┘
```

- **React** (`frontend/src/pages`) draws everything made of text and buttons.
- **Phaser** (`frontend/src/game`) draws the world.
- **The server** (`backend`) is plain Node with no dependencies. It serves the built game and
  checks solutions. It never runs a player's code itself.

There are no accounts and there is no database. Saves live in the player's browser.

## From the title to a quest

`App.jsx` shows the title, the intro or the game. `GameScreen.jsx` creates one Phaser game when
it opens and destroys it when it closes. It must never create another when React's state changes.

The two halves talk only through `gameEvents`:

| Event | From | Meaning |
|---|---|---|
| `open-code-trial`, `close-code-trial` | the world | Show or hide the trial window |
| `code-trial-passed` | the trial window | The solution passed, so the story can go on |
| `progression-update` | the world | Something was solved, found or read |
| `autosave` | the world | Write the save now |

## Scenes

| Scene | What it is |
|---|---|
| `DungeonScene` | The start, and Quest 1. Older than the rest, so it does everything itself |
| `PlainsOfOriginsScene` | Quests 2 to 6. Quest 2 is inside the scene |
| `TempleOfEchoesScene` | Quests 7 to 11 |
| `VerdantArborScene` | Quests 12 to 16 |
| `PaperIslesScene` | Quests 17 to 21 |
| `SaltRoadsScene` | Quests 22 to 25, and the end of the chapter after Quest 30 |
| `LongWaterScene` | Quests 26 to 30 |

The last five extend `RegionScene` (`regionScene.js`), which has the hero, the controls, the
dialogue box, the camera, saving and travelling. A new region needs a map, a list of quests and
whatever is special about the place.

Maps are made in Tiled and stored in `assets/maps`, as `.tmx` for Tiled and `.json` for the game.
Change both. Object layers say where quests, blocks and exits are.

## A quest

Each quest from Quest 3 on is made of the same parts:

| Part | Where | Job |
|---|---|---|
| Rules | `game/puzzles/<name>.js` | The puzzle as plain functions, with no Phaser. This is what the tests play |
| World | `game/quests/<name>Quest.js` | Draws the puzzle and reads keys. Extends `RegionQuest` |
| Words | `game/quests/<name>Dialogue.js` | Everything that is said |
| Trial | `challenges/<id>/` | Task, starter code, visible tests and reference solutions |
| Hidden tests | `backend/challenges/<id>.hidden.json` | Read only by the server |
| Codex | `codex/codexEntries.js` | The page that is unlocked |

`RegionQuest.openPuzzle(x, y, width)` moves the camera so that the puzzle fits on low screens too.

**Keys, clicks and touch.** A puzzle only reads keys. It writes them in the help line of
`describePanel()` as `[D] Load it`, and the rest follows from that text: `controls.js` makes the words
clickable, and `keyReport.js` reports them to `GameControls.jsx`, which shows them as buttons on a touch
screen. `[A] [D] Look` becomes two arrows, `[Arrows]` four, and `[1] - [9]` a number pad. For a click on
the puzzle itself, a quest overrides `handleClick(x, y)`.

**Mistakes.** One mistake ends a round. `RegionQuest.handleLoss()` explains it, and starts the same round
with another puzzle, so that an answer cannot be learned by heart. Every `create(stage)` in `puzzles/`
makes puzzles at random. Where there are only a few, `neverTwice()` in `fresh.js` keeps the same one from
coming twice in a row. `freshPuzzles.test.js` checks this for all 30 quests.

**Hints.** Nothing on the map points the way. `[H]` opens the Old Book (`hints/oldBook.js`), where three
hints lie under three seals: a nudge, the idea, and the next step. The first two are words in
`hints/hints.js`, where the three hints of the Code Trial are too. The third is worked out from the puzzle as
it stands, by `nextStep()`, and is sealed again for every new puzzle. A new quest needs an entry in
`HINTS`, and one in `STEPS` if a search over its keys would take too long. Outside a puzzle the third hint
says in which direction `goal()` of the next quest lies, or `wayOn()` once all are solved.

**What lies over the game.** Everything that is read, and is not part of the world, is HTML: `hud.js` and
`hud.css` draw the aim, the dialogue, the window of the puzzle and the book over the canvas. `atmosphere.js`
adds light, weather, the shadows of clouds and the grass along the paths.

**Sound.** There are no sound files. `audio/tunes.js` has a tune for each region and each quest,
`instruments.js` plays them, and `sounds.js` has every other sound. While a puzzle is open the drums join in.
The development server plays everything on `/sounds.html`.

**Choices.** `quests/choices.js` has what the player can let the Hero say, once at the end of every briefing,
and what is remembered about it in a later quest. No answer changes a puzzle.

**Loading.** The title screen comes first, and the engine and the scenes (`GameScreen`) load behind it.
So nothing that a page outside the game imports may import Phaser. The game loads the `.webp` pictures; the
`.png` files next to them are the originals, which the maps in Tiled use.

Numbers in the code are one behind the story: story Quest 16 is `quest15` in the code, because
the Dungeon's quest came before the counting began.

## Adding a quest

1. Write the rules, and tests which prove that the right method always wins and that guessing
   does not. [ROADMAP.md](../ROADMAP.md) explains why.
2. Add the quest, its words and its place on the map, and list the quest in its scene.
3. Add the trial to `challenges/index.js` and `verify.js`, its harness to `backend/harnesses.js`,
   and its hidden tests to `backend/challenges`.
4. Add its flags to `services/saveManager.js`, with defaults so that old saves still load.
5. Add the Codex entry.
6. Run `npm test` and play it from start to finish.

## Checking a solution

1. The trial window sends the language and the code to `POST /api/code/run`.
2. The server loads the visible and the hidden tests. `harnesses.js` wraps the code in a program
   that runs all of them and prints the results behind a random tag, so that a solution can't
   print a pass of its own.
3. `executionService.js` sends the program to the code runner.
4. `isCorrectAnswer` in `verify.js` judges each result. Of a hidden test, players see only
   whether it passed.

If there is no code runner, `jsFallbackRunner.js` runs JavaScript in a worker in the browser,
against the visible tests and random ones. The other three languages then can't be run.

Large inputs are made inside the program from a length and a formula, because sending them would
be too much. Those tests are what tells a fast method from a slow one.

Solutions have to run on what the code runners have, and Judge0's are old: GCC 9.2 (C++14),
Java 13, Python 3.8 and Node 12. The code around a solution must not use anything newer.

## Saves

`saveManager.js` keeps one save in `localStorage`, under `algoverse_save_v1`, along with drafts,
passed solutions and settings. A save that can't be read is ignored and never crashes the game.

## Hosting

There are two ways.

### Only the files: GitHub Pages

Free, never asleep, and enough to play everything. Only JavaScript solutions can be run, in the
player's browser and without the hidden tests. The editor says so and opens on JavaScript.

1. Once: Settings > Pages > Source: "GitHub Actions".
2. Actions > Publish > Run workflow. Do this again whenever a new version should go online.
3. For a domain of your own: enter it under Settings > Pages, set the DNS records that GitHub
   shows, tick "Enforce HTTPS", and run Publish again, because the address of the files changes.

Saves belong to an address. Players who move from `github.io` to a new domain start again, so choose
the domain before telling many people.

Any other host for files works as well: `VITE_CODE_RUNNER=none npm run build`, then upload
`frontend/dist`.

### With a server: all four languages

This needs two things: a host for Node, and a code runner. Don't run Judge0 on the same machine as
anything you care about, since it runs strangers' code.

`npm run build` and then `npm start` serve the game and its API from one address. The settings are in
`.env.example`:

| Setting | On a hosting service |
|---|---|
| `HOST` | `0.0.0.0`, so that others can reach it |
| `PORT` | Usually set by the service |
| `TRUST_PROXY` | `1` if the service puts one proxy in front. Otherwise all players share one limit |
| `CODE_EXECUTION_URL` | The code runner. It should accept requests only from this server |

`GET /api/health` answers when the server is up.

## Checks

`.github/workflows/checks.yml` runs these on every push:

- `npm test`: every puzzle, the saves, the server, and every reference solution in all four
  languages. A language whose compiler is missing is skipped, except on GitHub.
- Lint and the production build.
- `scripts/check-bundle.mjs`: no hidden test has slipped into the files that players download.
