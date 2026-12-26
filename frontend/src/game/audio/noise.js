export const midiToHz = (note) => 440 * 2 ** ((note - 69) / 12);

export const NOISE_SECONDS = 2;
const buffers = new WeakMap();

/** Two seconds of hissing, made once for each context, and played in a loop. */
export function createNoise(context) {
  if (!buffers.has(context)) {
    const buffer = context.createBuffer(1, NOISE_SECONDS * context.sampleRate, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    buffers.set(context, buffer);
  }
  const source = context.createBufferSource();
  source.buffer = buffers.get(context);
  source.loop = true;
  return source;
}
