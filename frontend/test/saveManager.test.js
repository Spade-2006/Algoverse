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

test("starting over clears progress and code drafts", () => {
  SaveManager.saveGame({ quest1Solved: true });
  SaveManager.saveDrafts("binary-search", { cpp: "int x;" });
  assert.equal(SaveManager.loadDrafts("binary-search").cpp, "int x;");
  SaveManager.deleteSave();
  assert.equal(SaveManager.hasSave(), false);
  assert.deepEqual(SaveManager.loadDrafts("binary-search"), {});
});
