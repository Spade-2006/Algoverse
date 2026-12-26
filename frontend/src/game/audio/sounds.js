/**
 * Every sound of the game that is not music, as recipes for synth.js. No sound files are needed.
 *
 * A sound is a list of layers, and there are three kinds:
 * - play(instrument, note, start, length): a note on one of the instruments in instruments.js.
 * - tone(note, start, length): a MIDI note. 60 is the middle C, and 12 more is an octave higher.
 * - noise(hertz, start, length): hissing around a pitch. Low is a thud, high is a rustle.
 *
 * Options: `to` slides to another note or pitch, `gain` is how loud, `attack` how slowly it begins,
 * `hold` how much of it stays loud, `shake` [times a second, semitones] makes it tremble.
 * /sounds.html on the development server plays them all.
 */
const tone = (note, start, length, options) => ({ note, start, length, wave: "triangle", gain: 0.2, attack: 0.008, ...options });
const noise = (hertz, start, length, options) => ({ hertz, start, length, filter: "bandpass", q: 1, gain: 0.3, attack: 0.004, ...options });
const play = (instrument, note, start, length, gain = 0.3) => ({ instrument, note, start, length, gain });

/** The same layers again, later. */
const again = (layers, delay) => layers.map((layer) => ({ ...layer, start: layer.start + delay }));

const TAP = [noise(1900, 0, 0.03, { gain: 0.35 }), tone(55, 0, 0.06, { to: 43, gain: 0.16 })];
const STAMP = [noise(260, 0, 0.09, { filter: "lowpass", gain: 0.9 }), tone(43, 0, 0.12, { to: 31, gain: 0.28 })];
const RUSTLE = [noise(3200, 0, 0.09, { to: 5200, gain: 0.22, attack: 0.02 }), noise(4600, 0.07, 0.1, { to: 2600, gain: 0.18, attack: 0.02 })];
const KNOCK = [tone(40, 0, 0.09, { wave: "square", gain: 0.12 }), tone(28, 0, 0.16, { gain: 0.3 }), noise(420, 0, 0.05, { gain: 0.6 })];
const CHIRP = [tone(93, 0, 0.06, { to: 98, wave: "sine", gain: 0.12 }), tone(96, 0.08, 0.08, { to: 91, wave: "sine", gain: 0.12 })];
const HOOF = [tone(74, 0, 0.035, { to: 66, gain: 0.2 }), noise(1300, 0, 0.03, { q: 3, gain: 0.5 })];
const SCRATCH = [noise(3600, 0, 0.05, { to: 4800, gain: 0.2, attack: 0.012 }), noise(4400, 0.07, 0.07, { to: 3000, gain: 0.2, attack: 0.012 })];

export const SOUND_GROUPS = {
  "Menus": {
    select: [play("marimba", 72, 0, 0.2, 0.3), noise(2600, 0, 0.02, { gain: 0.15 }), play("marimba", 79, 0.045, 0.2, 0.2)],
    tick: [play("kalimba", 84, 0, 0.1, 0.1), noise(3000, 0, 0.012, { gain: 0.08 })],
    open: [...RUSTLE, play("harp", 60, 0.02, 1, 0.25), play("harp", 67, 0.08, 1, 0.25), play("harp", 72, 0.14, 1, 0.25)],
    close: [noise(1700, 0, 0.16, { to: 500, gain: 0.22, attack: 0.03 }), play("harp", 67, 0, 0.8, 0.25), play("harp", 60, 0.08, 0.8, 0.25)],
    page: RUSTLE,
  },
  "Studio": {
    // Spade Studios: a deep bell, a harp that runs up to it, and a choir that opens
    studio: [
      play("bell", 38, 0, 4, 0.75), play("bell", 50, 0.02, 4, 0.4), noise(120, 0, 0.7, { filter: "lowpass", gain: 0.6 }),
      ...[50, 57, 62, 66, 69, 74, 78, 81, 86].map((note, i) => play("harp", note, 0.55 + i * 0.075, 1.6, 0.3)),
      ...[50, 57, 62, 66].map((note) => play("choir", note, 1.15, 1.7, 0.16)),
      play("cello", 38, 1.15, 1.7, 0.25),
      play("glockenspiel", 86, 1.3, 1, 0.22), play("glockenspiel", 93, 1.46, 1, 0.18), play("glockenspiel", 98, 1.62, 1, 0.14),
      noise(6000, 1.25, 1.2, { to: 9000, gain: 0.05, attack: 0.4 }),
    ],
  },
  "Right and wrong": {
    move: [play("marimba", 69, 0, 0.3, 0.35)],
    reveal: [play("harp", 60, 0, 1, 0.3), play("harp", 67, 0.06, 1, 0.3), play("glockenspiel", 79, 0.12, 1, 0.14)],
    wrong: [noise(180, 0, 0.3, { filter: "lowpass", gain: 0.9 }), play("bassoon", 45, 0, 0.16, 0.35), play("bassoon", 46, 0, 0.16, 0.2), play("bassoon", 39, 0.2, 0.42, 0.4), play("bassoon", 40, 0.2, 0.42, 0.22)],
  },
  "Walking": {
    "step-stone": TAP.map((layer) => ({ ...layer, gain: layer.gain * 0.6 })),
    "step-grass": [noise(2400, 0, 0.07, { gain: 0.13, attack: 0.015 }), noise(300, 0, 0.05, { gain: 0.3 })],
    "step-dirt": [noise(900, 0, 0.06, { gain: 0.24, attack: 0.008 }), tone(38, 0, 0.05, { gain: 0.1 })],
    "step-wood": [tone(50, 0, 0.07, { to: 45, gain: 0.11 }), noise(700, 0, 0.04, { q: 3, gain: 0.3 })],
    "step-sand": [noise(1500, 0, 0.1, { to: 900, gain: 0.17, attack: 0.03 })],
    "step-snow": [noise(1100, 0, 0.05, { gain: 0.2, attack: 0.01 }), noise(2100, 0.045, 0.07, { to: 1400, q: 2, gain: 0.26, attack: 0.012 })],
  },
  "Places": {
    gate: [noise(150, 0, 1.3, { to: 90, filter: "lowpass", gain: 1.1, attack: 0.15, hold: 0.6, shake: [13, 3] }), tone(36, 0, 1.2, { wave: "sawtooth", gain: 0.06 }), tone(43, 0.2, 1.1, { gain: 0.12 }), ...STAMP.map((layer) => ({ ...layer, start: 1.15 }))],
    build: [0, 0.2, 0.4].flatMap((delay) => again([tone(52, 0, 0.09, { to: 46, gain: 0.26 }), noise(900, 0, 0.05, { q: 3, gain: 0.8 })], delay)),
    barrier: [tone(74, 0, 0.5, { to: 50, wave: "sawtooth", gain: 0.05 }), noise(1800, 0, 0.45, { to: 300, gain: 0.35 }), tone(38, 0.35, 0.5, { gain: 0.2 })],
    stairs: [0, 0.17, 0.34].flatMap((delay) => again(TAP, delay)),
    knock: [0, 0.32, 0.64].flatMap((delay) => again(KNOCK, delay)),
    drip: [tone(84, 0, 0.09, { to: 96, wave: "sine", gain: 0.1 }), tone(91, 0.13, 0.12, { to: 97, wave: "sine", gain: 0.03 })],
    gust: [noise(420, 0, 2.4, { to: 700, q: 2, gain: 0.3, attack: 1.1 })],
    leaf: [noise(4200, 0, 0.7, { to: 3000, gain: 0.07, attack: 0.3 })],
    gull: [tone(86, 0, 0.22, { to: 79, wave: "sawtooth", gain: 0.035, attack: 0.03 }), tone(85, 0.3, 0.28, { to: 78, wave: "sawtooth", gain: 0.03, attack: 0.03 })],
    cricket: [0, 0.07, 0.14].map((start) => tone(101, start, 0.05, { wave: "sine", gain: 0.05, attack: 0.012 })),
  },
  "Animals": {
    honk: [tone(63, 0, 0.09, { to: 69, wave: "sawtooth", gain: 0.13, hold: 0.7 }), tone(68, 0.08, 0.2, { to: 61, wave: "sawtooth", gain: 0.14, hold: 0.5 }), tone(80, 0.08, 0.17, { to: 73, wave: "square", gain: 0.03 }), noise(1100, 0, 0.24, { q: 3, gain: 0.25 })],
    quack: [tone(66, 0, 0.13, { to: 58, wave: "sawtooth", gain: 0.13, hold: 0.4 }), noise(1500, 0, 0.1, { q: 3, gain: 0.25 })],
    bleat: [tone(66, 0, 0.5, { to: 63, wave: "sawtooth", gain: 0.09, attack: 0.03, hold: 0.7, shake: [11, 0.9] }), noise(1700, 0, 0.4, { q: 4, gain: 0.15 })],
    bray: [tone(73, 0, 0.22, { to: 76, wave: "sawtooth", gain: 0.07, attack: 0.05, hold: 0.6 }), tone(56, 0.26, 0.5, { to: 50, wave: "sawtooth", gain: 0.12, attack: 0.03, hold: 0.6, shake: [16, 0.6] }), noise(600, 0.26, 0.4, { q: 2, gain: 0.25 })],
    chirp: CHIRP,
    flutter: [0, 0.06, 0.12, 0.18].map((start) => noise(1300, start, 0.05, { gain: 0.3, attack: 0.015 })),
    hooves: [0, 0.11, 0.24, 0.35].flatMap((delay) => again(HOOF, delay)),
  },
  "Dungeon and Plains": {
    rune: [play("glockenspiel", 72, 0, 1, 0.2), play("kalimba", 72, 0, 1, 0.3), play("glass", 84, 0, 0.35, 0.08)],
    crumble: [0, 0.09, 0.15, 0.27, 0.36, 0.5].map((start, i) => noise(700 - i * 70, start, 0.16, { filter: "lowpass", gain: 0.9 - i * 0.1 })),
    whoosh: [noise(500, 0, 0.3, { to: 1500, gain: 0.4, attack: 0.12 })],
    whistle: [tone(98, 0, 0.38, { to: 79, wave: "sine", gain: 0.05, attack: 0.05, hold: 0.8 })],
    boom: [tone(38, 0, 0.9, { to: 19, wave: "sine", gain: 0.55 }), noise(1400, 0, 0.9, { to: 90, filter: "lowpass", gain: 0.8 }), noise(2500, 0, 0.05, { gain: 0.45 }), ...[0.2, 0.31, 0.45, 0.62].map((start) => noise(500, start, 0.12, { filter: "lowpass", gain: 0.3 }))],
    carve: [0, 0.12].flatMap((delay) => again([noise(2900, 0, 0.05, { q: 4, gain: 0.8 }), tone(79, 0, 0.04, { gain: 0.1 })], delay)),
    shield: [play("bell", 67, 0, 1, 0.4), play("glockenspiel", 74, 0, 1, 0.2), noise(3000, 0, 0.04, { gain: 0.4 })],
    ratchet: [0, 0.045].flatMap((delay) => again([noise(2100, 0, 0.022, { q: 4, gain: 0.7 }), tone(62, 0, 0.03, { gain: 0.1 })], delay)),
    throw: [tone(40, 0, 0.15, { to: 52, gain: 0.28 }), noise(300, 0.03, 0.4, { to: 1100, gain: 0.55, attack: 0.08 })],
    load: STAMP,
    march: [0, 0.16, 0.32].flatMap((delay) => again([noise(420, 0, 0.07, { gain: 0.6 }), tone(36, 0, 0.07, { gain: 0.16 })], delay)),
    plant: [tone(45, 0, 0.14, { to: 33, gain: 0.32 }), noise(1200, 0.12, 0.22, { to: 700, gain: 0.3, attack: 0.05 })],
  },
  "Temple": {
    grind: [noise(240, 0, 0.42, { to: 170, q: 2, gain: 1.2, attack: 0.05, hold: 0.7, shake: [18, 3] })],
    whisper: [noise(2500, 0, 0.12, { to: 3800, q: 2, gain: 0.34, attack: 0.04 }), noise(1800, 0.12, 0.13, { to: 2600, q: 2, gain: 0.28, attack: 0.04 })],
    echo: [0, 0.22, 0.44, 0.66].map((start, i) => play("glass", 72, start, 0.1, 0.22 / (i + 1))),
    mask: [play("marimba", 52, 0, 0.3, 0.5), noise(1000, 0, 0.035, { q: 3, gain: 0.7 })],
    tablet: [play("marimba", 64, 0, 0.3, 0.45), noise(1700, 0, 0.03, { q: 3, gain: 0.7 })],
    bell: [play("bell", 79, 0, 2, 0.45), play("glockenspiel", 91, 0, 1, 0.12)],
    plop: [tone(55, 0, 0.12, { to: 74, wave: "sine", gain: 0.26 }), tone(62, 0.09, 0.1, { to: 81, wave: "sine", gain: 0.12 }), noise(900, 0.02, 0.09, { gain: 0.15 })],
    hush: [noise(2900, 0, 0.26, { to: 4300, gain: 0.2, attack: 0.08 })],
    rise: [60, 64, 67, 71, 74, 79, 83].map((note, i) => play("harp", note, i * 0.09, 1, 0.3)).concat(play("choir", 67, 0.3, 0.7, 0.12)),
  },
  "Arbor": {
    ignite: [noise(700, 0, 0.35, { to: 2300, gain: 0.4, attack: 0.05 }), noise(260, 0, 0.2, { filter: "lowpass", gain: 0.5 }), play("harp", 72, 0.08, 1, 0.25), play("glockenspiel", 79, 0.15, 1, 0.14)],
    flame: [noise(900, 0, 0.35, { to: 1900, gain: 0.32, attack: 0.1, shake: [24, 4] })],
    tin: [play("glockenspiel", 86, 0, 0.4, 0.2), play("bell", 93, 0, 0.4, 0.12), noise(3400, 0, 0.02, { gain: 0.3 })],
    thud: [tone(33, 0, 0.45, { to: 21, gain: 0.45 }), noise(220, 0, 0.3, { filter: "lowpass", gain: 1.2 })],
    stamp: STAMP,
  },
  "Isles": {
    splash: [noise(700, 0, 0.32, { to: 1700, gain: 0.35, attack: 0.06 }), noise(1500, 0.16, 0.3, { to: 600, gain: 0.25, attack: 0.05 })],
    flag: [0, 0.08, 0.15].map((start) => noise(1000, start, 0.06, { to: 600, gain: 0.5, attack: 0.012 })),
    scribble: [...SCRATCH, ...again(SCRATCH, 0.15)],
    door: [noise(480, 0, 0.3, { to: 720, q: 9, gain: 0.9, attack: 0.06, hold: 0.6, shake: [17, 2] }), ...STAMP.map((layer) => ({ ...layer, start: 0.3 }))],
    rope: [noise(620, 0, 0.11, { to: 900, q: 7, gain: 0.9, attack: 0.02 }), noise(800, 0.13, 0.13, { to: 1200, q: 7, gain: 0.9, attack: 0.02 }), tone(45, 0.26, 0.12, { to: 40, gain: 0.26 })],
    horn: [play("horn", 43, 0, 0.8, 0.35), play("horn", 50, 0, 0.8, 0.3), play("horn", 55, 0.02, 0.78, 0.2)],
  },
  "Salt Roads": {
    coin: [play("glockenspiel", 88, 0, 0.3, 0.2), play("glockenspiel", 93, 0.07, 1, 0.26), noise(5200, 0, 0.03, { gain: 0.25 }), noise(5200, 0.07, 0.03, { gain: 0.2 })],
    wheel: [0, 0.14, 0.28].map((start) => noise(1300, start, 0.09, { to: 1700, q: 9, gain: 1.1, attack: 0.03 })),
    chalk: [noise(2700, 0, 0.09, { q: 5, gain: 0.45, attack: 0.02 }), noise(3300, 0.11, 0.06, { q: 5, gain: 0.45, attack: 0.01 }), tone(60, 0, 0.03, { gain: 0.1 })],
  },
  "Long Water": {
    pour: [noise(600, 0, 0.55, { to: 1500, q: 2, gain: 0.5, attack: 0.06, hold: 0.6, shake: [15, 4] }), tone(60, 0.05, 0.45, { to: 76, wave: "sine", gain: 0.09, shake: [14, 1.5] })],
    cloth: [noise(1100, 0, 0.13, { to: 500, gain: 0.5, attack: 0.03 }), noise(260, 0.09, 0.09, { filter: "lowpass", gain: 0.7 })],
    string: [play("guitar", 64, 0, 1, 0.4), play("harp", 76, 0.01, 1, 0.14)],
  },
};

export const EFFECTS = Object.assign({}, ...Object.values(SOUND_GROUPS));

/** Noises are quieter than their numbers say. This many decibels make them as loud as the others, by measuring. */
export const LIFT = {
  tick: 6, page: 10, "step-stone": 5, "step-grass": 12, "step-dirt": 5, "step-wood": 4, "step-sand": 11, "step-snow": 10, build: 2,
  stairs: 5, drip: 9, leaf: 7, gull: 11, knock: 2, gust: 4, cricket: 9, quack: 5, chirp: 4,
  bleat: 2, flutter: 12, hooves: 4, whoosh: 11, crumble: 8, carve: 6, ratchet: 8, throw: 1, load: 2,
  march: 5, grind: 3, whisper: 11, plop: 8, hush: 10, flame: 4, stamp: 2, flag: 12, splash: 10,
  scribble: 11, rope: 3, door: 3, wheel: 10, chalk: 11, pour: 3, cloth: 12,
};

/** What is always heard in a place: noise that swells slowly, and sounds that come now and then. */
export const AMBIENCES = {
  title: { bed: [{ hertz: 420, gain: 0.05, swell: 7 }], now: [["cricket", 3]] },
  dungeon: { bed: [{ hertz: 110, gain: 0.16, swell: 11 }], now: [["drip", 4]] },
  plains: { bed: [{ hertz: 520, gain: 0.035, swell: 9 }], now: [["chirp", 6], ["leaf", 8]] },
  temple: { bed: [{ hertz: 160, gain: 0.06, swell: 13 }], now: [["drip", 9]] },
  arbor: { bed: [{ hertz: 2600, gain: 0.014, swell: 6 }, { hertz: 400, gain: 0.03, swell: 10 }], now: [["chirp", 5], ["leaf", 4]] },
  isles: { bed: [{ hertz: 480, gain: 0.08, swell: 5 }, { hertz: 1500, gain: 0.02, swell: 5 }], now: [["gull", 13]] },
  salt: { bed: [{ hertz: 700, gain: 0.045, swell: 8 }], now: [["gust", 12]] },
  longwater: { bed: [{ hertz: 620, gain: 0.035, swell: 9 }, { hertz: 1900, gain: 0.01, swell: 3 }], now: [["gust", 9]] },
};

/**
 * How everybody talks: short notes while the words appear. `call` is for those who make their own
 * noise once at the start of a line instead.
 */
export const VOICES = {
  "GRANDMASTER": { note: 45, spread: 3, wave: "triangle" },
  "HERO": { note: 63, spread: 5, wave: "square" },
  "???": { note: 40, spread: 2, wave: "sine" },
  "ECHO": { note: 74, spread: 4, wave: "sine" },
  "LEAVES": { call: "whisper" },
  "LANTERNS": { note: 86, spread: 7, wave: "sine" },
  "SIGNPOST": { note: 50, spread: 2, wave: "square" },
  "RED POSTMASTER": { note: 55, spread: 4, wave: "sawtooth" },
  "BLUE POSTMASTER": { note: 57, spread: 4, wave: "sawtooth" },
  "A CLERK": { note: 70, spread: 3, wave: "triangle" },
  "ANOTHER CLERK": { note: 72, spread: 3, wave: "triangle" },
  "CAPTAIN OF ELEVEN": { note: 42, spread: 4, wave: "sawtooth" },
  "CAPTAIN OF ONE": { note: 66, spread: 6, wave: "square" },
  "TOLLKEEPER": { note: 48, spread: 2, wave: "square" },
  "HOST": { note: 67, spread: 9, wave: "triangle" },
  "ACCOUNTANT": { note: 60, spread: 1, wave: "square" },
  "NEIGHBOUR": { note: 58, spread: 5, wave: "square" },
  "OTHER NEIGHBOUR": { note: 53, spread: 5, wave: "square" },
  "COOPER": { note: 47, spread: 5, wave: "triangle" },
  "BIRD": { call: "chirp" },
  "DUCK": { call: "quack" },
  "GOAT": { call: "bleat" },
  "GOOSE": { call: "honk" },
  "MAYBE": { call: "bray" },
  "THE DOOR": { call: "door" },
};
