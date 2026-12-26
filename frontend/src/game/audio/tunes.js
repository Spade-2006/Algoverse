/**
 * All the music of the game, written down as numbers. Every place and every quest has a tune of its own.
 *
 * `steps` is the number of steps in a bar, and `bpm` counts two steps to a beat.
 * `melody`: one bar between two "|". Each step is a note of the scale (1 to 9, 8 is the next 1), "-" holds
 *   the note before, and "." is silent. After a note, ' is an octave higher, "," lower, # and b half a note.
 * `chords`: one for each bar, by its lowest note in the scale. "+" makes its third major, as in a cadence.
 * `comp`: how the chord is broken up. 0 1 2 are its notes, 3 4 5 the same an octave higher, "x" is all of them.
 * `bass`: the same, far below. `drums` join when a puzzle is open. `second` plays the tune the second time.
 */
export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
};

export const TUNES = {
  // ─── Places ────────────────────────────────────────────────────────────────
  title: {
    bpm: 66, gain: 0.83, steps: 8, root: 57, mode: "minor", lead: "flute", second: "cello", pad: "choir",
    chords: "1 6 3 7 1 4 6 5+", comp: ["harp", "01234321"], bass: ["bass", "0-------"],
    melody: "5---3-4-|5---8-7-|5-----3-|4---2---|3---1-3-|4---6-5-|3-2-1-3-|2-------",
  },
  intro: {
    bpm: 60, steps: 8, root: 50, mode: "minor", lead: "cello", second: "horn", pad: "strings",
    chords: "1 1 6 7 4 1 6 5+", comp: ["bell", "0......."], bass: ["cello", "0-------"],
    melody: "1-----5-|4-3-2---|3-----8-|7-5-----|6-----5-|3-4-5---|4-3-1---|2-------",
  },
  dungeon: {
    bpm: 58, gain: 0.85, steps: 8, root: 50, mode: "phrygian", lead: "bassoon", second: "glass", pad: "choir",
    chords: "1 2 1 7 1 2 6 1", comp: ["harp", "0..2..1."], bass: ["cello", "0-------"],
    drums: { tom: "x.....x.", wood: "...x...." },
    melody: "1-----2-|4---2---|1-----5-|4---2---|3-----4-|2-----..|1-2-4-3-|1-------",
  },
  plains: {
    bpm: 96, gain: 0.87, steps: 8, root: 55, mode: "major", lead: "flute", second: "strings", pad: "strings",
    chords: "1 5 6 4 1 4 5 1", comp: ["guitar", "01232132"], bass: ["bass", "0---2---"],
    drums: { shaker: "x.x.x.x.", tom: "x...x..." },
    melody: "5-3-5-8-|7-5-2---|3-5-8-9-|8-6-4---|5-3-1-3-|4-6-8-6-|7-5-2-7,-|1-------",
  },
  temple: {
    bpm: 54, gain: 0.84, steps: 6, root: 52, mode: "dorian", lead: "choir", second: "glass", pad: "organ",
    chords: "1 7 4 1 3 7 4 1", comp: ["bell", "0....."], bass: ["organ", "0-----"],
    melody: "1---5-|4-3-2-|4---6-|5-----|8---7-|5-4-2-|4-6-5-|1-----",
  },
  arbor: {
    bpm: 88, gain: 0.81, steps: 6, root: 53, mode: "lydian", lead: "clarinet", second: "flute", pad: "strings",
    chords: "1 2 1 6 4 2 5 1", comp: ["harp", "012345"], bass: ["bass", "0-----"],
    drums: { shaker: "x..x..", wood: "..x..x" },
    melody: "5-3-1-|2-4-6-|5---8-|7-6---|6-8-9-|4-6-2-|7,-2-4-|3-----",
  },
  isles: {
    bpm: 80, gain: 0.92, steps: 6, root: 58, mode: "major", lead: "accordion", second: "whistle", pad: "strings",
    chords: "1 4 1 5 6 4 5 1", comp: ["guitar", "012321"], bass: ["bass", "0--2--"],
    drums: { shaker: "x.xx.x" },
    melody: "5--3--|4--6-5|3--1-2|2-----|1--3-5|6--4--|5-4-2-|1-----",
  },
  salt: {
    bpm: 72, steps: 8, root: 52, mode: "phrygian", lead: "clarinet", second: "cello", pad: "strings",
    chords: "1+ 2 1+ 7 4 3 2 1+", comp: ["lute", "0.1.2.1."], bass: ["bass", "0-----0-"],
    drums: { tom: "x..x..x.", tamb: "....x..." },
    melody: "1---2-3#-|4-3#-2---|1-----5-|4-3-2---|6---5-4-|5-4-3---|4-3#-2-3#-|1-------",
  },
  longwater: {
    bpm: 56, steps: 8, root: 57, mode: "major", lead: "glass", second: "musicbox", pad: "strings",
    chords: "1 6 4 1 3 6 4 5", comp: ["musicbox", "2...4..."], bass: ["cello", "0-------"],
    melody: "5-----3-|1-------|6-----5-|3-------|7-----5-|3---1---|4---6-8-|5-------",
  },

  // ─── Dungeon and Plains ────────────────────────────────────────────────────
  stones: { // Quest 1: something heavy that thinks
    bpm: 84, steps: 8, root: 50, mode: "harmonic", lead: "marimba", second: "pizzicato", pad: "choir",
    chords: "1 1 4 5 1 6 5 1", comp: ["pizzicato", "0.2.1.2."], bass: ["cello", "0---0---"],
    drums: { tom: "x..x..x.", wood: "..x..x.x" },
    melody: "1.1.3.5.|5.4.3.2.|4.4.6.8.|7-5-2...|1.3.5.8.|8.6.4.3.|2.4.7,.2.|1-......",
  },
  pillars: { // Quest 2: two sides that lean on each other
    bpm: 104, gain: 0.92, steps: 6, root: 55, mode: "dorian", lead: "lute", second: "flute", pad: "strings",
    chords: "1 7 1 4 1 7 4 1", comp: ["guitar", "0-2-1-"], bass: ["bass", "0-----"],
    drums: { tom: "x..x..", tamb: "..x..x" },
    melody: "1-5-4-|3-2-7,-|1-3-5-|6---4-|8-5-7-|5-4-2-|4-3-2-|1-----",
  },
  mist: {
    bpm: 62, gain: 0.88, steps: 8, root: 49, mode: "phrygian", lead: "glass", second: "cello", pad: "choir",
    chords: "1 2 1 2 6 5 2 1", comp: ["kalimba", "0..1..2."], bass: ["cello", "0-------"],
    drums: { tom: "x.x.....", shaker: "....x..." },
    melody: "1-----..|2---4---|5-----6-|4-------|8---7---|5---6---|4---2---|1-------",
  },
  artillery: {
    bpm: 112, gain: 0.94, steps: 8, root: 48, mode: "minor", lead: "horn", second: "strings", pad: "cello",
    chords: "1 1 6 7 1 4 5+ 1", comp: ["pizzicato", "0.00.0.."], bass: ["cello", "0-0-0-0-"],
    drums: { snare: "x.xxx.x.", tom: "x...x..." },
    melody: "1--13-5-|5---4-3-|6--68-6-|7---5---|8--87-5-|6-5-4---|5--52-2-|1-------",
  },
  siege: {
    bpm: 92, gain: 0.85, steps: 8, root: 46, mode: "harmonic", lead: "bassoon", second: "horn", pad: "horn",
    chords: "1 5 1 4 6 4 5 1", comp: ["cello", "0-.0-.0-"], bass: ["bass", "0---0---"],
    drums: { tom: "x...x.x.", clang: "....x...", snare: "..x...x." },
    melody: "1-5,-1-2-|3-2-7,---|1-3-5-3-|4---6---|8-6-3-6-|4-6-8-6-|5-4-2-7,-|1-------",
  },
  army: {
    bpm: 76, steps: 8, root: 53, mode: "major", lead: "whistle", second: "horn", pad: "strings",
    chords: "1 4 1 5 6 4 5 1", comp: ["guitar", "0.x.2.x."], bass: ["bass", "0---2---"],
    drums: { snare: "x..xx.xx", tom: "x......." },
    melody: "5,--51-1-|1--23-1-|3--45-5-|4-3-2---|3--21-6,-|1--64-6-|5--34-2-|1-------",
  },

  // ─── Temple of Echoes ──────────────────────────────────────────────────────
  whispers: {
    bpm: 90, gain: 1.05, steps: 8, root: 52, mode: "minor", lead: "kalimba", second: "choir", pad: "choir",
    chords: "1 1 7 7 6 6 4 5+", comp: ["harp", "0..12..1"], bass: ["bass", "0-------"],
    drums: { shaker: "x.xxx.xx" },
    melody: "5.5.4.3.|..5.4.3.|4.4.2.7,.|..4.2.7,.|3.3.1.6,.|..3.1.6,.|1.3.4.6.|5---....",
  },
  circling: { // It always arrives where it began
    bpm: 132, gain: 1.2, steps: 6, root: 57, mode: "minor", lead: "accordion", second: "harpsichord", pad: "organ",
    chords: "1 5+ 1 7 3 7 4 5+", comp: ["harpsichord", "0.x.x."], bass: ["bassoon", "0-...."],
    drums: { tom: "x.....", tamb: "..x.x." },
    melody: "1-3-5-|2-4-5-|1-3-5-|7-5-4-|5-7-9-|7-5-2-|4-3-2-|5,-----",
  },
  arguing: {
    bpm: 126, gain: 1.1, steps: 8, root: 50, mode: "harmonic", lead: "bassoon", second: "clarinet", pad: "organ",
    chords: "1 1 5 5 4 1 5 1", comp: ["pizzicato", "0.x.0.x."], bass: ["cello", "0-..2-.."],
    drums: { wood: "x..x..x.", snare: "....x..." },
    melody: "1.123.1.|..8.7.8.|2.234.2.|..9.8.7.|4.6.4.2.|3.5.3.1.|7,.2.5.4.|1.1.....",
  },
  waiting: { // Music for a room with a ticket machine
    bpm: 108, gain: 1.05, steps: 8, root: 53, mode: "major", lead: "organ", second: "marimba", pad: "strings", swing: 0.14,
    chords: "1 6 2 5 3 6 2 5", comp: ["marimba", ".x..x.x."], bass: ["bass", "0-..2-.."],
    drums: { shaker: "x.xxx.xx", wood: "...x..x." },
    melody: "5-.65.3.|1---....|4-.54.2.|7,---....|3-.23.5.|8---6-..|4-6-5-4-|2-......",
  },
  well: {
    bpm: 48, gain: 0.76, steps: 8, root: 48, mode: "lydian", lead: "glass", second: "flute", pad: "choir",
    chords: "1 2 1 2 6 4 2 1", comp: ["harp", "0123...."], bass: ["cello", "0-------"],
    drums: { tom: "x.......", drop: "...x..x." },
    melody: "5-------|4---6---|5---3---|2-------|8-----7-|6---4---|4---2---|1-------",
  },

  // ─── Verdant Arbor ─────────────────────────────────────────────────────────
  roots: {
    bpm: 100, gain: 0.72, steps: 8, root: 45, mode: "dorian", lead: "bassoon", second: "cello", pad: "cello",
    chords: "1 1 4 4 7 7 4 1", comp: ["kalimba", "0.12.1.2"], bass: ["bass", "0..0..0."],
    drums: { tom: "x..x..x.", shaker: "x.x.x.x.", wood: ".....x.x" },
    melody: "1-3-4-5-|5-4-3-1-|4-6-8-6-|6-4-----|7,-2-4-2-|4-2-7,---|4-3-2-3-|1-------",
  },
  lanterns: {
    bpm: 116, gain: 0.85, steps: 6, root: 55, mode: "major", lead: "glockenspiel", second: "flute", pad: "strings",
    chords: "1 3 4 1 6 2 5 1", comp: ["harp", "0-2-4-"], bass: ["pizzicato", "0....."],
    drums: { tamb: "..x.x.", tom: "x....." },
    melody: "3-5-8-|7---5-|6-4-6-|5-----|8-6-3-|4-6-2-|5-4-2-|1-----",
  },
  nests: { // Birds, all talking at once
    bpm: 138, gain: 0.87, steps: 8, root: 60, mode: "major", lead: "whistle", second: "musicbox", pad: "clarinet",
    chords: "1 1 4 5 1 6 2 5", comp: ["pizzicato", "0.1.2.1."], bass: ["pizzicato", "0...2..."],
    drums: { wood: "x..x..x.", shaker: "..x...x." },
    melody: "5.55..3.|5.55..8.|6.66..4.|5.42....|3.33..1.|3.35..6.|4.64.2.4|5-......",
  },
  paths: {
    bpm: 82, gain: 1.03, steps: 8, root: 57, mode: "dorian", lead: "guitar", second: "whistle", pad: "strings",
    chords: "1 7 4 1 3 7 4 5", comp: ["banjo", "0.212.12"], bass: ["bass", "0---2---"],
    drums: { hoof: "x.xx..x.", shaker: "..x...x." },
    melody: "1-1-5-4-|2-----7,-|1-3-4-6-|5-------|7-7-5-3-|4-2-7,-2-|4-3-2-1-|2-------",
  },
  letters: { // Goodbyes
    bpm: 70, gain: 0.9, steps: 6, root: 60, mode: "major", lead: "piano", second: "cello", pad: "strings",
    chords: "1 5 6 3 4 1 2 5", comp: ["harp", "012345"], bass: ["cello", "0-----"],
    drums: { shaker: "x..x.." },
    melody: "3---4-|5---2-|1---6,-|7,-----|6---5-|3-1-3-|4---3-|2-----",
  },

  // ─── Paper Isles ───────────────────────────────────────────────────────────
  rounds: { // A postman who whistles
    bpm: 120, gain: 0.94, steps: 8, root: 53, mode: "major", lead: "whistle", second: "accordion", pad: "strings", swing: 0.12,
    chords: "1 1 4 1 6 2 5 1", comp: ["banjo", "0.x.2.x."], bass: ["bass", "0---2---"],
    drums: { snare: "..x...x.", shaker: "x.xxx.xx" },
    melody: "1-3-5-35|6-5-3---|4-6-8-64|5-------|3-5-6-53|2-4-6-42|7,-2-5-42|1-..1...",
  },
  feud: { // Two people, never at the same time
    bpm: 144, gain: 1.4, steps: 6, root: 52, mode: "harmonic", lead: "harpsichord", second: "accordion", pad: "organ",
    chords: "1 5 1 5 4 1 5 1", comp: ["accordion", "0.x.x."], bass: ["bassoon", "0-...."],
    drums: { snare: "x.....", tamb: "..x.x." },
    melody: "1-3-5-|7,-2-5-|8.8.8.|7.7.7.|6-4-1-|5-3-1-|4-3-2-|1-....",
  },
  captains: { // For pulling on ropes
    bpm: 100, gain: 1.04, steps: 8, root: 50, mode: "dorian", lead: "accordion", second: "choir", pad: "choir",
    chords: "1 1 7 7 1 1 7 1", comp: ["guitar", "x..xx..x"], bass: ["bass", "0---2---"],
    drums: { tom: "x...x...", clap: "..x...x.", snare: "......xx" },
    melody: "5-555-55|5-1-3-5-|4-444-44|4-7,-2-4-|5-555-55|5-6-7-8-|7-5-4-2-|1-1-....",
  },
  clerks: { // After you. No, after you
    bpm: 96, gain: 1.09, steps: 6, root: 60, mode: "major", lead: "harpsichord", second: "clarinet", pad: "strings",
    chords: "1 5 5 1 4 1 5 1", comp: ["pizzicato", "0.1.2."], bass: ["cello", "0-..2-"],
    drums: { wood: "x...x.", tamb: "..x..." },
    melody: "5---8-|7-5-..|4---7-|5-3-..|6-8-6-|5-3-1-|2-4-7,-|1-....",
  },
  lastrope: {
    bpm: 74, gain: 1.03, steps: 8, root: 50, mode: "major", lead: "cello", second: "accordion", pad: "choir",
    chords: "1 6 4 5 1 3 4 5", comp: ["guitar", "01232321"], bass: ["bass", "0---0---"],
    drums: { tom: "x...x...", shaker: "..x...x." },
    melody: "5-5-5-6-|3---1---|4-4-6-4-|2-------|5-5-8-9-|7---5---|6-5-4-3-|2-------",
  },

  // ─── Salt Roads ────────────────────────────────────────────────────────────
  tolls: { // A goat that knows the way
    bpm: 108, steps: 8, root: 57, mode: "harmonic", lead: "lute", second: "clarinet", pad: "cello",
    chords: "1 1 5 5 4 1 5 1", comp: ["banjo", "0.2.1.2."], bass: ["bass", "0...2..."],
    drums: { tom: "x..x..x.", tamb: "..x...x.", hoof: "x.x.x.xx" },
    melody: "1.2.3-5-|4-3-2-1-|2.3.4-6-|5-4-2---|6.6.8-6-|5.5.3-1-|4-3-2-7,-|1-..1...",
  },
  gifts: { // A waltz for somebody who keeps handing you things
    bpm: 150, gain: 0.95, steps: 6, root: 53, mode: "major", lead: "clarinet", second: "musicbox", pad: "strings",
    chords: "1 1 4 4 5 5 1 5", comp: ["accordion", "0.x.x."], bass: ["pizzicato", "0....."],
    drums: { tom: "x.....", tamb: "..x.x." },
    melody: "3-4-5-|8---5-|6-5-6-|9---8-|7-6-5-|4---2-|3-5-3-|2-....",
  },
  sums: { // An abacus
    bpm: 118, gain: 0.7, steps: 8, root: 55, mode: "minor", lead: "marimba", second: "harpsichord", pad: "organ",
    chords: "1 4 7 3 6 4 5+ 1", comp: ["kalimba", "00221122"], bass: ["pizzicato", "0...0..."],
    drums: { wood: "x.x.x.x.", tick: "xxxxxxxx" },
    melody: "11335533|44668866|22447744|33557755|11336633|44668844|55224422|1---1...",
  },
  lastround: { // Quest 25: every road once, and then the door
    bpm: 128, gain: 0.8, steps: 8, root: 50, mode: "mixolydian", lead: "strings", second: "whistle", pad: "horn",
    chords: "1 1 7 7 4 4 7 1", comp: ["guitar", "x.xx.xx."], bass: ["bass", "0..0..2."],
    drums: { tom: "x..x..x.", clap: "....x...", tamb: "x.x.x.x." },
    melody: "1-3-5-8-|7-5-3---|2-4-7-9-|7-4-2---|4-6-8-9-|8-6-4---|7-5-4-2-|1-..5,-7,-",
  },

  // ─── Long Water ────────────────────────────────────────────────────────────
  geese: { // Somebody large on tiptoe
    bpm: 112, gain: 1.2, steps: 8, root: 48, mode: "major", lead: "bassoon", second: "pizzicato", pad: "clarinet", swing: 0.16,
    chords: "1 5 1 4 2 5 5 1", comp: ["pizzicato", "..x...x."], bass: ["pizzicato", "0...2..."],
    drums: { tom: "x...x...", wood: "..x...xx" },
    melody: "1.3.5.3.|2.4#.5...|1.3.5.8.|6-4-....|2.4.6.4.|5.7.9.7.|5.4.3.2.|1.5,.1...",
  },
  buckets: {
    bpm: 104, gain: 0.84, steps: 6, root: 55, mode: "major", lead: "kalimba", second: "accordion", pad: "strings",
    chords: "1 4 5 1 6 4 5 1", comp: ["marimba", "0.2.1."], bass: ["bass", "0--0--"],
    drums: { drop: "x..x.x", shaker: "x.xx.x", tom: "x....." },
    melody: "1-1-35|6--4--|5-5-42|3-----|6-6-86|4--6--|5-4-27,|1-....",
  },
  packing: {
    bpm: 134, gain: 0.93, steps: 8, root: 53, mode: "mixolydian", lead: "banjo", second: "bassoon", pad: "horn",
    chords: "1 1 7 7 4 4 7 1", comp: ["guitar", "0.x.2.x."], bass: ["bass", "0...2..."],
    drums: { snare: "..x...x.", tom: "x...x...", tamb: "xxxxxxxx" },
    melody: "1.345.31|5.345.8.|7.542.7,.|2-4-....|6.864.68|4.684.6.|7.542.7,.|1-..1...",
  },
  diaries: { // Two hands that never quite wrote the same day
    bpm: 68, gain: 0.97, steps: 8, root: 57, mode: "minor", lead: "piano", second: "clarinet", pad: "strings",
    chords: "1 6 3 7 4 1 6 5+", comp: ["harp", "0-1-2-1-"], bass: ["cello", "0-------"],
    drums: { tick: "x.x.x.x." },
    melody: "..5-8-7-|..5-3---|..3-7-5-|..4-2---|..6-8-6-|..5-3---|..1-3-4-|5-------",
  },
  oneword: {
    bpm: 60, gain: 0.85, steps: 6, root: 60, mode: "major", lead: "musicbox", second: "strings", pad: "glass",
    chords: "1 5 6 4 1 2 5 1", comp: ["piano", "012321"], bass: ["cello", "0-----"],
    drums: { tick: "x..x.." },
    melody: "5-----|7,---2-|3---5-|6-----|8---5-|4---6-|5---2-|3-----",
  },
};

/** Which tune belongs to which quest, by the number the player sees. */
export const QUEST_TUNES = [
  "stones", "pillars", "mist", "artillery", "siege", "army", "whispers", "circling", "arguing", "waiting", "well",
  "roots", "lanterns", "nests", "paths", "letters", "rounds", "feud", "clerks", "captains", "lastrope", "tolls",
  "gifts", "sums", "lastround", "geese", "buckets", "packing", "diaries", "oneword",
];

const NOTE = /([1-9])([#b]?)([',]*)|[-.x]/g;

/** One bar as [{ at, length, degree, sharp, octave }], measured in steps. */
export function readBar(text) {
  const notes = [];
  let at = 0;
  for (const [token, degree, accidental, octaves] of text.matchAll(NOTE)) {
    if (degree) {
      const octave = [...octaves].reduce((sum, mark) => sum + (mark === "'" ? 1 : -1), 0);
      notes.push({ at, length: 1, degree: Number(degree) - 1, sharp: { "#": 1, b: -1 }[accidental] ?? 0, octave });
    } else if (token === "-" && notes.length > 0) notes.at(-1).length++;
    at++;
  }
  return { notes, steps: at };
}

export function noteOf({ root, mode }, degree, octave = 0) {
  const scale = SCALES[mode];
  return root + scale[((degree % 7) + 7) % 7] + 12 * (octave + Math.floor(degree / 7));
}

/** The three notes of a chord. */
export function chordOf(tune, name) {
  const degree = parseInt(name, 10) - 1;
  const notes = [0, 2, 4].map((third) => noteOf(tune, degree + third));
  if (name.endsWith("+")) notes[1] = notes[0] + 4;
  return notes;
}
