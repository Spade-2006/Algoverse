import { test } from "node:test";
import assert from "node:assert/strict";
import { asksForArrows, asksForDigits, buttonsIn, keysIn } from "../src/game/controls.js";

test("controls: every key in a line of help is found, with the words that belong to it", () => {
  const line = "[W] Go up   [ENTER] Test it     [Q] Leave";
  assert.deepEqual(keysIn(line).map(({ key, label }) => [key, label]), [["W", "Go up"], ["ENTER", "Test it"], ["Q", "Leave"]]);
  for (const { key, label, start, end } of keysIn(line)) assert.equal(line.slice(start, end), `[${key}] ${label}`);
  assert.deepEqual(keysIn(""), []);
});

test("controls: a pair of keys becomes two arrows, and no button is without words", () => {
  assert.deepEqual(buttonsIn("[A] [D] Look   [E] Touch").map(({ label }) => label), ["◀", "Look ▶", "Touch"]);
  assert.deepEqual(buttonsIn("[A] Left   [D] Right").map(({ label }) => label), ["Left", "Right"]);
  assert.deepEqual(buttonsIn("[C]"), [{ key: "C", label: "C" }]);
});

test("controls: numbers and arrow keys are asked for in words", () => {
  assert.ok(asksForDigits("[1] - [9] Which number just left?"));
  assert.ok(!asksForDigits("[A] [D] Look"));
  assert.ok(asksForArrows("[Arrows] Look   [Q] Leave"));
  assert.deepEqual(buttonsIn("[Arrows] Look   [Q] Leave").map(({ key }) => key), ["Q"]);
});
