import { createNoise, midiToHz } from "./noise.js";

/**
 * The orchestra, made from numbers so that no sound files are needed.
 * Plucked and struck instruments are calculated once per few notes and then replayed faster or slower.
 * Blown and bowed ones are built from oscillators every time, because their length differs.
 */

/** A plucked string: a burst of noise that goes round and round and gets duller (Karplus-Strong). */
function pluck(hertz, rate, { seconds, bright, damp, body = 0 }) {
  const samples = new Float32Array(Math.floor(seconds * rate));
  const period = rate / hertz;
  const size = Math.max(2, Math.floor(period - 0.5));
  const string = new Float32Array(size);
  // The same burst for every note, so that they are one instrument
  let seed = 7;
  let last = 0;
  for (let i = 0; i < size; i++) {
    seed = (seed * 16807) % 2147483647;
    last += bright * ((seed / 1073741823.5) - 1 - last);
    string[i] = last;
  }
  const tuning = period - 0.5 - size; // the part of a sample that the loop is too short
  let at = 0;
  let previous = 0;
  let allpass = 0;
  const c = (1 - tuning) / (1 + tuning);
  for (let i = 0; i < samples.length; i++) {
    const value = string[at];
    const mean = damp * 0.5 * (value + previous);
    previous = value;
    const out = c * mean + allpass;
    allpass = mean - c * out;
    string[at] = out;
    samples[i] = value + body * Math.sin((2 * Math.PI * hertz * i) / rate) * Math.exp((-5 * i) / samples.length);
    at = (at + 1) % size;
  }
  return samples;
}

/** Something struck: a few pure tones, [times the pitch, loudness, seconds it rings]. */
function strike(hertz, rate, { seconds, partials, click = 0 }) {
  const samples = new Float32Array(Math.floor(seconds * rate));
  for (const [ratio, level, ring] of partials) {
    if (hertz * ratio > rate * 0.45) continue;
    const turn = (2 * Math.PI * hertz * ratio) / rate;
    for (let i = 0; i < samples.length; i++) samples[i] += level * Math.sin(turn * i) * Math.exp(-i / (ring * rate));
  }
  for (let i = 0; i < rate * 0.004; i++) samples[i] += click * (Math.random() * 2 - 1);
  return samples;
}

const STRUCK = {
  guitar: { make: pluck, seconds: 2.2, bright: 0.45, damp: 0.996, body: 0.12 },
  harp: { make: pluck, seconds: 2.8, bright: 0.28, damp: 0.9985, body: 0.25 },
  lute: { make: pluck, seconds: 1.5, bright: 0.7, damp: 0.993 },
  harpsichord: { make: pluck, seconds: 1.8, bright: 1, damp: 0.997 },
  banjo: { make: pluck, seconds: 0.9, bright: 0.95, damp: 0.985 },
  pizzicato: { make: pluck, seconds: 0.6, bright: 0.3, damp: 0.965, body: 0.4 },
  bass: { make: pluck, seconds: 1.8, bright: 0.2, damp: 0.995, body: 0.6 },
  musicbox: { make: strike, seconds: 2.2, click: 0.15, partials: [[1, 0.7, 0.7], [2, 0.12, 0.4], [5.4, 0.2, 0.15], [9.8, 0.06, 0.05]] },
  glockenspiel: { make: strike, seconds: 2.4, click: 0.1, partials: [[1, 0.7, 0.8], [2.76, 0.3, 0.3], [5.4, 0.14, 0.12]] },
  marimba: { make: strike, seconds: 1, click: 0.12, partials: [[1, 1, 0.22], [4, 0.3, 0.06], [9.2, 0.08, 0.03]] },
  kalimba: { make: strike, seconds: 1.6, click: 0.2, partials: [[1, 1, 0.45], [2, 0.2, 0.3], [6.2, 0.2, 0.04]] },
  bell: { make: strike, seconds: 5, click: 0.05, partials: [[0.5, 0.4, 2.2], [1, 0.6, 1.6], [1.19, 0.35, 1.2], [1.5, 0.2, 1], [2, 0.45, 0.8], [2.74, 0.2, 0.4], [4.1, 0.1, 0.2]] },
  piano: { make: strike, seconds: 2.6, click: 0.06, partials: [[1, 0.8, 0.8], [2.001, 0.4, 0.5], [3.004, 0.22, 0.35], [4.01, 0.12, 0.22], [5.02, 0.07, 0.15], [6.03, 0.04, 0.1]] },
};

/** `waves`: [shape, cents out of tune, level]. `cutoff`: how many overtones are left. */
const BLOWN = {
  flute: { waves: [["sine", 0, 0.8], ["triangle", 3, 0.35]], cutoff: 5, attack: 0.05, release: 0.1, vibrato: [5, 9], breath: 0.05 },
  whistle: { waves: [["sine", 0, 1]], cutoff: 6, attack: 0.03, release: 0.07, vibrato: [6, 16], breath: 0.03 },
  clarinet: { waves: [["square", 0, 0.5]], cutoff: 5, attack: 0.035, release: 0.08, vibrato: [4.5, 4], breath: 0.01 },
  bassoon: { waves: [["sawtooth", 0, 0.5], ["square", 4, 0.2]], cutoff: 6, attack: 0.03, release: 0.06, vibrato: [5, 5] },
  horn: { waves: [["sawtooth", 0, 0.45], ["sawtooth", 6, 0.3]], cutoff: 4, attack: 0.07, release: 0.14, vibrato: [4.5, 4] },
  strings: { waves: [["sawtooth", -8, 0.3], ["sawtooth", 7, 0.3], ["sawtooth", 1, 0.2]], cutoff: 5, attack: 0.16, release: 0.35, vibrato: [5.2, 7] },
  cello: { waves: [["sawtooth", -3, 0.4], ["triangle", 4, 0.4]], cutoff: 6, attack: 0.09, release: 0.18, vibrato: [5, 11] },
  choir: { waves: [["triangle", -9, 0.4], ["sawtooth", 8, 0.18], ["sine", 0, 0.4]], cutoff: 3.5, attack: 0.3, release: 0.5, vibrato: [4.6, 12], breath: 0.03 },
  organ: { waves: [["sine", 0, 0.5], ["sine", 1200, 0.3], ["sine", 1902, 0.14], ["sine", 2400, 0.14]], cutoff: 12, attack: 0.03, release: 0.12 },
  accordion: { waves: [["square", -9, 0.22], ["square", 9, 0.22], ["sawtooth", 0, 0.16]], cutoff: 8, attack: 0.05, release: 0.07 },
  glass: { waves: [["sine", 0, 0.7], ["sine", 1203, 0.2]], cutoff: 8, attack: 0.25, release: 0.7, vibrato: [3, 5] },
};

export const INSTRUMENTS = [...Object.keys(STRUCK), ...Object.keys(BLOWN)];
const NOTES_PER_BUFFER = 4;
const recordings = new WeakMap();

function recordingOf(context, name, note) {
  if (!recordings.has(context)) recordings.set(context, new Map());
  const known = recordings.get(context);
  const base = Math.round(note / NOTES_PER_BUFFER) * NOTES_PER_BUFFER;
  const key = `${name}-${base}`;
  if (!known.has(key)) {
    const { make, ...options } = STRUCK[name];
    const samples = make(midiToHz(base), context.sampleRate, options);
    let peak = 0;
    for (const value of samples) peak = Math.max(peak, Math.abs(value));
    const fade = Math.min(samples.length, Math.floor(context.sampleRate * 0.08));
    for (let i = 0; i < samples.length; i++) samples[i] *= Math.min(1, (samples.length - i) / fade) / peak;
    const buffer = context.createBuffer(1, samples.length, context.sampleRate);
    buffer.copyToChannel(samples, 0);
    known.set(key, buffer);
  }
  return { buffer: known.get(key), rate: 2 ** ((note - base) / 12) };
}

/** Plays one note. `gain` 1 is as loud as it gets. */
export function playNote(context, output, name, note, at, length, gain = 0.5) {
  const envelope = context.createGain();
  envelope.connect(output);
  if (STRUCK[name]) {
    const { buffer, rate } = recordingOf(context, name, note);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    envelope.gain.value = gain;
    source.connect(envelope);
    source.start(at);
    source.onended = () => envelope.disconnect();
    return;
  }
  const { waves, cutoff, attack, release, vibrato, breath } = BLOWN[name];
  const hertz = midiToHz(note);
  const end = at + Math.max(length, attack);
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  const open = Math.min(hertz * cutoff, 11000);
  filter.frequency.setValueAtTime(open * 0.5, at);
  filter.frequency.linearRampToValueAtTime(open, at + attack * 1.5);
  filter.connect(envelope);
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(gain, at + attack);
  envelope.gain.setValueAtTime(gain, end);
  envelope.gain.linearRampToValueAtTime(0, end + release);
  const sources = waves.map(([shape, cents, level]) => {
    const source = context.createOscillator();
    source.type = shape;
    source.frequency.value = hertz;
    source.detune.value = cents;
    const amount = context.createGain();
    amount.gain.value = level;
    source.connect(amount).connect(filter);
    return source;
  });
  const players = [...sources];
  if (vibrato) {
    const wobble = context.createOscillator();
    const depth = context.createGain();
    wobble.frequency.value = vibrato[0];
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(vibrato[1], at + attack + 0.35);
    wobble.connect(depth);
    sources.forEach((source) => depth.connect(source.detune));
    players.push(wobble);
  }
  if (breath) {
    const air = createNoise(context);
    const amount = context.createGain();
    amount.gain.value = breath;
    air.connect(amount).connect(filter);
    players.push(air);
  }
  players.forEach((player) => {
    player.start(at);
    player.stop(end + release + 0.02);
  });
  sources[0].onended = () => envelope.disconnect();
}
