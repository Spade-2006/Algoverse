import { playNote } from "./instruments.js";
import { MusicPlayer, playFanfare, playSuccess } from "./musicPlayer.js";
import { AMBIENCES, EFFECTS, LIFT, VOICES } from "./sounds.js";
import { midiToHz } from "./noise.js";
import { playLayers, startBed } from "./synth.js";
import { noteOf, TUNES } from "./tunes.js";

/**
 * All game audio, synthesised with Web Audio so no sound files are needed. The tunes are in tunes.js,
 * the instruments in instruments.js, and every other sound in sounds.js.
 *
 * Every sound goes through the music or effects bus and then the master bus,
 * which is what the three sliders in Settings control. A part of both goes through the
 * echo of the place where the hero is.
 */

/** How big a place sounds: [seconds of echo, how loud it is, how dull]. */
const ROOMS = {
  title: [2.8, 0.5, 0.5], dungeon: [3.4, 0.65, 0.7], plains: [1.1, 0.2, 0.5], temple: [4.2, 0.7, 0.55], arbor: [1.6, 0.3, 0.6],
  isles: [1.3, 0.22, 0.4], salt: [2.2, 0.35, 0.45], longwater: [2.8, 0.45, 0.35],
};
const MUSIC_BOOST = 1.5;
/** These don't count as a step in a puzzle, so no chime climbs with them. */
const NOT_A_STEP = /^(select|tick|open|close|page|wrong|step-|reveal|whistle|boom|crumble|gate|build|barrier|stairs|knock|drip|gust|leaf|gull|cricket|studio|quack|chirp|honk|bleat|bray)/;
const LONGEST_CLIMB = 12;

const REPEAT_GUARD_MS = 40;
const SFX_BOOST = 1.7;         // effects are short, so at the same level they seem quieter than music
const VARIED = /^(step-|chirp|drip|gull|flutter)/; // never quite the same twice
const AMBIENCE_FADE_SECONDS = 1.2;
const BABBLE_MS = 70;
const UNDER_WORDS = 0.55; // how loud the music is while somebody is talking

class AudioManager {
  constructor() {
    this.context = null;
    this.volumes = { master: 0.7, music: 0.7, sfx: 0.7 };
    this.trackName = null;
    this.player = null;
    this.intensity = 0;
    this.streak = 0;
    this.musicLevel = 1;
    this.lastPlayed = {};
    this.place = null;
    this.ambience = null;
    this.onEffect = null; // told the name of every effect, even while the sound is off
  }

  /** Browsers only allow audio after a click or key press, so call this from one. */
  unlock() {
    if (!this.context) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      this.context = new Context();
      this.master = this.context.createGain();
      // Many sounds at once are turned down instead of crackling
      const limiter = this.context.createDynamicsCompressor();
      limiter.threshold.value = -4;
      limiter.ratio.value = 20;
      this.master.connect(limiter).connect(this.context.destination);
      this.musicBus = this.context.createGain();
      this.musicDip = this.context.createGain();
      this.musicDip.gain.value = this.musicLevel;
      this.musicBus.connect(this.musicDip).connect(this.master);
      this.sfxBus = this.context.createGain();
      this.sfxBus.connect(this.master);
      this.applyVolumes();
      this.setRoom(this.place ?? "title");
      if (this.trackName) this.startTrack();
      if (this.place) this.startAmbience();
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
    this.musicBus.gain.setTargetAtTime(this.volumes.music ** 2 * MUSIC_BOOST, now, 0.02);
    this.sfxBus.gain.setTargetAtTime(this.volumes.sfx ** 2 * SFX_BOOST, now, 0.02);
  }

  setHidden(hidden) {
    if (!this.context) return;
    if (hidden) this.context.suspend();
    else this.context.resume();
  }

  /** The echo of a place: noise that fades out, which is what walls do to a sound. */
  setRoom(place) {
    if (!this.context || !ROOMS[place]) return;
    const [seconds, level, dullness] = ROOMS[place];
    const { sampleRate } = this.context;
    const impulse = this.context.createBuffer(2, Math.floor(seconds * sampleRate), sampleRate);
    for (const channel of [0, 1]) {
      const samples = impulse.getChannelData(channel);
      let last = 0;
      for (let i = 0; i < samples.length; i++) {
        last += (1 - dullness) * (Math.random() * 2 - 1 - last);
        samples[i] = last * (1 - i / samples.length) ** 3;
      }
    }
    const old = this.room;
    const echo = this.context.createConvolver();
    echo.buffer = impulse;
    const wet = this.context.createGain();
    wet.gain.value = level;
    this.musicDip.connect(echo);
    this.sfxBus.connect(echo);
    echo.connect(wet).connect(this.master);
    this.room = { echo, wet };
    if (old) {
      this.musicDip.disconnect(old.echo);
      this.sfxBus.disconnect(old.echo);
      setTimeout(() => old.wet.disconnect(), 4000);
    }
  }

  playMusic(name) {
    if (this.trackName === name) return;
    this.stopTrack();
    this.trackName = name;
    this.streak = 0;
    if (this.context) this.startTrack();
  }

  stopTrack() {
    this.player?.stop();
    this.player = null;
  }

  startTrack() {
    if (!TUNES[this.trackName]) return;
    this.player = new MusicPlayer(this.context, this.musicBus, this.trackName, this.intensity);
    this.player.start(this.context.currentTime + 0.35);
  }

  /** 0 while walking, 1 in a puzzle, 2 in its last rounds. The drums come in with it. */
  setIntensity(intensity) {
    if (this.intensity === intensity) return;
    this.intensity = intensity;
    this.streak = 0;
    this.player?.setIntensity(intensity);
  }

  /** The sounds of a place: wind, waves, birds. They count as effects. */
  playAmbience(place) {
    if (this.place === place) return;
    this.stopAmbience();
    this.place = place;
    if (this.context && place) {
      this.setRoom(place);
      this.startAmbience();
    }
  }

  startAmbience() {
    const { bed, now } = AMBIENCES[this.place];
    const output = this.context.createGain();
    output.gain.setValueAtTime(0, this.context.currentTime);
    output.gain.linearRampToValueAtTime(1, this.context.currentTime + AMBIENCE_FADE_SECONDS);
    output.connect(this.sfxBus);
    const stopBed = startBed(this.context, output, bed);
    const timer = setInterval(() => {
      if (this.context.state !== "running") return;
      for (const [name, everySeconds] of now) {
        if (Math.random() < 1 / everySeconds) this.play(name, { output, gain: 0.3 + Math.random() * 0.3 });
      }
    }, 1000);
    this.ambience = { output, stopBed, timer };
  }

  stopAmbience() {
    if (!this.ambience) return;
    const { output, stopBed, timer } = this.ambience;
    this.ambience = null;
    clearInterval(timer);
    output.gain.cancelScheduledValues(this.context.currentTime);
    output.gain.setTargetAtTime(0, this.context.currentTime, AMBIENCE_FADE_SECONDS / 4);
    setTimeout(() => {
      stopBed();
      output.disconnect();
    }, AMBIENCE_FADE_SECONDS * 2000);
  }

  play(name, { output = this.sfxBus, gain = 1 } = {}) {
    const pitch = VARIED.test(name) ? Math.random() * 4 - 2 : 0;
    const side = this.context.createStereoPanner();
    side.pan.value = Math.random() * 0.5 - 0.25;
    side.connect(output);
    setTimeout(() => side.disconnect(), 8000);
    playLayers(this.context, side, EFFECTS[name], { pitch, gain: gain * 10 ** ((LIFT[name] ?? 0) / 20) });
  }

  isRunning() {
    return this.context?.state === "running";
  }

  /** For the very first sound, while the browser is still waking up. */
  sfxWhenReady(name) {
    if (!this.context) return;
    if (this.isRunning()) this.sfx(name);
    else this.context.resume().then(() => this.sfx(name));
  }

  sfx(name) {
    this.onEffect?.(name);
    if (!this.context || this.context.state !== "running") return;
    const now = performance.now();
    if (now - (this.lastPlayed[name] ?? -Infinity) < REPEAT_GUARD_MS) return;
    this.lastPlayed[name] = now;
    if (name === "success" || name === "fanfare") {
      this.streak = 0;
      this.dip(name === "fanfare" ? 2.2 : 0.7);
      (name === "fanfare" ? playFanfare : playSuccess)(this.context, this.sfxBus, this.trackName, this.player?.lift);
      return;
    }
    this.play(name);
    if (name === "wrong") {
      this.streak = 0;
      this.dip(0.9);
    } else if (this.intensity > 0 && !NOT_A_STEP.test(name)) this.climb();
  }

  /** Every step that goes well rings one note higher in the scale of this quest's own tune. */
  climb() {
    const tune = TUNES[this.trackName];
    if (!tune) return;
    const note = noteOf(tune, Math.min(this.streak++, LONGEST_CLIMB), 1) + (this.player?.lift ?? 0);
    playNote(this.context, this.sfxBus, "kalimba", note, this.context.currentTime + 0.03, 0.4, 0.16);
  }

  /** The music steps back for a moment. */
  dip(seconds) {
    const { gain } = this.musicDip;
    const now = this.context.currentTime;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(0.3, now, 0.04);
    gain.setTargetAtTime(this.musicLevel, now + seconds, 0.3);
  }

  /** The music makes room for a conversation. */
  setTalking(isTalking) {
    const level = isTalking ? UNDER_WORDS : 1;
    if (level === this.musicLevel) return;
    this.musicLevel = level;
    if (!this.context) return;
    const { gain } = this.musicDip;
    gain.cancelScheduledValues(this.context.currentTime);
    gain.setTargetAtTime(level, this.context.currentTime, isTalking ? 0.15 : 0.5);
  }

  /** The start of somebody's line. Animals say it all at once. */
  startLine(speaker) {
    const { call } = VOICES[speaker] ?? {};
    if (call) this.sfx(call);
  }

  /** One syllable of somebody's voice. Shouting is higher and louder. */
  syllable(speaker, isShouting = false, delay = 0) {
    if (!this.context || this.context.state !== "running") return;
    const { call, note, spread, wave } = VOICES[speaker] ?? VOICES.HERO;
    if (call) return;
    const level = wave === "square" || wave === "sawtooth" ? 0.035 : 0.09;
    const pitch = note + Math.round(Math.random() * spread) + (isShouting ? 5 : 0);
    this.tone(this.sfxBus, pitch, this.context.currentTime + delay, 0.055, wave, isShouting ? level * 1.6 : level, 0.006);
  }

  /** A few syllables at once, for words that appear all together. */
  babble(speaker, text) {
    this.startLine(speaker);
    const syllables = Math.min(8, Math.ceil(text.length / 10));
    for (let i = 0; i < syllables; i++) this.syllable(speaker, false, (i * BABBLE_MS) / 1000);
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
