import { STAGE_COUNT, bucketsUsed, canBeFilled, createJar, explainMistake, keyOf } from "../puzzles/exactJar";
import { wayBack } from "../puzzles/table";
import * as lines from "./exactJarDialogue";
import { rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";
import { CHOICES, WaterQuest, placesOf } from "./waterQuest";

const JAR = { step: 60, width: 46, height: 24, rise: 9 };
const BUCKET_STEP = 132;
const NONE = "none";

const PLAN = {
  number: 26,
  unlocks: "fewestCoinsUnlocked",
  challengeId: "fewest-coins",
  choice: "exactJar",
  layer: "Exact Jar",
  grandmaster: "jar_grandmaster",
  ...placesOf(1),
  path: "jar",
  music: "buckets",
  sound: { a: "pour", s: "pour", d: "pour", none: "mask" },
  panelColor: 0x7fc4e8,
  title: "THE EXACT JAR",
  subtitle: "not a drop over",
  prompt: "[E] Fill the jars",
  keys: { a: "a", s: "s", d: "d", none: "n" },
  roundName: "JAR",
  lines,
  rules: { create: createJar, stageCount: STAGE_COUNT, explain: explainMistake },
};

export function paintBucket(context) {
  const shape = (color, points) => {
    context.fillStyle = color;
    context.beginPath();
    points.forEach(([x, y], i) => context[i ? "lineTo" : "moveTo"](x, y));
    context.closePath();
    context.fill();
  };
  context.strokeStyle = "#3a2413";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(28, 18, 20, Math.PI, 0);
  context.stroke();
  shape("#3a2413", [[2, 14], [54, 14], [46, 56], [10, 56]]);
  shape("#b57d49", [[5, 17], [51, 17], [44, 53], [12, 53]]);
  shape("#d39c62", [[5, 17], [22, 17], [23, 53], [12, 53]]);
  rects(context, [["#7ec8ee", 7, 16, 42, 4], ["#5b616e", 7, 26, 42, 4], ["#5b616e", 10, 44, 36, 4]]);
}

/** The Cooper: a leather apron, a mallet, and a bucket for a hat. */
function paintCooper(context) {
  rects(context, [
    ["#22324c", 8, 32, 40, 32], ["#4d7a5a", 10, 34, 36, 28], ["#8a5a31", 17, 38, 22, 24], ["#a8713f", 17, 38, 22, 4], ["#22324c", 14, 62, 10, 6], ["#22324c", 32, 62, 10, 6],
    ["#22324c", 14, 12, 28, 22], ["#e8b48a", 16, 14, 24, 18], ["#22324c", 21, 20, 3, 3], ["#22324c", 32, 20, 3, 3], ["#c9862f", 18, 25, 20, 7], ["#22324c", 24, 27, 8, 2],
    ["#3a2413", 12, 0, 32, 15], ["#b57d49", 14, 2, 28, 11], ["#5b616e", 14, 9, 28, 2],
    ["#22324c", 46, 38, 8, 14], ["#e8b48a", 47, 40, 5, 10], ["#3a2413", 48, 26, 4, 30], ["#6b4322", 43, 20, 15, 10],
  ]);
}

/**
 * The Long Water, Quest 26: fill a jar to the brim with the fewest buckets, by way of all the
 * smaller jars. Rules live in puzzles/exactJar.js; this draws the jars and the buckets.
 */
export class ExactJarQuest extends WaterQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    super.createOwn();
    ensureTexture(this.scene, "bucket", 56, 58, paintBucket);
    this.cooper = this.addFigure("cooper", "cooper", 58, 68, paintCooper);
  }

  // ─── Drawing ─────────────────────────────────────────────────────────────
  /** The middle of the foot of a jar. */
  jarAt(amount) {
    const { view } = this.plan;
    return { x: view.x + (amount - this.state.jar / 2) * JAR.step, y: view.y + 112, height: JAR.height + amount * JAR.rise };
  }

  /** The middle of a bucket. After the last one comes the label for a jar that can't be filled. */
  bucketAt(i) {
    const { view } = this.plan;
    return { x: view.x + (i - this.state.sizes.length / 2) * BUCKET_STEP, y: view.y - 116 };
  }

  way() {
    return wayBack(this.state, this.state.jar);
  }

  drawBoard() {
    const { view } = this.plan;
    const { jar, sizes } = this.state;
    const now = this.now();
    this.drawPanelOnIce(view.x, view.y - 8, (jar + 1) * JAR.step + 16, 308);
    this.planks.fillStyle(0x6b4322).fillRect(view.x - (jar + 1) * JAR.step / 2, view.y + 112, (jar + 1) * JAR.step, 7);
    for (let amount = 0; amount <= jar; amount++) this.drawJar(amount);

    sizes.forEach((size, i) => {
      const { x, y } = this.bucketAt(i);
      const isTooLarge = now !== null && size > now;
      if (this.isActive && !isTooLarge) this.marks.lineStyle(4, CHOICES[i]).strokeRoundedRect(x - 34, y - 33, 68, 66, 8);
      this.addDrawing(x, y, "bucket").setAlpha(isTooLarge ? 0.3 : 1);
      this.drawText(x, y + 9, `${size}`, "22px");
    });
    const { x, y } = this.bucketAt(sizes.length);
    this.marks.fillStyle(0x22324c).fillRoundedRect(x - 43, y - 25, 86, 50, 6);
    this.marks.fillStyle(0xf4f8fd).fillRoundedRect(x - 40, y - 22, 80, 44, 5);
    this.drawInk(x, y, "can't be\nfilled", "14px");
  }

  drawJar(amount) {
    const { x, y, height } = this.jarAt(amount);
    const choice = this.choices().find(({ from }) => from === amount);
    const isNow = amount === this.now();
    const value = this.state.values[amount];
    const isWritten = value !== undefined;
    const isFull = isWritten && canBeFilled(this.state, amount) && amount > 0;
    const isSnowed = this.isSnowedUnder(amount);
    const { marks } = this;
    const box = (color, grow) => marks.fillStyle(color).fillRoundedRect(x - JAR.width / 2 - grow, y - height - grow, JAR.width + 2 * grow, height + grow, 6);
    if (choice) box(choice.color, 6);
    let edge = 0xcfe6f7;
    if (isNow) edge = 0xffe08a;
    else if (this.isOnWay(amount)) edge = 0xffd75a;
    box(0x22324c, 3);
    box(edge, 1);
    marks.fillStyle(isNow ? 0x8a7a3a : 0x2c4260).fillRoundedRect(x - JAR.width / 2 + 3, y - height + 3, JAR.width - 6, height - 5, 4);
    if (isFull && !isSnowed) marks.fillStyle(0x58b4e4).fillRoundedRect(x - JAR.width / 2 + 3, y - height + 4, JAR.width - 6, height - 6, 4);
    if (isWritten && isSnowed) marks.fillStyle(0xe6eef7).fillRoundedRect(x - JAR.width / 2 + 3, y - height + 4, JAR.width - 6, height - 6, 4);

    this.drawText(x, y + 18, `${amount}`, "13px", isNow ? "#ffe08a" : "#cfe0f2");
    let text = "";
    if (isNow) text = "?";
    else if (isWritten && !isSnowed) text = canBeFilled(this.state, amount) ? `${value}` : "✕";
    if (!text) return;
    this.drawText(x, y - height / 2, text, "20px", text === "✕" ? "#ff9d8a" : "#ffffff");
    if (!isNow) this.pop(this.drawn.at(-1), amount);
  }

  /** A bucket, the label, or the jar that a bucket leaves behind. */
  sourceAt(x, y) {
    if (this.now() === null) return null;
    const { sizes } = this.state;
    for (let i = 0; i <= sizes.length; i++) {
      const place = this.bucketAt(i);
      if (Math.abs(x - place.x) < 40 && Math.abs(y - place.y) < 34) return i === sizes.length ? NONE : keyOf(i);
    }
    return this.choices().find(({ from }) => {
      if (from === null) return false;
      const jar = this.jarAt(from);
      return Math.abs(x - jar.x) < JAR.step / 2 && y > jar.y - jar.height - 8 && y < jar.y + 26;
    })?.key;
  }

  // ─── The panel ───────────────────────────────────────────────────────────
  question() {
    return `A jar of ${this.now()}: which bucket was the last one?`;
  }

  labelOf({ key, size }) {
    return key === NONE ? "It can't be filled" : `The ${size}`;
  }

  answer() {
    const used = bucketsUsed(this.state);
    return `To the brim with ${used.length} buckets`;
  }

  detail() {
    return bucketsUsed(this.state).sort((a, b) => b - a).join(" + ");
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    this.offerChat(feetX, feetY, this.cooper, "[E] Ask about a bucket", lines.COOPER, lines.COOPER_AFTER);
    return false;
  }
}
