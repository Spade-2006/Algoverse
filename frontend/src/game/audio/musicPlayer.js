import { playNote } from "./instruments.js";
import { playLayers } from "./synth.js";
import { chordOf, noteOf, readBar, TUNES } from "./tunes.js";

const AHEAD_SECONDS = 0.6;
const TICK_MS = 120;
const BARS = 8;
/** Players of flesh and blood are never quite together: at most this late, and this much softer. */
const LATE_SECONDS = 0.012;
const SOFTER = 0.14;

/** The way a tune goes on, so that a long puzzle does not hear the same eight bars again and again. */
const PASSES = [
  { lead: "lead", lift: 0 },
  { lead: "second", third: "lead", lift: 0 },
  { lead: "lead", isResting: true, lift: 0 },
  { lead: "second", lift: 5 }, // the same in a new key, a fourth higher
  { lead: "lead", third: "second", lift: 5 },
  { lead: "second", isResting: true, lift: 0 },
];

/** Where an instrument likes to play the tune, in octaves above how it is written. */
const REACH = { flute: 1, whistle: 2, clarinet: 1, musicbox: 2, glockenspiel: 2, glass: 1, choir: 1, strings: 1, accordion: 1, lute: 1, guitar: 1, harpsichord: 1, kalimba: 1, marimba: 1, piano: 1, organ: 1, banjo: 1, pizzicato: 1 };
/** Blown instruments sound as loud as plucked ones only when they are turned down. */
const LEVEL = { flute: 0.3, whistle: 0.2, clarinet: 0.3, bassoon: 0.34, horn: 0.34, strings: 0.24, cello: 0.34, choir: 0.24, organ: 0.2, accordion: 0.24, glass: 0.26, musicbox: 0.34, glockenspiel: 0.26, kalimba: 0.5, marimba: 0.55, piano: 0.45 };
const levelOf = (name) => LEVEL[name] ?? 0.5;

const noise = (hertz, length, gain, more) => ({ hertz, start: 0, length, filter: "bandpass", q: 1, gain, attack: 0.002, ...more });
const thump = (note, to, length, gain) => ({ note, to, start: 0, length, wave: "sine", gain, attack: 0.003 });
const DRUMS = {
  tom: [thump(43, 33, 0.3, 0.5), noise(300, 0.05, 0.35)],
  snare: [noise(1900, 0.12, 0.3), thump(52, 45, 0.08, 0.16)],
  shaker: [noise(6500, 0.05, 0.13, { attack: 0.015 })],
  wood: [thump(82, 80, 0.05, 0.16), noise(1500, 0.02, 0.2)],
  tamb: [noise(8000, 0.13, 0.12), noise(5200, 0.06, 0.1)],
  clap: [noise(1300, 0.1, 0.34, { attack: 0.01 }), noise(1500, 0.03, 0.3)],
  clang: [{ note: 74, start: 0, length: 0.5, wave: "square", gain: 0.04, attack: 0.002 }, noise(3200, 0.05, 0.3)],
  hoof: [thump(74, 66, 0.035, 0.16), noise(1300, 0.03, 0.3, { q: 3 })],
  tick: [noise(4200, 0.015, 0.22, { q: 4 })],
  drop: [thump(72, 86, 0.08, 0.13)],
};

/**
 * Plays one tune round and round, each time in another way: see PASSES. While it is resting, only the
 * accompaniment plays for four bars.
 */
export class MusicPlayer {
  constructor(context, output, name, intensity = 0) {
    this.context = context;
    this.tune = TUNES[name];
    this.output = context.createGain();
    this.output.gain.value = this.tune.gain ?? 1;
    this.output.connect(output);
    this.drums = context.createGain();
    this.drums.gain.value = 0;
    this.drums.connect(this.output);
    this.setIntensity(intensity);
    this.bars = this.tune.melody.split("|").map((bar) => readBar(bar).notes);
    this.chords = this.tune.chords.split(" ").map((chord) => chordOf(this.tune, chord));
    this.stepSeconds = 30 / this.tune.bpm;
    this.bar = 0;
    this.keys = [];
  }

  /** How much higher than written the tune is right now, so that a chime can be in the same key. */
  get lift() {
    const now = this.context.currentTime;
    while (this.keys.length > 1 && this.keys[1].at <= now) this.keys.shift();
    return this.keys[0]?.lift ?? 0;
  }

  start(at = this.context.currentTime + 0.15) {
    this.next = at;
    this.schedule();
    this.timer = setInterval(() => this.schedule(), TICK_MS);
  }

  /** 0 while walking, 1 when a puzzle is open, 2 when it gets difficult. */
  setIntensity(intensity) {
    this.intensity = intensity;
    this.drums.gain.setTargetAtTime([0, 0.8, 1.15][intensity], this.context.currentTime, 0.25);
  }

  schedule() {
    const barSeconds = this.stepSeconds * this.tune.steps;
    while (this.next < this.context.currentTime + AHEAD_SECONDS) {
      // After a pause of the page the past is not played all at once
      if (this.next > this.context.currentTime - 0.1) this.playBar(this.bar, this.next);
      this.next += barSeconds;
      this.bar++;
    }
  }

  playBar(index, at) {
    const { tune, context, output, stepSeconds } = this;
    const pass = PASSES[Math.floor(index / BARS) % PASSES.length];
    this.keys.push({ at, lift: pass.lift });
    const bar = index % BARS;
    const chord = this.chords[bar];
    const swing = tune.swing ?? 0;
    const timeOf = (step) => at + (step + (step % 2 ? swing * 2 : 0)) * stepSeconds;
    const note = (name, pitch, step, length, gain) => playNote(context, output, name, pitch + pass.lift, timeOf(step) + Math.random() * LATE_SECONDS, length * stepSeconds * 0.94, levelOf(name) * gain * (1 - Math.random() * SOFTER));

    // The tune
    const lead = tune[pass.lead];
    const third = tune[pass.third];
    if (!pass.isResting || bar >= BARS / 2) {
      for (const { at: step, length, degree, sharp, octave } of this.bars[bar]) {
        const reach = REACH[lead] ?? 0;
        note(lead, noteOf(tune, degree, octave + reach) + sharp, step, length, step === 0 ? 1 : 0.86);
        if (third && !sharp) note(third, noteOf(tune, degree - 2, octave + (REACH[third] ?? 0)), step, length, 0.4);
      }
    }

    // What goes with it
    const pitches = [...chord, ...chord.map((pitch) => pitch + 12)];
    const broken = ([name, pattern], gain, shift) => {
      for (let step = 0; step < tune.steps; step++) {
        const mark = pattern[step];
        if (mark === "x") chord.forEach((pitch) => note(name, pitch + shift, step, 1, gain * 0.55));
        else if (/\d/.test(mark)) {
          let length = 1;
          while (pattern[step + length] === "-") length++;
          note(name, pitches[mark] + shift, step, length, gain);
        }
      }
    };
    broken(tune.comp, 0.5, 0);
    broken(tune.bass, 0.85, chord[0] > 53 ? -24 : -12);
    if (this.intensity === 2) broken(["pizzicato", "5.4.5.3.".slice(0, tune.steps)], 0.32, 12);
    chord.forEach((pitch) => note(tune.pad, pitch, 0, tune.steps, 0.28));

    // The drums always run, but are only turned up for a puzzle
    if (this.intensity > 0) {
      for (const [name, pattern] of Object.entries(tune.drums ?? {})) {
        [...pattern].forEach((mark, step) => {
          if (mark === "x") playLayers(context, this.drums, DRUMS[name], { at: Math.max(timeOf(step), context.currentTime), gain: step === 0 ? 1 : 0.72 });
        });
      }
    }
  }

  stop(fadeSeconds = 0.8) {
    clearInterval(this.timer);
    const now = this.context.currentTime;
    this.output.gain.cancelScheduledValues(now);
    this.output.gain.setTargetAtTime(0, now, fadeSeconds / 4);
    setTimeout(() => this.output.disconnect(), fadeSeconds * 1000 + 800);
  }
}

/** A round is won: the chord of this tune, by its own instrument. */
export function playSuccess(context, output, name, lift = 0) {
  const tune = TUNES[name] ?? TUNES.plains;
  const now = context.currentTime;
  const root = noteOf(tune, 0, 1) + lift;
  [0, 4, 7, 12].forEach((step, i) => {
    playNote(context, output, "harp", root + step, now + i * 0.09, 1, 0.35);
    playNote(context, output, tune.lead, root + step, now + i * 0.09, i === 3 ? 0.6 : 0.09, levelOf(tune.lead) * 0.8);
  });
  playNote(context, output, "glockenspiel", root + 24, now + 0.36, 1, 0.16);
}

/** A quest is solved: the beginning of its tune, for everybody, and then a big bright chord. */
export function playFanfare(context, output, name, lift = 0) {
  const tune = TUNES[name] ?? TUNES.plains;
  const now = context.currentTime + 0.02;
  const step = 0.105;
  const opening = tune.melody.split("|").slice(0, 2).flatMap((bar, i) => readBar(bar).notes.map((one) => ({ ...one, at: one.at + i * tune.steps }))).slice(0, 6);
  const first = opening[0].at;
  let at = now;
  opening.forEach((one, i) => {
    at = now + (one.at - first) * step;
    const length = Math.min(one.length, 3) * step;
    const pitch = noteOf(tune, one.degree, one.octave) + one.sharp + lift;
    playNote(context, output, "horn", pitch, at, length, 0.3);
    playNote(context, output, tune.lead, pitch + 12, at, length, levelOf(tune.lead) * 0.8);
    if (i === 0) playLayers(context, output, DRUMS.tom, { at });
  });
  const last = at + 0.32;
  const root = noteOf(tune, 0) + lift;
  [0, 1, 2].forEach((roll) => playLayers(context, output, DRUMS.tom, { at: last - 0.27 + roll * 0.09, gain: 0.6 }));
  playLayers(context, output, DRUMS.tom, { at: last, gain: 1.4 });
  playLayers(context, output, DRUMS.tamb, { at: last, gain: 2 });
  [0, 7, 12, 16, 19].forEach((up) => playNote(context, output, "horn", root + up, last, 1.1, 0.17));
  [12, 16, 19, 24].forEach((up) => playNote(context, output, "strings", root + up, last, 1.3, 0.13));
  [12, 16, 19, 24, 28, 31, 36].forEach((up, i) => playNote(context, output, "harp", root + up, last + i * 0.055, 1, 0.25));
  playNote(context, output, "bell", root + 12, last, 2, 0.35);
}
