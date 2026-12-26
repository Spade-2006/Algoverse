import assert from "node:assert/strict";
import fs from "node:fs";
import { beforeEach, test } from "node:test";
import { CHOICES, REMEMBERED, answerTo, askFor, withChoice } from "../src/game/quests/choices.js";
import { SaveManager } from "../src/services/saveManager.js";

beforeEach(() => {
  const store = new Map();
  globalThis.localStorage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: (key) => store.delete(key) };
});

test("all thirty quests ask the player something, once", () => {
  const folder = new URL("../src/game/", import.meta.url);
  const code = ["quests", "scenes"].flatMap((name) => fs.readdirSync(new URL(name, folder)).map((file) => fs.readFileSync(new URL(`${name}/${file}`, folder), "utf8"))).join("\n");
  const asked = [...code.matchAll(/withChoice\([\w.]+, "(\w+)"\)|^ {2}choice: "(\w+)"/gm)].map((match) => match[1] ?? match[2]);
  assert.equal(asked.length, 30);
  assert.deepEqual([...asked].sort(), Object.keys(CHOICES).sort());
});

test("nothing is remembered before it was said", () => {
  // The choices stand in the order of the quests
  const folder = new URL("../src/game/quests/", import.meta.url);
  const scene = (name) => fs.readFileSync(new URL(`../src/game/scenes/${name}Scene.js`, import.meta.url), "utf8").match(/this\.createQuests\(map, \[([^\]]*)\]/)[1].match(/\w+Quest/g);
  const nameOf = (quest) => {
    const file = fs.readdirSync(folder).find((one) => one.toLowerCase() === `${quest.toLowerCase()}.js`);
    const [, given, own] = fs.readFileSync(new URL(file, folder), "utf8").match(/withChoice\(lines\.BRIEFING, "(\w+)"\)|^ {2}choice: "(\w+)"/m);
    return given ?? own;
  };
  const played = ["PlainsOfOrigins", "TempleOfEchoes", "VerdantArbor", "PaperIsles", "SaltRoads", "LongWater"].flatMap(scene).map(nameOf);
  assert.deepEqual(Object.keys(CHOICES), ["dungeon", "pillars", ...played]);
  Object.entries(REMEMBERED).forEach(([later, [asked]]) => assert.ok(played.indexOf(asked) < played.indexOf(later), later));
});

test("every choice has three different answers that fit on a button, and each gets a reply", () => {
  for (const [name, options] of Object.entries(CHOICES)) {
    assert.equal(new Set(options.map(([said]) => said)).size, 3, name);
    for (const [said, ...replies] of options) {
      assert.ok(said.length <= 62, said);
      assert.ok(replies.length > 0, said);
      replies.forEach(({ speaker, text }) => assert.ok(speaker && text && text.length < 170, said));
    }
  }
});

test("an answer is said, kept, and remembered in a later quest", () => {
  const lines = [{ speaker: "Hero", text: "So..." }];
  assert.equal(withChoice(lines, "oneWord")[0], lines[0]);
  for (const [later, [asked, reactions]] of Object.entries(REMEMBERED)) {
    assert.equal(reactions.length, 3);
    reactions.forEach((reaction, picked) => {
      assert.equal(answerTo(askFor(asked), picked)[0].text, CHOICES[asked][picked][0]);
      assert.deepEqual(withChoice(lines, later).slice(0, reaction.length), reaction);
    });
  }
  SaveManager.deleteSave();
  assert.deepEqual(SaveManager.loadAnswers(), {});
});
