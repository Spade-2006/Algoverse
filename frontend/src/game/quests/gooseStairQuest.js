import { STAGE_COUNT, createStair, explainMistake, fewestGeese, wayUp } from "../puzzles/gooseStair";
import * as lines from "./gooseStairDialogue";
import { rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";
import { WaterQuest, placesOf } from "./waterQuest";

const STEP = { widest: 92, rise: 17, ground: 14 };
const STAIR_WIDTH = 806;
const STONE = { edge: 0x22324c, fill: 0x8494b0, now: 0xffe08a, way: 0xffd75a };
const GEESE_IN_ROW = 4;

const PLAN = {
  number: 25,
  unlocks: "stepTableUnlocked",
  challengeId: "step-table",
  choice: "gooseStair",
  layer: "Goose Stair",
  grandmaster: "goose_grandmaster",
  ...placesOf(0),
  music: "geese",
  sound: "honk",
  panelColor: 0xbfe0ff,
  title: "THE GOOSE STAIR",
  subtitle: "do not wake the sergeant",
  prompt: "[E] Climb the stair",
  keys: { one: "1", two: "2" },
  roundName: "STAIR",
  lines,
  rules: { create: createStair, stageCount: STAGE_COUNT, explain: explainMistake },
};

/** A goose, asleep with its head on its back, or awake and offended. */
export const paintGoose = (isAwake) => (context) => {
  rects(context, [
    ["#22324c", 2, 13, 19, 10], ["#ffffff", 4, 13, 15, 8], ["#d5e0ee", 4, 18, 15, 3], ["#22324c", 0, 11, 5, 6], ["#ffffff", 2, 12, 4, 4],
    ["#e8872f", 8, 23, 3, 3], ["#e8872f", 14, 23, 3, 3],
  ]);
  if (isAwake) rects(context, [["#22324c", 14, 0, 9, 16], ["#ffffff", 16, 2, 5, 13], ["#22324c", 18, 4, 2, 2], ["#e8872f", 21, 5, 5, 3], ["#b85f18", 21, 8, 4, 2]]);
  else rects(context, [["#22324c", 10, 7, 11, 8], ["#ffffff", 12, 9, 7, 5], ["#22324c", 14, 11, 3, 1], ["#e8872f", 8, 11, 4, 2]]);
};

/** The Sergeant is a goose with a hat, and twice as large. */
function paintSergeant(context) {
  context.save();
  context.scale(2, 2);
  context.translate(0, 5);
  paintGoose(true)(context);
  context.restore();
  rects(context, [["#22324c", 24, 4, 26, 9], ["#8c3a2e", 27, 1, 20, 9], ["#e8c65a", 27, 8, 20, 3], ["#e8c65a", 35, 3, 4, 4]]);
}

/**
 * The Long Water, Quest 25: the way up a stair on which the fewest geese wake. Rules live in
 * puzzles/gooseStair.js; this draws the stair and the signs.
 */
export class GooseStairQuest extends WaterQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    super.createOwn();
    ensureTexture(this.scene, "goose-asleep", 26, 26, paintGoose(false));
    ensureTexture(this.scene, "goose-awake", 26, 26, paintGoose(true));
    this.sergeant = this.addFigure("sergeant", "goose-sergeant", 54, 62, paintSergeant);
  }

  // ─── Drawing ─────────────────────────────────────────────────────────────
  /** A short stair has wider steps, with larger geese. */
  stepWidth() {
    return Math.min(STEP.widest, STAIR_WIDTH / this.state.geese.length);
  }

  /** The middle of the top of a step. */
  stepAt(i) {
    const { view } = this.plan;
    const { geese } = this.state;
    return { x: view.x + (i - (geese.length - 1) / 2) * this.stepWidth(), y: this.floor() - STEP.ground - i * STEP.rise };
  }

  floor() {
    return this.plan.view.y + 146;
  }

  way() {
    return wayUp(this.state);
  }

  nameOf(i) {
    if (i === 0) return "the ground";
    return i === this.state.geese.length - 1 ? "the landing" : `step ${i}`;
  }

  drawBoard() {
    const { geese } = this.state;
    const now = this.now();
    const choices = this.choices();
    const width = this.stepWidth();
    const size = width / 100;
    geese.forEach((count, i) => {
      const { x, y } = this.stepAt(i);
      const [left, height] = [x - width / 2, this.floor() - y];
      const choice = choices.find(({ from }) => from === i);
      const isOnWay = this.isOnWay(i);
      this.planks.fillStyle(STONE.edge).fillRect(left - 2, y - 2, width + 4, height + 4);
      let color = STONE.fill;
      if (i === now) color = STONE.now;
      else if (isOnWay) color = STONE.way;
      this.planks.fillStyle(color).fillRect(left + 1, y, width - 2, height);
      this.planks.fillStyle(0xffffff).fillRect(left, y - 3, width, 6);
      if (count > 0) this.drawInk(x, y + 14, `${count}`, "15px");

      for (let goose = 0; goose < count; goose++) {
        const row = Math.floor(goose / GEESE_IN_ROW);
        const inRow = Math.min(GEESE_IN_ROW, count - row * GEESE_IN_ROW);
        this.addDrawing(x + ((goose % GEESE_IN_ROW) - (inRow - 1) / 2) * 23 * size, y - 1 - (13 + row * 21) * size, isOnWay ? "goose-awake" : "goose-asleep").setScale(size).setDepth(5 - row * 0.1);
      }
      this.drawSign(i, x, y - 16 - 48 * size, choice);
    });
  }

  /** The sign says how many geese wake up on the quietest way to this step. */
  drawSign(i, x, y, choice) {
    const isNow = i === this.now();
    const value = this.state.values[i];
    if (!isNow && (value === undefined || this.isSnowedUnder(i))) return;
    if (choice) this.marks.fillStyle(choice.color).fillRoundedRect(x - 25, y - 17, 50, 33, 6);
    this.marks.fillStyle(0x3a2413).fillRoundedRect(x - 20, y - 12, 40, 24, 4);
    this.marks.fillStyle(isNow ? 0xffe08a : 0xe2b27a).fillRoundedRect(x - 18, y - 10, 36, 20, 3);
    const text = this.drawInk(x, y, isNow ? "?" : `${value}`, "18px", "#3a2413");
    if (!isNow) this.pop(text, i);
  }

  sourceAt(x, y) {
    return this.choices().find(({ from }) => {
      const step = this.stepAt(from);
      return Math.abs(x - step.x) < this.stepWidth() / 2 && y > step.y - 78 && y < this.floor();
    })?.key;
  }

  // ─── The panel ───────────────────────────────────────────────────────────
  question() {
    const here = this.nameOf(this.now());
    return `${here[0].toUpperCase()}${here.slice(1)}: where do you come from?`;
  }

  labelOf({ key, from }) {
    return key === "one" ? `One stride, from ${this.nameOf(from)}` : `Two, from ${this.nameOf(from)}`;
  }

  answer() {
    return `Up, and only ${fewestGeese(this.state)} geese are awake`;
  }

  detail() {
    return `Steps ${this.way().slice(1, -1).reverse().join(", ")}`;
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    this.offerChat(feetX, feetY, this.sergeant, "[E] Honk", lines.SERGEANT, lines.SERGEANT_AFTER);
    return false;
  }
}
