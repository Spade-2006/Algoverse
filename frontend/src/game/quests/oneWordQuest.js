import { STAGE_COUNT, changesOf, createWords, explainMistake, fewestChanges, isSameLetter, meaningOf, nameOf, stageAfterLoss } from "../puzzles/oneWord";
import { wayBack } from "../puzzles/table";
import { paintBucket } from "./exactJarQuest";
import * as lines from "./oneWordDialogue";
import { WaterQuest, placesOf } from "./waterQuest";

const CHANGES = {
  keep: ({ letter }) => `keep ${letter}`,
  turn: ({ letter, into }) => `${letter} into ${into}`,
  cross: ({ letter }) => `cross out ${letter}`,
  put: ({ letter }) => `put in ${letter}`,
};

const PLAN = {
  number: 29,
  unlocks: "editDistanceUnlocked",
  challengeId: "edit-distance",
  choice: "oneWord",
  layer: "One Word",
  grandmaster: "word_grandmaster",
  ...placesOf(4),
  path: "word",
  music: "oneword",
  sound: "scribble",
  panelColor: 0xffe08a,
  title: "ONE WORD",
  subtitle: "it should be the right one",
  prompt: "[E] Change the word",
  keys: { above: "u", left: "l", both: "t" },
  roundName: "WORD",
  lines,
  rules: { create: createWords, stageCount: STAGE_COUNT, explain: explainMistake, stageAfterLoss },
};

/**
 * The Long Water, Quest 29: turn one word into another with the fewest changes. Rules live in
 * puzzles/oneWord.js; this draws the table and reads the keys.
 */
export class OneWordQuest extends WaterQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    super.createOwn();
    this.bucket = this.addFigure("bucket", "bucket", 56, 58, paintBucket);
  }

  /** Down again, to the house with the smoke. */
  afterAwake() {
    this.bucket.image.setVisible(false);
    this.scene.goDown();
  }

  way() {
    const { from, to } = this.state;
    return wayBack(this.state, nameOf(from.length, to.length));
  }

  // ─── Drawing ─────────────────────────────────────────────────────────────
  grid() {
    const { from, to } = this.state;
    return { rows: from.length + 1, columns: to.length + 1, cell: 84, header: 110 };
  }

  drawName(row, column, { x, y }, isNow) {
    const [word, i] = row < 0 ? [this.state.to, column] : [this.state.from, row];
    if (i === 0) this.drawText(x, y, "—", "17px", "#cfe0f2");
    else this.drawText(x, y, word[i - 1], "27px", isNow ? "#ffe08a" : "#ffffff");
  }

  // ─── The panel ───────────────────────────────────────────────────────────
  question() {
    const { from, to } = this.state;
    const [row, column] = this.now().split(",").map(Number);
    return `From ${from.slice(0, row)} to ${to.slice(0, column)}`;
  }

  labelOf({ key }) {
    const text = meaningOf(this.state, key, this.now());
    const cost = key === "both" && isSameLetter(this.state, this.now()) ? "" : ", 1 more";
    return `${text[0].toUpperCase()}${text.slice(1)}${cost}`;
  }

  answer() {
    const { from, to } = this.state;
    return `${from} becomes ${to} in ${fewestChanges(this.state)} changes`;
  }

  detail() {
    return changesOf(this.state).map((change) => CHANGES[change.kind](change)).join(", ");
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    if (!this.isSolved && this.isNear(feetX, feetY, this.bucket)) this.offer("[E] Look at the bucket", () => this.scene.startDialogue(lines.BUCKET));
    return false;
  }
}
