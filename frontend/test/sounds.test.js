import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { AMBIENCES, EFFECTS, LIFT, SOUND_GROUPS, VOICES } from "../src/game/audio/sounds.js";
import { INSTRUMENTS } from "../src/game/audio/instruments.js";
import { QUEST_TUNES, readBar, TUNES } from "../src/game/audio/tunes.js";

const SRC = fileURLToPath(new URL("../src/", import.meta.url));
const files = fs.readdirSync(SRC, { recursive: true }).filter((file) => /\.jsx?$/.test(file));
const sources = files.map((file) => ({ file: file.replaceAll(path.sep, "/"), code: fs.readFileSync(path.join(SRC, file), "utf8") }));
/** These two are made from the tune of the quest. */
const isSound = (name) => Object.hasOwn(EFFECTS, name) || ["success", "fanfare"].includes(name);

/** The names in "a ? "b" : "c"" and in "{ one: "b" }[key]" too, but not what is compared with. */
const namesIn = (text) => [...text.matchAll(/(===? *)?"([a-z-]+)"/g)].filter(([, compared]) => !compared).map(([, , name]) => name);

test("every sound that is asked for exists", () => {
  let count = 0;
  for (const { file, code } of sources) {
    const asked = [...code.matchAll(/audio\.sfx\((.*)\)/g), ...code.matchAll(/\bsound: ([^\n]*?)(?: \}(?: : null)?;|,?$)/gm), ...code.matchAll(/this\.show\(after, (.*)\)/g)];
    for (const [, text] of asked) {
      for (const name of namesIn(text)) {
        count++;
        assert.ok(isSound(name), `${file} asks for "${name}"`);
      }
    }
  }
  assert.ok(count > 120, `only ${count} sounds found`);
});

test("every ground the hero walks on has a footstep", () => {
  const grounds = sources.filter(({ file }) => file.includes("scenes/")).flatMap(({ code }) => [
    ...[...code.matchAll(/groundFrom\((.*)\);/g)].flatMap(([, text]) => namesIn(text.replaceAll(/createLayer\("[^"]*"/g, ""))),
    ...[...code.matchAll(/new Footsteps\(\(\) => "(\w+)"\)/g)].map(([, name]) => name),
  ]);
  assert.deepEqual([...new Set(grounds)].sort(), ["dirt", "grass", "sand", "snow", "stone", "wood"]);
  for (const ground of grounds) assert.ok(isSound(`step-${ground}`), ground);
});

test("everybody who says something has a voice", () => {
  const speakers = sources.flatMap(({ code }) => [...code.matchAll(/speaker: "([^"]+)"/g)].map(([, name]) => name.toUpperCase()));
  assert.ok(speakers.length > 100);
  for (const speaker of new Set(speakers)) assert.ok(Object.hasOwn(VOICES, speaker), speaker);
  for (const { call } of Object.values(VOICES)) assert.ok(!call || isSound(call), call);
});

test("every region has a background, made of sounds that exist", () => {
  const regions = sources.flatMap(({ code }) => [
    ...[...code.matchAll(/super\("\w+Scene", "(\w+)"\)/g), ...code.matchAll(/playAmbience\("(\w+)"\)/g)].map(([, name]) => name),
  ]);
  assert.deepEqual([...new Set(regions)].sort(), Object.keys(AMBIENCES).sort());
  for (const { now } of Object.values(AMBIENCES)) for (const [name] of now) assert.ok(isSound(name), name);
});

test("every recipe can be played", () => {
  const names = Object.values(SOUND_GROUPS).flatMap(Object.keys);
  assert.equal(new Set(names).size, names.length, "a name is used twice");
  for (const [name, layers] of Object.entries(EFFECTS)) {
    assert.ok(layers.length > 0, name);
    for (const layer of layers) {
      const pitch = layer.hertz ?? layer.note;
      assert.ok(pitch > 0 && (layer.to ?? pitch) > 0, `${name}: pitch`);
      assert.ok(layer.start >= 0 && layer.length > 0 && layer.start + layer.length <= 5, `${name}: length`);
      assert.ok(layer.gain > 0 && layer.gain <= 1.5, `${name}: gain`);
      assert.ok(!layer.hold || layer.hold < 1, `${name}: hold`);
    }
  }
});

test("only sounds that exist are made louder", () => {
  for (const name of Object.keys(LIFT)) assert.ok(isSound(name), name);
});

test("every tune can be played", () => {
  for (const [name, tune] of Object.entries(TUNES)) {
    const bars = tune.melody.split("|");
    assert.equal(bars.length, 8, name);
    bars.forEach((bar) => assert.equal(readBar(bar).steps, tune.steps, `${name}: "${bar}"`));
    assert.equal(tune.chords.split(" ").length, 8, name);
    for (const pattern of [tune.comp[1], tune.bass[1], ...Object.values(tune.drums ?? {})]) assert.equal(pattern.length, tune.steps, `${name}: ${pattern}`);
    for (const instrument of [tune.lead, tune.second, tune.pad, tune.comp[0], tune.bass[0]]) assert.ok(INSTRUMENTS.includes(instrument), `${name}: ${instrument}`);
  }
});

test("every quest has music of its own", () => {
  assert.equal(new Set(QUEST_TUNES).size, 30);
  const code = sources.filter(({ file }) => /game\/(quests|scenes)/.test(file)).map((source) => source.code).join("\n");
  for (const name of QUEST_TUNES) {
    assert.ok(TUNES[name].drums, `${name} has no drums for its puzzle`);
    assert.ok(code.includes(`"${name}"`), `nobody plays ${name}`);
  }
  assert.equal(new Set(Object.values(TUNES).map(({ melody }) => melody)).size, Object.keys(TUNES).length);
});
