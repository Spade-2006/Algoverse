import {
  STAGE_COUNT, createTable, explainMistake, finished, look, openNext, partsOf, write,
} from "../puzzles/tableOfTowns";
import * as lines from "./tableOfTownsDialogue";
import { IslesQuest, LAGOON, paintFog, rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";

const WALL = { width: 760, height: 404, bottom: 694 };
const CELL = { width: 66, height: 44, header: 92, top: 34 };
const TABLE_MIDDLE = { x: 0, y: 12 }; // from the middle of the view
const STEPS = {
  arrowup: [-1, 0], arrowdown: [1, 0], arrowleft: [0, -1], arrowright: [0, 1], w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1],
};
const PAPER = { plain: 0xf4ead0, gap: 0xb9ab8c, itself: 0xcfc2a2, open: 0xffe08a, news: 0xa9e08a, gold: 0xffd75a };
const PART = 0xd9701f;     // the two prices that are added
const LOOKED_AT = 0x1f9bb0;

const PLAN = {
  number: 23,
  unlocks: "graphFloydWarshallUnlocked",
  challengeId: "graph-floyd-warshall",
  choice: "tableOfTowns",
  layer: "Table of Towns",
  grandmaster: "table_grandmaster",
  view: { x: 2336, y: 496 },
  heroSpot: { x: 2336, y: 776 },
  region: { left: 1920, right: 2816, top: 124, bottom: 904 },
  music: "sums",
  panelColor: 0xe0b85a,
  title: "THE TABLE OF TOWNS",
  subtitle: "do not say a number",
  prompt: "[E] Fill in the wall",
  lines,
  rules: { create: createTable, stageCount: STAGE_COUNT, explain: explainMistake },
};

/** All that is left of the counting house: one wall, with the sum of the Generous Road on it. */
function paintWall(context) {
  const { width, height } = WALL;
  const top = (x) => 14 + [0, 10, 4, 22, 8, 30, 12, 2][Math.floor(x / 38) % 8] + (x < 76 || x > width - 76 ? 26 : 0);
  for (let x = 0; x < width; x += 38) rects(context, [["#3a2210", x, top(x), 38, height - top(x)]]);
  for (let x = 0; x < width; x += 38) rects(context, [["#c4915a", x + (x === 0 ? 4 : 0), top(x) + 4, x === 0 || x + 38 >= width ? 34 : 38, height - top(x) - 8], ["#e2b47c", x + 4, top(x) + 4, 30, 5]]);
  // Bricks where the other walls were taken away
  for (let y = 60; y < height - 20; y += 18) {
    const shift = (y / 18) % 2 < 1 ? 0 : 9;
    rects(context, [["#8f5c30", 4, y, 20 + shift, 3], ["#8f5c30", width - 24 - shift, y, 20 + shift, 3], ["#a86f3a", 6, y + 5, 14 + shift, 9], ["#a86f3a", width - 20 - shift, y + 5, 14 + shift, 9]]);
  }
  // Whitewash, and the sum
  rects(context, [["#8a6238", 44, 52, width - 88, height - 74], ["#efe3c6", 48, 56, width - 96, height - 82], ["#d9caa6", 48, height - 34, width - 96, 8]]);
  context.font = "bold 13px Consolas, monospace";
  context.fillStyle = "rgba(120, 96, 60, 0.42)";
  for (let y = 78, i = 0; y < height - 34; y += 19, i++) context.fillText("+ 2 ".repeat(24).slice(i % 4, 88 + (i % 4)), 58, y);
  rects(context, [["#3a2210", 0, height - 8, width, 8]]);
}

/** A desk under paper, with an abacus. */
function paintDesk(context) {
  rects(context, [
    ["#2b1a0d", 0, 28, 104, 38], ["#8a5a31", 3, 31, 98, 9], ["#a8713f", 3, 31, 98, 3], ["#6b4322", 6, 42, 92, 21], ["#2b1a0d", 50, 42, 3, 21], ["#e8c65a", 40, 50, 5, 4], ["#e8c65a", 58, 50, 5, 4],
    // Paper, a great deal of it
    ["#2b1a0d", 4, 6, 26, 24], ["#f4ead0", 6, 8, 22, 21], ["#cbbc94", 6, 13, 22, 1], ["#cbbc94", 6, 18, 22, 1], ["#cbbc94", 6, 23, 22, 1],
    // The abacus
    ["#2b1a0d", 70, 4, 30, 27], ["#a8713f", 72, 6, 26, 23], ["#3a2210", 75, 9, 20, 17], ["#d8caa4", 75, 12, 20, 1], ["#d8caa4", 75, 17, 20, 1], ["#d8caa4", 75, 22, 20, 1],
    ["#b03a2e", 77, 10, 4, 5], ["#b03a2e", 82, 10, 4, 5], ["#7fb4d9", 88, 15, 4, 5], ["#7fb4d9", 77, 15, 4, 5], ["#e8c65a", 83, 20, 4, 5], ["#e8c65a", 90, 20, 4, 5],
  ]);
}

/** The Accountant: a green eyeshade, round glasses, and a pencil behind each ear. */
function paintAccountant(context) {
  rects(context, [
    ["#2b1a0d", 6, 30, 40, 34], ["#4a5568", 8, 32, 36, 32], ["#f4ead0", 21, 32, 10, 20], ["#a23b2e", 24, 34, 4, 14], ["#2b1a0d", 2, 36, 8, 20], ["#5d6a80", 4, 38, 5, 16], ["#2b1a0d", 42, 36, 8, 20], ["#5d6a80", 43, 38, 5, 16],
    ["#2b1a0d", 12, 8, 28, 24], ["#e8b48a", 14, 10, 24, 20], ["#d8d4cc", 14, 6, 24, 5], ["#2b1a0d", 9, 10, 34, 6], ["#3f8a55", 11, 11, 30, 4], ["#8fd0a0", 13, 11, 12, 1],
    ["#2b1a0d", 15, 17, 9, 8], ["#ffffff", 17, 19, 5, 4], ["#2b1a0d", 28, 17, 9, 8], ["#ffffff", 30, 19, 5, 4], ["#2b1a0d", 24, 20, 4, 2], ["#2b1a0d", 19, 20, 2, 3], ["#2b1a0d", 32, 20, 2, 3], ["#2b1a0d", 23, 27, 6, 1],
    ["#2b1a0d", 5, 12, 10, 4], ["#f2c53d", 5, 13, 9, 2], ["#2b1a0d", 37, 12, 10, 4], ["#f2c53d", 38, 13, 9, 2],
  ]);
}

function paintNote(context) {
  rects(context, [["#2b1a0d", 0, 0, 24, 18], ["#fffaf0", 2, 2, 20, 14], ["#8a7a55", 5, 5, 14, 1], ["#8a7a55", 5, 8, 10, 1], ["#8a7a55", 5, 11, 12, 1]]);
}

function paintCandle(context) {
  rects(context, [
    ["#2b1a0d", 4, 38, 28, 8], ["#e8c65a", 6, 40, 24, 4], ["#2b1a0d", 11, 18, 14, 22], ["#fffaf0", 13, 20, 10, 18], ["#d8caa4", 20, 20, 3, 18],
    ["#e0672a", 14, 6, 8, 12], ["#ffd35a", 15, 8, 6, 9], ["#fff6cf", 17, 11, 2, 5],
  ]);
}

/**
 * The Salt Roads, Quest 23: the price from every town to every other. The towns are opened in
 * turn, and whatever is cheaper through the open one is written down. Rules live in
 * puzzles/tableOfTowns.js; this draws the wall and reads the keys.
 */
export class TableOfTownsQuest extends IslesQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    const { scene } = this;
    const { view } = this.plan;
    ensureTexture(scene, "counting-wall", WALL.width, WALL.height, paintWall);
    ensureTexture(scene, "counting-desk", 104, 66, paintDesk);
    ensureTexture(scene, "accountant", 52, 66, paintAccountant);
    ensureTexture(scene, "desk-note", 24, 18, paintNote);
    ensureTexture(scene, "short-candle", 36, 46, paintCandle);
    ensureTexture(scene, "nightfall", LAGOON.width / 2, LAGOON.height / 2, paintFog("#1a1218"));
    this.fog.setTexture("nightfall");
    if (this.isDelivered) this.state = finished(this.state); // the wall stays full

    scene.add.image(view.x, WALL.bottom, "counting-wall").setOrigin(0.5, 1).setDepth(1);
    this.addBlock(view.x, WALL.bottom - 14, WALL.width, 28);

    const { x, y } = this.objects.find((o) => o.name === "accountant");
    this.desk = { x, y: y + 14 };
    this.accountant = scene.add.image(x + 2, y - 26, "accountant").setOrigin(0.5, 1).setDepth(y - 1).setVisible(!this.isSolved);
    scene.add.image(x, y, "counting-desk").setOrigin(0.5, 1).setDepth(y);
    this.note = scene.add.image(x, y - 38, "desk-note").setDepth(y + 1).setVisible(this.isSolved);
    this.addBlock(x, y - 14, 100, 26);
    this.chatLine = 0;
  }

  open(isAlreadyOpen) {
    super.open();
    this.scene.openGate("table", isAlreadyOpen);
  }

  // ─── Drawing the wall ────────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, isles, at, row, column, hasNoName } = this.state;
    const nameOf = (i) => isles[i].name;
    const title = `WALL ${stage + 1} OF ${STAGE_COUNT}     TOWN ${at + 1} OF ${isles.length} IS OPEN: ${nameOf(at)}`;
    if (phase === "lost") return [title, "...", ""];
    if (phase === "done") {
      if (hasNoName) return [title, "The last column was right all along", "Nothing goes through the town without a name"];
      return [title, "The wall is full", "Every town was opened once"];
    }
    const pair = row === column ? `${nameOf(row)} to itself` : `${nameOf(row)} to ${nameOf(column)}`;
    const help = at === isles.length - 1 ? "Close the last town" : "Open the next town";
    return [title, `${pair}, through ${nameOf(at)}?`, `[Arrows] Look   [F] Write it down   [N] ${help}   [Q] Leave`];
  }

  /** The middle of a price on the wall. Row or column -1 is where the names are. */
  cellAt(row, column) {
    const { view } = this.plan;
    const count = this.state.isles.length;
    const left = view.x + TABLE_MIDDLE.x - (CELL.header + count * CELL.width) / 2;
    const top = view.y + TABLE_MIDDLE.y - (CELL.top + count * CELL.height) / 2;
    return {
      x: column < 0 ? left + CELL.header / 2 : left + CELL.header + (column + 0.5) * CELL.width,
      y: row < 0 ? top + CELL.top / 2 : top + CELL.top + (row + 0.5) * CELL.height,
    };
  }

  colorOf(row, column) {
    const { table, at, written, phase, hasNoName, isles } = this.state;
    if (phase === "done" && hasNoName && column === isles.length - 1 && row !== column) return PAPER.gold;
    if (this.isActive && written.some(([a, b]) => a === row && b === column)) return PAPER.news;
    if (this.isActive && phase !== "done" && (row === at || column === at)) return PAPER.open;
    if (row === column) return PAPER.itself;
    return table[row][column] === null ? PAPER.gap : PAPER.plain;
  }

  /** Here a town is not an island: it has a row and a column. */
  drawIsle(i) {
    const { state, isActive } = this;
    const { isles, table, at, phase } = state;
    const isLooking = isActive && phase !== "done";
    const color = isLooking && i === at ? "#ffd75a" : "#ffffff";
    for (const { x, y } of [this.cellAt(i, -1), this.cellAt(-1, i)]) this.drawText(x, y, isles[i].name, "17px", color);

    table[i].forEach((price, column) => {
      const isLookedAt = isLooking && i === state.row && column === state.column;
      if (this.isFoggy() && i !== at && column !== at && !isLookedAt) return; // too far from the candle
      const { x, y } = this.cellAt(i, column);
      const [width, height] = [CELL.width - 6, CELL.height - 6];
      this.marks.fillStyle(0x3a2210).fillRoundedRect(x - width / 2 - 2, y - height / 2 - 2, width + 4, height + 4, 5);
      this.marks.fillStyle(this.colorOf(i, column)).fillRoundedRect(x - width / 2, y - height / 2, width, height, 4);
      if (price !== null) this.drawPrice(x, y, `${price}`);
    });
  }

  drawPrice(x, y, text) {
    this.drawn.push(this.addNumber(x, y, "22px").setText(text).setColor("#3a2210").setStroke("#f4ead0", 0).setDepth(6));
  }

  /** The table lies on dark wood, and frames show where the hero looks and what has to be added. */
  drawBridges() {
    const { row, column, at, phase, isles } = this.state;
    const [first, last] = [this.cellAt(-1, -1), this.cellAt(isles.length - 1, isles.length - 1)];
    const [left, top] = [first.x - CELL.header / 2 - 8, first.y - CELL.top / 2 - 6];
    const [right, bottom] = [last.x + CELL.width / 2 + 6, last.y + CELL.height / 2 + 6];
    this.planks.fillStyle(0x2b1a0d).fillRoundedRect(left - 4, top - 4, right - left + 8, bottom - top + 8, 9);
    this.planks.fillStyle(0x6b4322).fillRoundedRect(left, top, right - left, bottom - top, 6);
    if (!this.isActive || phase === "done") return;

    const frame = (place, color, width) => {
      const { x, y } = this.cellAt(...place);
      this.planks.fillStyle(color).fillRoundedRect(x - CELL.width / 2 - width + 1, y - CELL.height / 2 - width + 1, CELL.width + 2 * width - 2, CELL.height + 2 * width - 2, 6);
    };
    if (new Set([row, column, at]).size === 3 && partsOf(this.state, row, column)) {
      frame([row, at], PART, 2);
      frame([at, column], PART, 2);
    }
    frame([row, column], LOOKED_AT, 4);
  }

  /** The names can always be read. How much of the table can be seen is up to drawIsle. */
  isInSight() {
    return true;
  }

  drawQuay() {
    if (!this.isFoggy()) return;
    const { x, y } = this.cellAt(-1, -1);
    this.addDrawing(x - CELL.header / 2 - 40, y + 30, "short-candle").setDepth(6);
  }

  /** Nothing travels here. */
  placeBoat() {}

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    if (STEPS[key]) return { after: look(state, ...STEPS[key]), sound: "tick" };
    if (key === "f") return { after: write(state), sound: "chalk" };
    if (key === "n") return { after: openNext(state), sound: "door" };
    return null;
  }

  /** A click on a price looks at it. */
  handleClick(x, y) {
    const { row, column, isles, phase } = this.state;
    if (this.isBusy() || phase !== "looking") return;
    const first = this.cellAt(0, 0);
    const place = [Math.round((y - first.y) / CELL.height), Math.round((x - first.x) / CELL.width)];
    if (place.every((i) => i >= 0 && i < isles.length)) this.show(look(this.state, place[0] - row, place[1] - column), "tick");
  }

  sail(after) {
    this.show(after, "door");
  }

  /** The Accountant goes home. */
  afterAwake() {
    this.note.setVisible(true);
    this.scene.tweens.add({ targets: this.accountant, x: this.accountant.x + 46, alpha: 0, duration: 1400, onComplete: () => this.accountant.setVisible(false) });
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    if (this.isNear(feetX, feetY, this.desk)) {
      if (this.isSolved) this.offer("[E] Read the note", () => this.scene.startDialogue(lines.ACCOUNTANT_AFTER));
      else this.offer("[E] Talk to the Accountant", () => this.scene.startDialogue(lines.ACCOUNTANT[this.chatLine++ % lines.ACCOUNTANT.length]));
    }
    return false;
  }
}
