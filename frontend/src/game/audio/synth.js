import { playNote } from "./instruments.js";
import { createNoise, midiToHz, NOISE_SECONDS } from "./noise.js";

/** Turns the recipes in sounds.js into sound, on any Web Audio context. */

const SILENT = 0.0001;

/** Plays one layer. `pitch` moves it by semitones, and `gain` makes it louder or quieter. */
function playLayer(context, output, layer, at, pitch, gain) {
  const startAt = at + layer.start;
  if (layer.instrument) {
    playNote(context, output, layer.instrument, layer.note + pitch, startAt, layer.length, layer.gain * gain);
    return;
  }
  const endAt = startAt + layer.length;
  const isNoise = layer.hertz !== undefined;
  const hertz = (value) => (isNoise ? value : midiToHz(value)) * 2 ** (pitch / 12);

  const source = isNoise ? createNoise(context) : context.createOscillator();
  const envelope = context.createGain();
  let pitched = source;
  if (isNoise) {
    pitched = context.createBiquadFilter();
    pitched.type = layer.filter;
    pitched.Q.value = layer.q;
    source.connect(pitched);
  } else source.type = layer.wave;

  pitched.frequency.setValueAtTime(hertz(layer.hertz ?? layer.note), startAt);
  if (layer.to !== undefined) pitched.frequency.exponentialRampToValueAtTime(hertz(layer.to), endAt);

  if (layer.shake) {
    const [rate, semitones] = layer.shake;
    const wobble = context.createOscillator();
    const depth = context.createGain();
    wobble.frequency.value = rate;
    depth.gain.value = semitones * 100;
    wobble.connect(depth).connect(pitched.detune);
    wobble.start(startAt);
    wobble.stop(endAt);
  }

  const peak = Math.max(layer.gain * gain, SILENT);
  const loudAt = startAt + Math.min(layer.attack, layer.length / 2);
  envelope.gain.setValueAtTime(0, startAt);
  envelope.gain.linearRampToValueAtTime(peak, loudAt);
  if (layer.hold) envelope.gain.setValueAtTime(peak, Math.max(loudAt, startAt + layer.length * layer.hold));
  envelope.gain.exponentialRampToValueAtTime(SILENT, endAt);

  // A second voice, a little out of tune, makes a plain tone sound like a thing
  if (!isNoise && layer.wave !== "sine") {
    const twin = context.createOscillator();
    twin.type = layer.wave;
    twin.detune.value = 9;
    twin.frequency.setValueAtTime(hertz(layer.note), startAt);
    if (layer.to !== undefined) twin.frequency.exponentialRampToValueAtTime(hertz(layer.to), endAt);
    twin.connect(envelope);
    twin.start(startAt);
    twin.stop(endAt + 0.05);
  }

  pitched.connect(envelope).connect(output);
  source.start(startAt, isNoise ? Math.random() * NOISE_SECONDS : 0);
  source.stop(endAt + 0.05);
}

export function playLayers(context, output, layers, { at = context.currentTime, pitch = 0, gain = 1 } = {}) {
  layers.forEach((layer) => playLayer(context, output, layer, at, pitch, gain));
}

/** Everything a place always sounds like, until the output is disconnected. Returns how to stop it. */
export function startBed(context, output, bed) {
  const running = bed.flatMap(({ hertz, gain, swell }) => {
    const source = createNoise(context);
    const filter = context.createBiquadFilter();
    const level = context.createGain();
    const tide = context.createOscillator();
    const depth = context.createGain();
    filter.type = "bandpass";
    filter.frequency.value = hertz;
    level.gain.value = gain;
    tide.frequency.value = 1 / swell;
    depth.gain.value = gain * 0.6;
    source.connect(filter).connect(level).connect(output);
    tide.connect(depth).connect(level.gain);
    source.start(0, Math.random() * NOISE_SECONDS);
    tide.start();
    return [source, tide];
  });
  return () => running.forEach((node) => node.stop());
}
