/**
 * All game audio, synthesised with Web Audio so no sound files are needed.
 *
 * Every sound goes through the music or effects bus and then the master bus,
 * which is what the three sliders in Settings control.
 */

const midiToHz = (note) => 440 * 2 ** ((note - 69) / 12);

// Slow chord loops, one per place. `melody` notes are plucked at random on top.
const TRACKS = {
  title: {
    chordSeconds: 6, wave: "triangle", pluckChance: 0.5,
    chords: [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]],
    melody: [69, 72, 74, 76, 79],
  },
  dungeon: {
    chordSeconds: 8, wave: "sine", pluckChance: 0.22,
    chords: [[38, 45, 53], [36, 43, 51], [34, 46, 53], [33, 45, 52]],
    melody: [62, 65, 69, 70],
  },
  plains: {
    chordSeconds: 5, wave: "triangle", pluckChance: 0.6,
    chords: [[43, 55, 59, 62], [40, 55, 59, 64], [48, 55, 60, 64], [50, 57, 62, 66]],
    melody: [67, 69, 71, 74, 76, 79],
  },
  mist: {
    chordSeconds: 9, wave: "sine", pluckChance: 0.14,
    chords: [[33, 45, 52], [34, 46, 52], [31, 43, 51], [33, 44, 52]],
    melody: [57, 58, 64, 65, 70],
  },
  artillery: {
    chordSeconds: 6, wave: "triangle", pluckChance: 0.2,
    chords: [[31, 38, 50], [31, 39, 51], [29, 41, 48], [31, 38, 46]],
    melody: [50, 55, 58, 62],
  },
  siege: {
    chordSeconds: 5, wave: "triangle", pluckChance: 0.35,
    chords: [[36, 48, 55, 60], [34, 46, 53, 58], [41, 48, 56, 60], [31, 43, 50, 59]],
    melody: [60, 63, 65, 67, 70],
  },
  army: {
    chordSeconds: 7, wave: "triangle", pluckChance: 0.22,
    chords: [[38, 50, 57, 65], [34, 46, 53, 62], [41, 48, 57, 60], [36, 48, 55, 64]],
    melody: [62, 65, 67, 69, 72],
  },
  temple: {
    chordSeconds: 8, wave: "sine", pluckChance: 0.3,
    chords: [[40, 52, 59, 66], [38, 50, 57, 64], [43, 55, 62, 66], [36, 48, 55, 64]],
    melody: [64, 66, 71, 74, 76],
  },
  whispers: {
    chordSeconds: 6, wave: "sine", pluckChance: 0.45,
    chords: [[40, 52, 55, 62], [41, 53, 57, 60], [38, 50, 57, 62], [40, 52, 59, 64]],
    melody: [64, 65, 69, 71, 76],
  },
  circling: {
    chordSeconds: 4, wave: "triangle", pluckChance: 0.5,
    chords: [[45, 57, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60], [43, 55, 59, 62]],
    melody: [69, 72, 76, 72, 67],
  },
  arguing: {
    chordSeconds: 3.5, wave: "triangle", pluckChance: 0.6,
    chords: [[38, 50, 53, 57], [39, 51, 55, 58], [36, 48, 52, 55], [38, 50, 53, 60]],
    melody: [62, 63, 65, 69, 70],
  },
  waiting: {
    chordSeconds: 7, wave: "sine", pluckChance: 0.35,
    chords: [[41, 53, 57, 64], [43, 55, 59, 62], [40, 52, 59, 62], [45, 57, 60, 64]],
    melody: [60, 64, 65, 67, 72],
  },
  well: {
    chordSeconds: 11, wave: "sine", pluckChance: 0.2,
    chords: [[36, 48, 55, 62], [33, 45, 52, 60], [41, 48, 57, 64], [31, 43, 55, 62]],
    melody: [67, 71, 72, 74, 76],
  },
  arbor: {
    chordSeconds: 6, wave: "triangle", pluckChance: 0.55,
    chords: [[41, 53, 57, 60], [46, 53, 58, 62], [43, 55, 58, 62], [48, 55, 60, 64]],
    melody: [65, 67, 69, 72, 74, 77],
  },
  roots: {
    chordSeconds: 8, wave: "sine", pluckChance: 0.3,
    chords: [[38, 50, 57, 60], [41, 48, 57, 60], [36, 48, 55, 64], [43, 50, 55, 58]],
    melody: [62, 65, 67, 69, 72],
  },
  lanterns: {
    chordSeconds: 5, wave: "triangle", pluckChance: 0.7,
    chords: [[43, 55, 59, 62], [40, 52, 59, 64], [48, 55, 60, 64], [50, 54, 57, 62]],
    melody: [71, 74, 76, 79, 81, 83],
  },
  nests: {
    chordSeconds: 5, wave: "triangle", pluckChance: 0.8,
    chords: [[45, 57, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62], [40, 52, 55, 59]],
    melody: [76, 79, 81, 84, 86, 88],
  },
  paths: {
    chordSeconds: 8, wave: "sine", pluckChance: 0.35,
    chords: [[45, 52, 57, 60], [41, 53, 57, 60], [48, 55, 60, 64], [43, 50, 55, 59]],
    melody: [64, 67, 69, 72, 76],
  },
  letters: {
    chordSeconds: 7, wave: "triangle", pluckChance: 0.45,
    chords: [[48, 55, 60, 64], [45, 52, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62]],
    melody: [67, 72, 74, 76, 79, 84],
  },
  isles: {
    chordSeconds: 7, wave: "triangle", pluckChance: 0.45,
    chords: [[46, 53, 58, 62], [43, 55, 58, 65], [48, 55, 58, 63], [41, 53, 57, 60]],
    melody: [65, 67, 70, 72, 74, 77],
  },
  // Two chords that take turns, and never play together
  feud: {
    chordSeconds: 3, wave: "triangle", pluckChance: 0.5,
    chords: [[41, 53, 56, 60], [47, 54, 59, 62], [41, 53, 56, 60], [46, 53, 58, 61]],
    melody: [65, 68, 70, 72, 75, 77],
  },
  // The same song as the captains', when there is only one rope left, and nobody is pulling
  lastrope: {
    chordSeconds: 4.2, wave: "triangle", pluckChance: 0.55,
    chords: [[50, 57, 62, 66], [47, 54, 59, 62], [43, 55, 59, 62], [45, 57, 61, 64]],
    melody: [66, 69, 71, 74, 76, 78],
  },
  // A song for pulling on ropes
  captains: {
    chordSeconds: 2.6, wave: "triangle", pluckChance: 0.65,
    chords: [[50, 57, 62, 65], [48, 55, 60, 64], [50, 57, 62, 65], [45, 57, 60, 64]],
    melody: [62, 65, 67, 69, 72, 74],
  },
  // A small dance in which every step waits for the other one
  clerks: {
    chordSeconds: 3.6, wave: "triangle", pluckChance: 0.6,
    chords: [[48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [43, 53, 59, 62]],
    melody: [67, 72, 74, 76, 79, 84],
  },
  // Wide and dry, with a long way between one note and the next
  salt: {
    chordSeconds: 7.5, wave: "sine", pluckChance: 0.34,
    chords: [[40, 52, 55, 59], [45, 52, 57, 60], [43, 50, 55, 59], [40, 47, 55, 59]],
    melody: [64, 67, 69, 71, 74, 76],
  },
  // The step of a goat that knows the way, and has all day
  tolls: {
    chordSeconds: 3.6, wave: "triangle", pluckChance: 0.75,
    chords: [[45, 57, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60], [40, 52, 56, 59]],
    melody: [69, 71, 72, 74, 76, 81],
  },
  // A waltz for somebody who keeps handing you things
  gifts: {
    chordSeconds: 2.7, wave: "triangle", pluckChance: 0.85,
    chords: [[48, 55, 60, 64], [53, 57, 60, 65], [55, 59, 62, 67], [48, 55, 60, 64], [45, 57, 60, 64], [53, 57, 60, 65], [55, 59, 62, 65]],
    melody: [72, 74, 76, 79, 81, 84],
  },
  // Two, and two, and two, by somebody who does not want to arrive
  sums: {
    chordSeconds: 3.2, wave: "triangle", pluckChance: 0.8,
    chords: [[45, 52, 57, 60], [45, 52, 57, 62], [41, 53, 57, 60], [43, 55, 59, 62]],
    melody: [69, 69, 72, 72, 76, 76],
  },
  rounds: {
    chordSeconds: 4.5, wave: "triangle", pluckChance: 0.7,
    chords: [[41, 53, 57, 60], [48, 52, 55, 60], [46, 53, 58, 62], [43, 55, 59, 62]],
    melody: [72, 74, 76, 77, 79, 81],
  },
  // Snow makes everything quiet, so there is hardly a tune
  longwater: {
    chordSeconds: 8, wave: "sine", pluckChance: 0.3,
    chords: [[45, 52, 57, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]],
    melody: [76, 79, 81, 84, 88],
  },
  // Somebody large on tiptoe
  geese: {
    chordSeconds: 3.2, wave: "triangle", pluckChance: 0.7,
    chords: [[36, 48, 52, 55], [38, 50, 53, 57], [36, 48, 52, 57], [43, 47, 50, 55]],
    melody: [60, 62, 64, 67, 60, 72],
  },
  buckets: {
    chordSeconds: 4, wave: "triangle", pluckChance: 0.75,
    chords: [[43, 55, 59, 62], [48, 55, 60, 64], [45, 57, 60, 64], [50, 54, 57, 62]],
    melody: [67, 71, 74, 76, 79],
  },
  packing: {
    chordSeconds: 3.8, wave: "triangle", pluckChance: 0.7,
    chords: [[41, 53, 57, 60], [46, 53, 58, 62], [48, 52, 55, 60], [41, 53, 57, 60]],
    melody: [65, 67, 69, 72, 69, 67],
  },
  // Two voices that never quite play at the same time
  diaries: {
    chordSeconds: 6.5, wave: "sine", pluckChance: 0.5,
    chords: [[45, 57, 60, 64], [50, 57, 62, 65], [43, 55, 59, 62], [48, 55, 60, 64]],
    melody: [69, 72, 76, 74, 71],
  },
  oneword: {
    chordSeconds: 7, wave: "sine", pluckChance: 0.45,
    chords: [[48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [41, 53, 57, 60]],
    melody: [72, 76, 79, 83, 84],
  },
};

// [midi note, start seconds, length seconds, wave]
const EFFECTS = {
  select:  [[76, 0, 0.07, "square"]],
  talk:    [[64, 0, 0.05, "triangle"]],
  move:    [[69, 0, 0.09, "triangle"]],
  reveal:  [[60, 0, 0.12, "triangle"], [67, 0.07, 0.22, "triangle"]],
  wrong:   [[51, 0, 0.18, "sawtooth"], [45, 0.14, 0.35, "sawtooth"]],
  success: [[60, 0, 0.16, "triangle"], [64, 0.11, 0.16, "triangle"], [67, 0.22, 0.16, "triangle"], [72, 0.33, 0.5, "triangle"]],
  knock:   [[40, 0, 0.09, "square"], [28, 0, 0.16, "triangle"], [40, 0.32, 0.09, "square"], [28, 0.32, 0.16, "triangle"], [40, 0.64, 0.09, "square"], [28, 0.64, 0.16, "triangle"]],
  boom:    [[28, 0, 0.5, "triangle"], [21, 0.02, 0.7, "triangle"]],
  gate:    [[36, 0, 1.2, "sawtooth"], [43, 0.2, 1.1, "triangle"], [55, 0.5, 1.1, "triangle"]],
};

const SCHEDULE_AHEAD_SECONDS = 1;
const REPEAT_GUARD_MS = 40;

class AudioManager {
  constructor() {
    this.context = null;
    this.volumes = { master: 0.7, music: 0.7, sfx: 0.7 };
    this.trackName = null;
    this.trackGain = null;
    this.scheduler = null;
    this.lastPlayed = {};
  }

  /** Browsers only allow audio after a click or key press, so call this from one. */
  unlock() {
    if (!this.context) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      this.context = new Context();
      this.master = this.context.createGain();
      this.master.connect(this.context.destination);
      this.musicBus = this.context.createGain();
      this.musicBus.connect(this.master);
      this.sfxBus = this.context.createGain();
      this.sfxBus.connect(this.master);
      this.applyVolumes();
      if (this.trackName) this.startTrack();
    }
    if (this.context.state === "suspended" && !document.hidden) this.context.resume();
  }

  /** Volumes are 0–100, as shown in Settings. */
  setVolumes({ master, music, sfx }) {
    this.volumes = { master: master / 100, music: music / 100, sfx: sfx / 100 };
    this.applyVolumes();
  }

  applyVolumes() {
    if (!this.context) return;
    const now = this.context.currentTime;
    // Squared, because loudness is not perceived linearly
    this.master.gain.setTargetAtTime(this.volumes.master ** 2, now, 0.02);
    this.musicBus.gain.setTargetAtTime(this.volumes.music ** 2, now, 0.02);
    this.sfxBus.gain.setTargetAtTime(this.volumes.sfx ** 2, now, 0.02);
  }

  setHidden(hidden) {
    if (!this.context) return;
    if (hidden) this.context.suspend();
    else this.context.resume();
  }

  playMusic(name) {
    if (this.trackName === name) return;
    this.stopTrack();
    this.trackName = name;
    if (this.context) this.startTrack();
  }

  stopTrack() {
    clearInterval(this.scheduler);
    this.scheduler = null;
    if (this.trackGain) {
      const old = this.trackGain;
      old.gain.setTargetAtTime(0, this.context.currentTime, 0.4);
      setTimeout(() => old.disconnect(), 2500);
      this.trackGain = null;
    }
  }

  startTrack() {
    const track = TRACKS[this.trackName];
    if (!track) return;

    this.trackGain = this.context.createGain();
    this.trackGain.connect(this.musicBus);

    let nextChordAt = this.context.currentTime + 0.1;
    let index = 0;

    const schedule = () => {
      while (nextChordAt < this.context.currentTime + SCHEDULE_AHEAD_SECONDS) {
        track.chords[index % track.chords.length].forEach((note) => {
          this.tone(this.trackGain, note, nextChordAt, track.chordSeconds * 1.25, track.wave, 0.075, track.chordSeconds * 0.35);
        });
        for (let beat = 0; beat < 8; beat++) {
          if (Math.random() < track.pluckChance) {
            const note = track.melody[Math.floor(Math.random() * track.melody.length)];
            this.tone(this.trackGain, note, nextChordAt + (beat * track.chordSeconds) / 8, 1.4, "sine", 0.06, 0.01);
          }
        }
        nextChordAt += track.chordSeconds;
        index++;
      }
    };
    schedule();
    this.scheduler = setInterval(schedule, 250);
  }

  sfx(name) {
    if (!this.context || this.context.state !== "running") return;
    const now = performance.now();
    if (now - (this.lastPlayed[name] ?? -Infinity) < REPEAT_GUARD_MS) return;
    this.lastPlayed[name] = now;

    EFFECTS[name].forEach(([note, start, length, wave]) => {
      const peak = wave === "square" || wave === "sawtooth" ? 0.09 : 0.22;
      this.tone(this.sfxBus, note, this.context.currentTime + start, length, wave, peak, 0.008);
    });
  }

  tone(output, note, startAt, length, wave, peak, attack) {
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = midiToHz(note);
    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(peak, startAt + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + length);
    oscillator.connect(gain).connect(output);
    oscillator.start(startAt);
    oscillator.stop(startAt + length + 0.05);
  }
}

export const audio = new AudioManager();
