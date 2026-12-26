import {
  STAGE_COUNT, bestPackOf, closePack, createPack, explainMistake, nameOf, packed, toggle, weightOf, worthOf,
} from "../puzzles/rucksack";
import { wayBack } from "../puzzles/table";
import { audio } from "../audio/audioManager";
import { rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";
import * as lines from "./rucksackDialogue";
import { WaterQuest, placesOf } from "./waterQuest";

const CARD = { width: 124, height: 104, step: 138 };
const SHELF = -110; // from the middle of the view
const SACK = 62;

const PLAN = {
  number: 27,
  unlocks: "knapsackUnlocked",
  challengeId: "knapsack",
  choice: "rucksack",
  layer: "Rucksack",
  grandmaster: "sack_grandmaster",
  ...placesOf(2),
  path: "sack",
  music: "packing",
  sound: { leave: "hush", take: "cloth" },
  panelColor: 0xe0a86a,
  title: "THE RUCKSACK",
  subtitle: "ask Maybe",
  prompt: "[E] Pack the rucksack",
  keys: { leave: "l", take: "t" },
  roundName: "RUCKSACK",
  lines,
  rules: { create: createPack, stageCount: STAGE_COUNT, explain: explainMistake },
};

const INK = "#22324c";
/** Each of the things, on 32 by 32 pixels. */
const THINGS = {
  Kettle: [[INK, 7, 10, 18, 17], ["#8b98ac", 9, 12, 14, 13], ["#c3cddb", 9, 12, 5, 13], [INK, 11, 6, 10, 5], ["#8b98ac", 13, 8, 6, 3], [INK, 24, 13, 6, 5], ["#8b98ac", 24, 15, 4, 2], [INK, 2, 12, 6, 3], [INK, 2, 12, 3, 11]],
  Blanket: [[INK, 3, 8, 26, 18], ["#b03a2e", 5, 10, 22, 14], ["#f2c53d", 5, 13, 22, 2], ["#f2c53d", 5, 19, 22, 2], ["#7a241b", 24, 10, 3, 14]],
  Tea: [[INK, 7, 5, 18, 23], ["#4d7a5a", 9, 7, 14, 19], ["#f4ead0", 11, 12, 10, 8], ["#8a5a31", 14, 14, 4, 4], ["#2f5a3c", 9, 7, 14, 3]],
  Duck: [[INK, 5, 14, 21, 13], ["#9aa4b2", 7, 16, 17, 9], [INK, 15, 4, 12, 12], ["#9aa4b2", 17, 6, 8, 9], ["#c4ccd6", 7, 16, 10, 3], [INK, 21, 8, 2, 2], [INK, 26, 9, 5, 4], ["#c4ccd6", 26, 10, 3, 2]],
  Biscuits: [[INK, 4, 12, 14, 14], ["#d9a35a", 6, 14, 10, 10], [INK, 14, 7, 14, 14], ["#e2b27a", 16, 9, 10, 10], ["#6b4322", 18, 11, 2, 2], ["#6b4322", 22, 14, 2, 2], ["#6b4322", 8, 17, 2, 2], ["#6b4322", 12, 20, 2, 2]],
  Lamp: [[INK, 9, 8, 14, 19], ["#ffd35a", 11, 11, 10, 12], ["#fff6cf", 14, 14, 4, 6], ["#5b616e", 11, 9, 10, 2], ["#5b616e", 11, 23, 10, 2], [INK, 12, 3, 8, 3], [INK, 11, 4, 2, 5], [INK, 19, 4, 2, 5]],
  Soap: [[INK, 5, 14, 22, 12], ["#f2b7d0", 7, 16, 18, 8], ["#ffffff", 7, 16, 18, 2], ["#bfe2fb", 8, 6, 5, 5], ["#bfe2fb", 16, 9, 4, 4], ["#bfe2fb", 21, 4, 6, 6]],
  Cheese: [[INK, 3, 10, 26, 16], ["#f2c53d", 5, 12, 22, 12], ["#ffe08a", 5, 12, 22, 3], ["#c98d1a", 9, 17, 4, 4], ["#c98d1a", 18, 19, 3, 3], ["#c98d1a", 22, 15, 3, 3]],
  Socks: [[INK, 5, 5, 10, 18], [INK, 5, 17, 14, 9], ["#5a8a9f", 7, 7, 6, 14], ["#5a8a9f", 7, 18, 10, 6], ["#ffffff", 7, 10, 6, 2], [INK, 18, 5, 9, 16], ["#c4574a", 20, 7, 5, 12], ["#ffffff", 20, 10, 5, 2]],
  Umbrella: [[INK, 3, 8, 26, 9], ["#4f5fb0", 5, 9, 22, 6], [INK, 9, 4, 14, 6], ["#4f5fb0", 11, 6, 10, 5], [INK, 15, 15, 3, 13], [INK, 11, 26, 7, 3], ["#8a9ae0", 9, 9, 4, 6]],
};
const paintThing = (name) => (context) => rects(context, THINGS[name]);
const textureOf = (name) => `thing-${name.toLowerCase()}`;

/** Everything somebody might want to take up a mountain. */
function paintHeap(context) {
  const put = (name, x, y, scale) => {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    paintThing(name)(context);
    context.restore();
  };
  put("Umbrella", 30, 0, 1.5);
  put("Blanket", 2, 28, 1.6);
  put("Kettle", 62, 26, 1.7);
  put("Cheese", 36, 40, 1.3);
  put("Duck", 84, 44, 1.1);
}

/**
 * The Long Water, Quest 27: the best things for a mule with a limit. First by hand, and then with
 * a row for each thing. Rules live in puzzles/rucksack.js; this draws them and reads the keys.
 */
export class RucksackQuest extends WaterQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    super.createOwn();
    Object.keys(THINGS).forEach((name) => ensureTexture(this.scene, textureOf(name), 32, 32, paintThing(name)));
    this.heap = this.addFigure("mule", "things-heap", 122, 84, paintHeap);
  }

  afterAwake() {
    this.scene.placeMule(true);
  }

  way() {
    const { things, limit } = this.state;
    return wayBack(this.state, nameOf(things.length, limit));
  }

  // ─── Drawing ─────────────────────────────────────────────────────────────
  grid() {
    const { things, limit } = this.state;
    return { rows: things.length + 1, columns: limit + 1, cell: 62, header: 236 };
  }

  drawName(row, column, { x, y }, isNow) {
    const color = isNow ? "#ffe08a" : "#ffffff";
    if (row < 0) {
      this.drawText(x, y, `${column}`, "17px", color);
      if (column === 0) this.drawText(x - 98, y, "LIMIT", "13px", "#cfe0f2");
      return;
    }
    if (row === 0) {
      this.drawText(x, y, "Nothing yet", "15px", color);
      return;
    }
    const { name, weight, worth } = this.state.things[row - 1];
    this.addDrawing(x - 94, y, textureOf(name));
    this.drawText(x + 20, y - 8, name, "15px", color);
    this.drawText(x + 20, y + 10, `weight ${weight}   worth ${worth}`, "12px", "#cfe0f2");
  }

  drawBoard() {
    if (!this.state.isByHand) {
      super.drawBoard();
      return;
    }
    const { view } = this.plan;
    const { things, chosen, limit, phase } = this.state;
    this.drawPanelOnIce(view.x, view.y - 8, things.length * CARD.step + 20, 330);
    // The rucksack, and how full it is
    const width = things.length * CARD.step;
    this.marks.fillStyle(0x3a2413).fillRoundedRect(view.x - width / 2, view.y + SACK - 62, width, 142, 14);
    this.marks.fillStyle(phase === "done" ? 0xc98a1a : 0x8a5a31).fillRoundedRect(view.x - width / 2 + 4, view.y + SACK - 58, width - 8, 134, 12);
    for (let i = 0; i < limit; i++) {
      this.marks.fillStyle(i < weightOf(this.state) ? 0xffd75a : 0x5c3a1c).fillRect(view.x - width / 2 + 18 + (i * (width - 36)) / limit, view.y + SACK + 58, (width - 36) / limit - 4, 9);
    }
    things.forEach(({ name, weight, worth }, i) => {
      const { x, y } = this.cardAt(i);
      this.marks.fillStyle(0x22324c).fillRoundedRect(x - CARD.width / 2, y - CARD.height / 2, CARD.width, CARD.height, 8);
      this.marks.fillStyle(chosen[i] ? 0xfff3cf : 0xf4f8fd).fillRoundedRect(x - CARD.width / 2 + 3, y - CARD.height / 2 + 3, CARD.width - 6, CARD.height - 6, 6);
      this.addDrawing(x, y - 27, textureOf(name)).setScale(1.2);
      this.drawInk(x, y + 4, `${i + 1}  ${name}`, "14px");
      this.drawInk(x, y + 22, `weight ${weight}`, "13px", "#8c3a2e");
      this.drawInk(x, y + 38, `worth ${worth}`, "13px", "#2f6a3c");
    });
  }

  /** On the shelf, or in the rucksack. */
  cardAt(i) {
    const { view } = this.plan;
    const { things, chosen } = this.state;
    return { x: view.x + (i - (things.length - 1) / 2) * CARD.step, y: view.y + (chosen[i] ? SACK - 2 : SHELF) };
  }

  // ─── The panel ───────────────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, isByHand, limit, things } = this.state;
    if (!isByHand) return super.describePanel();
    const title = `${PLAN.roundName} ${stage + 1} OF ${STAGE_COUNT}     WEIGHT ${weightOf(this.state)} OF ${limit}`;
    if (phase === "lost") return [title, "...", ""];
    if (phase === "done") return [title, this.answer(), this.detail()];
    return [title, `Worth ${worthOf(this.state)}. Can it be more?`, `[1] - [${things.length}] In or out   [C] It can't be better   [Q] Leave`];
  }

  question() {
    const { row, room } = this.asked();
    return `${this.state.things[row - 1].name}, with a limit of ${room}: take it?`;
  }

  asked() {
    const [row, room] = this.now().split(",").map(Number);
    return { row, room };
  }

  labelOf({ key }) {
    const { worth } = this.state.things[this.asked().row - 1];
    return key === "take" ? `Take it, ${worth} more` : "Leave it here";
  }

  answer() {
    return `Worth ${this.state.best}. Nobody can do better`;
  }

  detail() {
    return bestPackOf(this.state).map(({ name }) => name).join(", ");
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    if (!state.isByHand) return super.play(state, key);
    if (key === "c") return { after: closePack(state) };
    if (/^\d$/.test(key)) return this.put(Number(key) - 1);
    return null;
  }

  put(i) {
    return { after: toggle(this.state, i), sound: packed(this.state).includes(this.state.things[i]) ? "hush" : "cloth" };
  }

  handleClick(x, y) {
    if (!this.state.isByHand) {
      super.handleClick(x, y);
      return;
    }
    if (this.isBusy()) return;
    const i = this.state.things.findIndex((_, card) => {
      const place = this.cardAt(card);
      return Math.abs(x - place.x) < CARD.width / 2 && Math.abs(y - place.y) < CARD.height / 2;
    });
    if (i >= 0) this.take(this.put(i));
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    if (this.isNear(feetX, feetY, this.heap)) {
      this.offer("[E] Wave at the duck", () => {
        audio.sfx("quack");
        this.scene.startDialogue(this.isSolved ? lines.AT_REST : lines.DUCK);
      });
    }
    return false;
  }
}
