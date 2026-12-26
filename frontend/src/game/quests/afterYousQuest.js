import {
  STAGE_COUNT, call, createShift, explainMistake, finishTelling, look, sayCircle, tell, write,
} from "../puzzles/afterYous";
import { IslesQuest, rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";
import * as lines from "./afterYousDialogue";

const BOOK = { x: 2060, y: 986, step: 48 };
const RIBBON = { edge: 0x6a1f3c, fill: 0xf2a7c3 };
const NEWS = { edge: 0x7a4a08, fill: 0xffd75a };    // leads to somebody who has to be told
const OLD_NEWS = { edge: 0x33506e, fill: 0x7f9ab5 }; // whoever it came from has gone in
const CIRCLE = { edge: 0x4a0a0a, fill: 0xff5a4a };

const PLAN = {
  number: 18,
  unlocks: "graphOrderUnlocked",
  challengeId: "graph-order",
  choice: "afterYous",
  layer: "After-Yous",
  grandmaster: "clerks_grandmaster",
  view: { x: 2384, y: 786 },
  heroSpot: { x: 2200, y: 1084 },
  region: { left: 1940, right: 2816, top: 400, bottom: 1200 },
  music: "clerks",
  panelColor: 0xf2a7c3,
  title: "THE AFTER-YOUS",
  subtitle: "no, no, after YOU",
  prompt: "[E] Open the attendance book",
  lines,
  rules: { create: createShift, stageCount: STAGE_COUNT, explain: explainMistake },
};

/** A clerk in a bowler hat, with both hands folded. */
const paintClerk = (coat, light) => (context) => {
  rects(context, [
    ["#1c120a", 9, 35, 5, 7], ["#1c120a", 16, 35, 5, 7],
    ["#1c120a", 5, 17, 20, 19], [coat, 7, 19, 16, 16], [light, 7, 19, 3, 14], ["#f4f0e4", 13, 19, 4, 6], ["#c23b52", 12, 20, 6, 2],
    ["#1c120a", 9, 27, 12, 6], ["#e9b98c", 11, 28, 8, 4],
    ["#1c120a", 7, 6, 16, 13], ["#e9b98c", 9, 8, 12, 10], ["#1c120a", 11, 11, 2, 3], ["#1c120a", 17, 11, 2, 3], ["#8a5a3a", 12, 15, 6, 1],
    ["#1c120a", 4, 5, 22, 4], ["#1c120a", 8, 0, 14, 7], ["#3a3f4c", 10, 2, 10, 4],
  ]);
};
const COATS = [["#3d4a63", "#5f7093"], ["#5a4030", "#836149"], ["#3f5742", "#648468"]];

/** A door in its frame. The rest of the building is in the lake. */
const paintDoor = (isOpen) => (context) => {
  rects(context, [
    ["rgba(0, 0, 0, 0.25)", 2, 94, 68, 6],
    ["#2b1a0d", 4, 4, 64, 94], ["#8a5a31", 7, 7, 58, 91], ["#b57d49", 7, 7, 58, 4],
    ["#2b1a0d", 13, 18, 46, 78],
    // A sign over it
    ["#2b1a0d", 22, 0, 28, 15], ["#f4ead0", 24, 2, 24, 11], ["#3a2a18", 30, 4, 2, 7], ["#3a2a18", 35, 4, 2, 7], ["#3a2a18", 37, 5, 2, 3], ["#3a2a18", 39, 7, 2, 3], ["#3a2a18", 41, 4, 2, 7],
  ]);
  if (isOpen) {
    const light = context.createLinearGradient(0, 20, 0, 94);
    light.addColorStop(0, "#ffe9a8");
    light.addColorStop(1, "#d98a3a");
    context.fillStyle = light;
    context.fillRect(15, 20, 42, 74);
    rects(context, [["#2b1a0d", 15, 20, 10, 74], ["#3f6fa8", 15, 22, 8, 70], ["#2d5080", 21, 22, 2, 70]]);
  } else {
    rects(context, [
      ["#3f6fa8", 15, 20, 42, 74], ["#6f9ad0", 15, 20, 42, 3],
      ["#2d5080", 20, 28, 14, 24], ["#2d5080", 38, 28, 14, 24], ["#2d5080", 20, 59, 14, 28], ["#2d5080", 38, 59, 14, 28],
      ["#e8c65a", 50, 54, 5, 5],
    ]);
  }
  rects(context, [["#2b1a0d", 0, 94, 72, 6], ["#9aa0ac", 2, 94, 68, 4]]);
};

/** One line of the attendance book. */
const paintLine = (band) => (context) => {
  rects(context, [["#1c120a", 0, 0, 46, 40], ["#f4ead0", 2, 2, 42, 36], [band, 2, 2, 42, 18]]);
};

/** How far a clerk bows at this moment. Everybody has a rhythm of their own. */
const bowAt = (time, i) => 24 * Math.max(0, Math.sin(time / (620 + (i % 5) * 90) + i * 1.9)) ** 3;

/**
 * The Paper Isles, Quest 18: count whom every clerk is waiting for, and call in one with a
 * zero, until everybody is in or the rest turn out to wait in a circle. Rules live in
 * puzzles/afterYous.js; this draws them and reads the keys.
 */
export class AfterYousQuest extends IslesQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    const { scene } = this;
    COATS.forEach(([coat, light], i) => ensureTexture(scene, `clerk-${i}`, 30, 44, paintClerk(coat, light)));
    ensureTexture(scene, "clerks-door-shut", 72, 100, paintDoor(false));
    ensureTexture(scene, "clerks-door-open", 72, 100, paintDoor(true));
    ensureTexture(scene, "book-waiting", 46, 40, paintLine("#e6cf9a"));
    ensureTexture(scene, "book-in", 46, 40, paintLine("#9cc77a"));

    this.chatLine = 0;
    this.bowing = []; // on the islands, drawn anew whenever something changes
    this.door = this.objects.find((o) => o.name === "clerks_door");
    this.doorImage = scene.add.image(this.door.x, this.door.y, "clerks-door-shut").setOrigin(0.5, 0.96).setDepth(this.door.y);
    this.addBlock(this.door.x, this.door.y - 4, 66, 18);
    this.polite = this.objects.filter((o) => o.name === "clerk").map(({ x, y }, i) => ({
      x, y,
      image: scene.add.image(x, y, `clerk-${i}`).setOrigin(0.5, 0.95).setScale(1.5).setFlipX(i === 1).setDepth(y),
      block: this.addBlock(x, y, 34, 20),
    }));
    if (this.isSolved) this.goIn();
  }

  /** The bridge is built when the quest before this one is solved. */
  open(isAlreadyOpen = false) {
    super.open();
    this.scene.buildBridge("afteryous", isAlreadyOpen);
  }

  /** The two at the door go in, and nobody knows where that is. */
  goIn() {
    this.doorImage.setTexture("clerks-door-open");
    this.polite.forEach(({ image, block }) => {
      image.destroy();
      block.destroy();
    });
    this.polite = [];
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, isles, at, picked, numbers, order, circle } = this.state;
    const title = `SHIFT ${stage + 1} OF ${STAGE_COUNT}     ${order.length} OF ${isles.length} CLERKS IN`;
    const here = isles[at].name;
    switch (phase) {
      case "lost": return [title, "...", ""];
      case "done":
        return circle.length > 0
          ? [title, `${circle.length} clerks wait in a circle`, "None of them can ever be the first"]
          : [title, "Everybody is in", "And nobody had to push"];
      case "counting":
        return [title, `How many is ${here} waiting for?`, "[A] [D] Look   [0] - [9] Write it down   [Q] Leave"];
      case "calling":
        return [title, `${here} is waiting for ${numbers[at]}`, "[A] [D] Look   [C] Call them in   [X] It is a circle   [Q] Leave"];
      default:
        return picked === null
          ? [title, `${here} has gone in. Who was waiting?`, "[A] [D] Look   [F] Everybody knows   [Q] Leave"]
          : [title, `${here} is in. Does ${isles[picked].name} (${numbers[picked]}) know?`, "[A] [D] Look   [T] Tell them   [F] Everybody knows   [Q] Leave"];
    }
  }

  /** A ribbon that points at whoever is waiting. */
  drawBridge(from, to, style) {
    this.drawRibbon(from, to, style);
  }

  bridgeStyle(a, b) {
    const { circle, order, phase, at, told } = this.state;
    if (this.isDelivered) return OLD_NEWS;
    if (circle.includes(a) && circle.includes(b)) return CIRCLE;
    if (phase === "telling" && a === at && !told.includes(b)) return NEWS;
    return order.includes(a) ? OLD_NEWS : RIBBON;
  }

  nameColor(i) {
    return this.isActive && this.state.order.includes(i) ? "#a9bccf" : "#ffffff";
  }

  refresh() {
    this.bowing = [];
    super.refresh();
  }

  drawOnIsle(i, x, y) {
    const { order, numbers } = this.state;
    if (this.isDelivered || order.includes(i)) return;
    const image = this.addDrawing(x + 2, y + 6, `clerk-${i % COATS.length}`).setOrigin(0.5, 1).setFlipX(i % 2 === 1);
    this.bowing.push({ image, i });
    if (!this.isActive) return;
    this.marks.fillStyle(0x3a0d22).fillCircle(x + 32, y - 22, 13);
    this.marks.fillStyle(0xfff3f8).fillCircle(x + 32, y - 22, 11);
    this.drawn.push(this.addNumber(x + 32, y - 22, "16px").setText(numbers[i] ?? "?").setColor("#6a1f3c").setStroke("#fff3f8", 0).setDepth(6));
  }

  /** The attendance book: everybody's number, and who is in. */
  drawQuay() {
    const { isles, numbers, order, at, picked } = this.state;
    isles.forEach(({ name }, i) => {
      const x = BOOK.x + i * BOOK.step;
      const isIn = order.includes(i);
      this.addDrawing(x, BOOK.y, isIn ? "book-in" : "book-waiting");
      this.drawLabel(x, BOOK.y - 9, isIn ? "in" : `${numbers[i] ?? "?"}`);
      this.drawLabel(x, BOOK.y + 9, name);
      if (i === at) this.marks.lineStyle(3, 0xffe27a).strokeRect(x - 24, BOOK.y - 21, 48, 42);
      if (i === picked) this.marks.lineStyle(3, 0x7ff4ff).strokeRect(x - 24, BOOK.y - 21, 48, 42);
    });
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    if (/^[0-9]$/.test(key)) return { after: write(state, Number(key)), sound: "scribble" };
    switch (key) {
      case "a": case "arrowleft": return { after: look(state, -1) };
      case "d": case "arrowright": return { after: look(state, 1) };
      case "c": return { after: call(state), sound: "door" };
      case "t": return { after: tell(state), sound: "whisper" };
      case "f": return { after: finishTelling(state) };
      case "x": return { after: sayCircle(state) };
      default: return null;
    }
  }

  update(feetX, feetY) {
    const { now } = this.scene.time;
    this.bowing.forEach(({ image, i }) => image.setAngle(bowAt(now, i) * (i % 2 ? -1 : 1)));
    this.polite.forEach(({ image }, i) => image.setAngle(bowAt(now + i * 900, 0) * (i ? -1 : 1)));
    if (this.isSolved && this.polite.length > 0 && !this.scene.isPuzzleOpen()) this.goIn();

    if (super.update(feetX, feetY)) return true;
    if (this.isNear(feetX, feetY, this.grandmaster)) return false;
    if (this.isSolved) {
      if (this.isNear(feetX, feetY, this.door)) this.offer("[E] Knock", () => this.scene.startDialogue(lines.AT_REST));
    } else if (this.polite.some((place) => this.isNear(feetX, feetY, place))) {
      this.offer("[E] Talk", () => {
        if (!this.isBriefed) this.talkToGrandmaster();
        else this.scene.startDialogue(lines.POLITE[this.chatLine++ % lines.POLITE.length]);
      });
    }
    return false;
  }
}
