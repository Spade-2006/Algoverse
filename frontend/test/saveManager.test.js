import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { SaveManager } from "../src/services/saveManager.js";

beforeEach(() => {
  const store = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
  });
});

test("Quest 1 progress survives a save and load", () => {
  const flags = { quest1Solved: true, twoPointersUnlocked: true, hasInspectedBarrier: true, hasSeenPlainsIntro: true };
  SaveManager.saveGame(flags, { scene: "PlainsOfOriginsScene", player: { x: 10, y: 20 } });
  const { progression, world } = SaveManager.loadGame();
  for (const flag of Object.keys(flags)) assert.equal(progression[flag], true, flag);
  assert.equal(world.scene, "PlainsOfOriginsScene");
});

test("a save from one region keeps progress from another", () => {
  SaveManager.saveGame({ quest1Solved: true });
  SaveManager.saveGame({ gateUnlocked: true }, { scene: "DungeonScene" });
  assert.equal(SaveManager.loadGame().progression.quest1Solved, true);
});

test("progress in the Paper Isles survives a save from an earlier region", () => {
  SaveManager.saveGame({ islesDiscovered: true, quest16PhysicalSolved: true, graphBreadthFirstUnlocked: true, quest16Data: { stage: 2 }, quest17Solved: true, graphTwoColoursUnlocked: true, quest17Data: { stage: 3 }, quest18Discovered: true, graphOrderUnlocked: true, quest18Data: { stage: 1 }, quest19PhysicalSolved: true, graphUnionFindUnlocked: true, quest19Data: { stage: 2 }, quest20Solved: true, graphSpanningTreeUnlocked: true, quest20Data: { stage: 3, hasSeenEnding: true }, saltDiscovered: true, quest21PhysicalSolved: true, graphDijkstraUnlocked: true, quest21Data: { stage: 1 }, quest22PhysicalSolved: true, graphBellmanFordUnlocked: true, quest22Data: { stage: 2 }, quest23PhysicalSolved: true, graphFloydWarshallUnlocked: true, quest24Solved: true, graphHierholzerUnlocked: true, quest29Solved: true, quest23Data: { stage: 3 } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  for (const flag of ["islesDiscovered", "quest16PhysicalSolved", "graphBreadthFirstUnlocked", "quest17Solved", "graphTwoColoursUnlocked", "quest18Discovered", "graphOrderUnlocked", "quest19PhysicalSolved", "graphUnionFindUnlocked", "quest20Solved", "graphSpanningTreeUnlocked", "saltDiscovered", "quest21PhysicalSolved", "graphDijkstraUnlocked", "quest22PhysicalSolved", "graphBellmanFordUnlocked", "quest23PhysicalSolved", "graphFloydWarshallUnlocked", "quest24Solved", "graphHierholzerUnlocked", "quest29Solved"]) assert.equal(progression[flag], true, flag);
  assert.deepEqual(progression.quest16Data, { stage: 2 });
  assert.deepEqual(progression.quest17Data, { stage: 3 });
  assert.deepEqual(progression.quest18Data, { stage: 1 });
  assert.deepEqual(progression.quest19Data, { stage: 2 });
  assert.deepEqual(progression.quest20Data, { stage: 3, hasSeenEnding: true });
  assert.deepEqual(progression.quest21Data, { stage: 1 });
  assert.deepEqual(progression.quest22Data, { stage: 2 });
  assert.deepEqual(progression.quest23Data, { stage: 3 });
});

test("starting over clears progress and code drafts", () => {
  SaveManager.saveGame({ quest1Solved: true });
  SaveManager.saveDrafts("binary-search", { cpp: "int x;" });
  assert.equal(SaveManager.loadDrafts("binary-search").cpp, "int x;");
  SaveManager.deleteSave();
  assert.equal(SaveManager.hasSave(), false);
  assert.deepEqual(SaveManager.loadDrafts("binary-search"), {});
});

test("passing code is kept for the Codex until a new journey", () => {
  SaveManager.saveSolution("two-pointers", "python", "def f(): pass");
  assert.equal(SaveManager.loadSolutions()["two-pointers"].code, "def f(): pass");
  SaveManager.deleteSave();
  assert.deepEqual(SaveManager.loadSolutions(), {});
});

test("mist corridor progress survives a save from an earlier region", () => {
  SaveManager.saveGame({ quest2PhysicalSolved: true, quest2Data: { crossing: 1, gap: 4 } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  assert.equal(progression.quest2PhysicalSolved, true);
  assert.deepEqual(progression.quest2Data, { crossing: 1, gap: 4 });
  SaveManager.deleteSave();
});

test("artillery progress survives a save from an earlier region", () => {
  SaveManager.saveGame({ quest3PhysicalSolved: true, quest3Data: { pass: 1 } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  assert.equal(progression.quest3PhysicalSolved, true);
  assert.deepEqual(progression.quest3Data, { pass: 1 });
  SaveManager.deleteSave();
});

test("siege progress survives a save from an earlier region", () => {
  SaveManager.saveGame({ quest4PhysicalSolved: true, quest4Data: { wall: 1, hasReadNames: false } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  assert.equal(progression.quest4PhysicalSolved, true);
  assert.deepEqual(progression.quest4Data, { wall: 1, hasReadNames: false });
  SaveManager.deleteSave();
});

test("army progress survives a save from an earlier region", () => {
  SaveManager.saveGame({ quest5PhysicalSolved: true, quest5Data: { rank: 2, hasSeenEnding: false } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  assert.equal(progression.quest5PhysicalSolved, true);
  assert.deepEqual(progression.quest5Data, { rank: 2, hasSeenEnding: false });
  SaveManager.deleteSave();
});

test("temple progress survives a save from an earlier region", () => {
  SaveManager.saveGame({ templeDiscovered: true, quest6Discovered: true, quest6Data: { hall: 1 } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  assert.equal(progression.templeDiscovered, true);
  assert.deepEqual(progression.quest6Data, { hall: 1 });
  SaveManager.deleteSave();
});

test("circling hall progress survives a save from an earlier region", () => {
  SaveManager.saveGame({ quest7PhysicalSolved: true, quest7Data: { stage: 4 } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  assert.equal(progression.quest7PhysicalSolved, true);
  assert.deepEqual(progression.quest7Data, { stage: 4 });
  SaveManager.deleteSave();
});

test("last words progress survives a save from an earlier region", () => {
  SaveManager.saveGame({ quest8PhysicalSolved: true, quest8Data: { stage: 3 } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  assert.equal(progression.quest8PhysicalSolved, true);
  assert.deepEqual(progression.quest8Data, { stage: 3 });
  SaveManager.deleteSave();
});

test("waiting hall progress survives a save from an earlier region", () => {
  SaveManager.saveGame({ quest9PhysicalSolved: true, quest9Data: { stage: 2 } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  assert.equal(progression.quest9PhysicalSolved, true);
  assert.deepEqual(progression.quest9Data, { stage: 2 });
  SaveManager.deleteSave();
});

test("the Well's progress and ending survive a save from an earlier region", () => {
  SaveManager.saveGame({ quest10Solved: true, quest10Data: { stage: 3, hasSeenEnding: true } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  assert.equal(progression.quest10Solved, true);
  assert.deepEqual(progression.quest10Data, { stage: 3, hasSeenEnding: true });
  SaveManager.deleteSave();
});

test("Long Water progress and the end of the chapter survive a save from an earlier region", () => {
  SaveManager.saveGame({ longWaterDiscovered: true, stepTableUnlocked: true, quest25Solved: true, quest29Solved: true, quest29Data: { stage: 3 }, editDistanceUnlocked: true, chapterEnded: true });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  for (const flag of ["longWaterDiscovered", "stepTableUnlocked", "quest25Solved", "quest29Solved", "editDistanceUnlocked", "chapterEnded"]) assert.equal(progression[flag], true, flag);
  assert.deepEqual(progression.quest29Data, { stage: 3 });
  assert.equal(progression.knapsackUnlocked, false);
  SaveManager.deleteSave();
});

test("Verdant Arbor progress survives a save from an earlier region", () => {
  SaveManager.saveGame({ arborDiscovered: true, quest11PhysicalSolved: true, quest11Data: { stage: 3 }, quest12Solved: true, quest12Data: { stage: 2 }, quest13Solved: true, quest13Data: { stage: 1 }, quest14Solved: true, quest14Data: { stage: 3 }, quest15Solved: true, quest15Data: { stage: 3, hasSeenEnding: true } });
  SaveManager.saveGame({ gateUnlocked: true });
  const { progression } = SaveManager.loadGame();
  assert.equal(progression.arborDiscovered, true);
  assert.equal(progression.quest11PhysicalSolved, true);
  assert.deepEqual(progression.quest11Data, { stage: 3 });
  assert.equal(progression.quest12Solved, true);
  assert.deepEqual(progression.quest12Data, { stage: 2 });
  assert.equal(progression.quest13Solved, true);
  assert.deepEqual(progression.quest13Data, { stage: 1 });
  assert.equal(progression.quest14Solved, true);
  assert.deepEqual(progression.quest14Data, { stage: 3 });
  assert.equal(progression.quest15Solved, true);
  assert.deepEqual(progression.quest15Data, { stage: 3, hasSeenEnding: true });
  SaveManager.deleteSave();
});
