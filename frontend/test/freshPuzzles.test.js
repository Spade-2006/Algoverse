import { test } from "node:test";
import assert from "node:assert/strict";
import { createBinaryTrial } from "../src/game/puzzles/binaryTrial.js";
import { PILLAR_COUNT, createResonancePuzzle } from "../src/game/puzzles/resonancePuzzle.js";
import { CROSSING_COUNT, createCrossing } from "../src/game/puzzles/mistCorridor.js";
import { PASS_COUNT, createField } from "../src/game/puzzles/artilleryField.js";
import { WALL_COUNT, createWall } from "../src/game/puzzles/siegeWall.js";
import { RANK_COUNT, createRank } from "../src/game/puzzles/fallenArmy.js";
import { HALL_COUNT, createChain } from "../src/game/puzzles/whisperChain.js";
import * as circling from "../src/game/puzzles/circlingHall.js";
import * as words from "../src/game/puzzles/lastWords.js";
import * as waiting from "../src/game/puzzles/waitingHall.js";
import * as well from "../src/game/puzzles/theWell.js";
import * as maze from "../src/game/puzzles/rootMaze.js";
import * as lanterns from "../src/game/puzzles/lanternTree.js";
import * as nests from "../src/game/puzzles/nestingTree.js";
import * as paths from "../src/game/puzzles/twoPaths.js";
import * as letters from "../src/game/puzzles/lastLetters.js";
import * as firstRound from "../src/game/puzzles/firstRound.js";
import * as postmasters from "../src/game/puzzles/twoPostmasters.js";
import * as afterYou from "../src/game/puzzles/afterYous.js";
import * as looseIsles from "../src/game/puzzles/looseIsles.js";
import * as leastRope from "../src/game/puzzles/leastRope.js";
import * as tollGates from "../src/game/puzzles/tollGates.js";
import * as generousRoad from "../src/game/puzzles/generousRoad.js";
import * as table from "../src/game/puzzles/tableOfTowns.js";
import * as lastRound from "../src/game/puzzles/lastRound.js";
import * as stair from "../src/game/puzzles/gooseStair.js";
import * as jar from "../src/game/puzzles/exactJar.js";
import * as rucksack from "../src/game/puzzles/rucksack.js";
import * as diaries from "../src/game/puzzles/twoDiaries.js";
import * as oneWord from "../src/game/puzzles/oneWord.js";
import { neverTwice } from "../src/game/puzzles/fresh.js";
import { freshStart } from "../src/game/quests/freshStart.js";

/** Every quest in the order of the story: how a round is made, and how many there are. */
const QUESTS = [
  [createBinaryTrial, 1], [createResonancePuzzle, PILLAR_COUNT], [createCrossing, CROSSING_COUNT], [createField, PASS_COUNT],
  [createWall, WALL_COUNT], [createRank, RANK_COUNT], [createChain, HALL_COUNT], [circling.createPathState, circling.STAGE_COUNT],
  [words.createArgument, words.STAGE_COUNT], [waiting.createLine, waiting.STAGE_COUNT], [well.createRow, well.STAGE_COUNT],
  [maze.createMaze, maze.STAGE_COUNT], [lanterns.createLanterns, lanterns.STAGE_COUNT], [nests.createNests, nests.STAGE_COUNT],
  [paths.createPaths, paths.STAGE_COUNT], [letters.createLetters, letters.STAGE_COUNT], [firstRound.createRound, firstRound.STAGE_COUNT],
  [postmasters.createLake, postmasters.STAGE_COUNT], [afterYou.createShift, afterYou.STAGE_COUNT], [looseIsles.createIsles, looseIsles.STAGE_COUNT],
  [leastRope.createLake, leastRope.STAGE_COUNT], [tollGates.createRoads, tollGates.STAGE_COUNT], [generousRoad.createRoads, generousRoad.STAGE_COUNT],
  [table.createTable, table.STAGE_COUNT], [lastRound.createRounds, lastRound.STAGE_COUNT], [stair.createStair, stair.STAGE_COUNT],
  [jar.createJar, jar.STAGE_COUNT], [rucksack.createPack, rucksack.STAGE_COUNT], [diaries.createDiaries, diaries.STAGE_COUNT],
  [oneWord.createWords, oneWord.STAGE_COUNT],
];
const FEWEST = 5; // different puzzles for every round

test("all 30 quests give another puzzle after a lost round", () => {
  assert.equal(QUESTS.length, 30);
  QUESTS.forEach(([create, count], quest) => {
    for (let stage = 0; stage < count; stage++) {
      const next = oneWord.createWords === create ? oneWord.stageAfterLoss(stage) : stage;
      const seen = new Set();
      let last = JSON.stringify(create(stage));
      for (let run = 0; run < 60; run++) {
        const puzzle = JSON.stringify(create(next));
        // The Trial's stones get their marks while they are read, so two trials may begin alike
        if (quest > 0) assert.notEqual(puzzle, last, `Quest ${quest + 1}, round ${stage + 1}`);
        seen.add(puzzle);
        last = puzzle;
      }
      assert.ok(seen.size >= FEWEST, `Quest ${quest + 1}, round ${stage + 1}: only ${seen.size} puzzles`);
    }
  });
});

test("the last word stays as it is, and a mistake in it leads to a word to practise on", () => {
  const { from, to, stage } = oneWord.createWords(oneWord.STAGE_COUNT - 1);
  assert.deepEqual([from, to], ["DEAR", "HERE"]);
  assert.equal(oneWord.stageAfterLoss(stage), stage - 1);
  assert.equal(oneWord.stageAfterLoss(0), 0);
});

test("neverTwice does not wait forever when there is only one puzzle", () => {
  const create = neverTwice(() => ({ always: "the same" }));
  assert.deepEqual([create(), create()], [{ always: "the same" }, { always: "the same" }]);
});

test("what is said about a new puzzle changes, and is said by somebody", () => {
  const said = Array.from({ length: 6 }, freshStart);
  assert.ok(new Set(said).size > 3);
  for (const { speaker, text } of said.flat()) assert.ok(["Grandmaster", "Hero"].includes(speaker) && text);
});
