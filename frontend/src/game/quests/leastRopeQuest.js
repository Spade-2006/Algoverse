import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import {
  STAGE_COUNT, askCaptains, captainsOf, createLake, explainMistake, joinAll, leave, look, tie, tiedCount,
} from "../puzzles/leastRope";
import { IslesQuest, rects } from "./islesQuest";
import { paintCaptain } from "./looseIslesQuest";
import { ensureTexture } from "./regionQuest";
import * as lines from "./leastRopeDialogue";
import { BELL } from "./saltDialogue";

const CARDS = { x: 1146, y: 479, step: 40 };
const COILS = 7;
const SALT_ROADS = { x: 1440, y: 1680 };

const ROPE = { edge: 0x3a2413, fill: 0xd8b878, seam: 0x9a7440 };
const GOLDEN = { edge: 0x6b4a08, fill: 0xffcf3f, seam: 0xfff3b0 };
const SIDES = [0xffe27a, 0x7ff4ff]; // the two ends of a rope

const PLAN = {
  number: 20,
  unlocks: "graphSpanningTreeUnlocked",
  challengeId: "graph-spanning-tree",
  choice: "leastRope",
  layer: "Least Rope",
  grandmaster: "rope_grandmaster",
  view: { x: 1440, y: 274 },
  heroSpot: { x: 1240, y: 552 },
  region: { left: 960, right: 2090, top: 100, bottom: 680 },
  music: "lastrope",
  panelColor: 0xffcf3f,
  title: "THE LEAST ROPE",
  subtitle: "enough",
  prompt: "[E] Take the roll",
  lines,
  rules: { create: createLake, stageCount: STAGE_COUNT, explain: explainMistake },
};

const paintCard = (kind) => (context) => {
  const [paper, edge] = { open: ["#e6cf9a", "#1c120a"], golden: ["#ffd75a", "#6b4a08"], tied: ["#9cc77a", "#1c120a"], left: ["#b9b3a4", "#4a463e"] }[kind];
  rects(context, [[edge, 0, 0, 36, 42], [paper, 2, 2, 32, 38]]);
  const line = (color, width, draw) => {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    draw();
    context.stroke();
  };
  const pieces = {
    tied: () => { context.moveTo(6, 30); context.bezierCurveTo(16, 20, 26, 38, 18, 34); context.bezierCurveTo(10, 28, 22, 22, 30, 30); },
    left: () => { context.moveTo(11, 25); context.lineTo(25, 35); context.moveTo(25, 25); context.lineTo(11, 35); },
  };
  const coil = () => context.ellipse(18, 30, 8, 5, 0, 0, Math.PI * 2);
  line("#3a2413", kind === "left" ? 3 : 6, pieces[kind] ?? coil);
  if (kind !== "left") line(kind === "golden" ? "#fff3b0" : "#c79a5a", 3, pieces[kind] ?? coil);
};

/** The sign of the island with the cup. */
function paintCup(context) {
  rects(context, [
    ["#2b1a0d", 0, 0, 30, 26], ["#f4ead0", 2, 2, 26, 22],
    ["#2f6f8f", 7, 9, 12, 11], ["#5fa8c8", 7, 9, 3, 11], ["#2f6f8f", 19, 11, 4, 2], ["#2f6f8f", 21, 11, 2, 6], ["#2f6f8f", 19, 16, 4, 2],
    ["#9aa0ac", 10, 4, 2, 4], ["#9aa0ac", 14, 5, 2, 3],
  ]);
}

/** What somebody painted on the floor of the office, in very neat letters. */
function paintFloor(context) {
  const { width, height } = context.canvas;
  rects(context, [["#5a3a20", 0, 0, width, height]]);
  for (let y = 0; y < height; y += 15) rects(context, [[(y / 15) % 2 ? "#8a5a31" : "#94623a", 0, y, width, 13]]);
  for (let i = 0; i < 9; i++) rects(context, [["#5a3a20", (i * 71) % width, Math.floor(((i * 37) % height) / 15) * 15, 2, 13]]);
  context.strokeStyle = "#f4ead0";
  context.lineWidth = 2;
  context.strokeRect(9, 9, width - 18, height - 18);
  context.strokeRect(13, 13, width - 26, height - 26);
  context.fillStyle = "#f4ead0";
  context.textAlign = "center";
  context.font = "11px Georgia, serif";
  context.fillText("This office has moved.", width / 2, 33);
  context.font = "italic 13px Georgia, serif";
  context.fillText("Somewhere nearer the road", width / 2, 54);
}

function paintOldLetter(context) {
  rects(context, [
    ["#3a2a18", 0, 0, 38, 26], ["#e2d3ac", 2, 2, 34, 22], ["#c9b88c", 2, 2, 34, 2],
    // A name that leans over, and a stamp
    ["#4a3a28", 7, 14, 4, 2], ["#4a3a28", 9, 12, 5, 2], ["#4a3a28", 14, 13, 5, 2], ["#4a3a28", 11, 18, 9, 2],
    ["#a23b2e", 26, 5, 7, 8], ["#e8a0a8", 28, 7, 3, 4],
  ]);
}

/** A toll gate that has been shut for five minutes, for years. Once it is open, the pole points up. */
const paintGate = (isOpen) => (context) => {
  rects(context, [["#1c120a", 6, 44, 20, 74], ["#6b4322", 9, 47, 14, 68], ["#1c120a", 150, 44, 20, 74], ["#6b4322", 153, 47, 14, 68], ["#1c120a", 154, 32, 12, 14], ["#e8c65a", 156, 34, 8, 9], ["#8d7330", 158, 43, 4, 3]]);
  if (isOpen) {
    rects(context, [["#1c120a", 8, 0, 16, 92]]);
    for (let i = 0; i < 7; i++) rects(context, [[i % 2 ? "#f4ead0" : "#b03a2e", 10, 2 + i * 13, 12, 13]]);
    return;
  }
  rects(context, [["#1c120a", 2, 68, 172, 16]]);
  for (let i = 0; i < 12; i++) rects(context, [[i % 2 ? "#f4ead0" : "#b03a2e", 4 + i * 14, 70, 14, 12]]);
  // The sign, with moss on it
  rects(context, [
    ["#1c120a", 58, 58, 60, 44], ["#b57d49", 61, 61, 54, 38], ["#d39c62", 61, 61, 54, 3],
    ["#3a2210", 67, 70, 42, 3], ["#3a2210", 67, 78, 34, 3], ["#3a2210", 67, 86, 38, 3],
    ["#5f8f2f", 58, 92, 22, 9], ["#7fae42", 60, 94, 13, 4], ["#5f8f2f", 104, 57, 14, 6],
  ]);
};

/**
 * The Paper Isles, Quest 20: join all islands with one roll of rope, which is only enough if
 * the shortest useful rope is taken every time. The Paper Isles end here, on the floor of the
 * office. Rules live in puzzles/leastRope.js; this draws them and reads the keys.
 */
export class LeastRopeQuest extends IslesQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    const { scene } = this;
    ensureTexture(scene, "captain-one", 31, 46, paintCaptain("#1f7a74", "#3aa39b"));
    ensureTexture(scene, "captain-many", 31, 46, paintCaptain("#a8482c", "#d0704a"));
    for (const kind of ["open", "golden", "tied", "left"]) ensureTexture(scene, `rope-card-${kind}`, 36, 42, paintCard(kind));
    ensureTexture(scene, "cup-sign", 30, 26, paintCup);
    ensureTexture(scene, "office-floor", 212, 74, paintFloor);
    ensureTexture(scene, "old-letter", 38, 26, paintOldLetter);
    ensureTexture(scene, "salt-gate", 176, 122, paintGate(false));
    ensureTexture(scene, "salt-gate-open", 176, 122, paintGate(true));

    const find = (name) => this.objects.find((o) => o.name === name);
    this.rollPlace = find("rope_roll");
    this.roll = scene.add.graphics().setDepth(this.rollPlace.y);
    this.addBlock(this.rollPlace.x, this.rollPlace.y - 6, 52, 22);
    this.signpost = find("rope_signpost");
    this.chatLine = 0;

    this.createEnding(find("office_floor"), find("floor_grandmaster"));
    this.createGate(find("salt_gate"));

    if (this.isDelivered) this.state = joinAll(this.state);
  }

  /** The bridge is built when the quest before this one is solved. */
  open(isAlreadyOpen = false) {
    super.open();
    this.scene.buildBridge("rope", isAlreadyOpen);
  }

  // ─── The floor of the office ─────────────────────────────────────────────
  createEnding({ x, y }, grandmaster) {
    this.hasSeenEnding = !!this.scene.initSaveData?.progression?.quest20Data?.hasSeenEnding;
    this.floor = { x, y, image: this.scene.add.image(x, y, "office-floor").setDepth(1) };
    this.oldLetter = this.scene.add.image(x + 84, y + 34, "old-letter").setDepth(2).setAngle(-8);
    this.floorGrandmaster = grandmaster;
    this.showFloor();
    if (this.isSolved) this.goToOffice();
    if (this.hasSeenEnding) this.scene.buildBridge("salt", true);
  }

  /** The last heap lies on it, until everything has been delivered. */
  showFloor() {
    this.floor.image.setVisible(this.isSolved);
    this.oldLetter.setVisible(this.isSolved && !this.hasSeenEnding);
  }

  /** From now on the Grandmaster is at the office. */
  goToOffice() {
    this.grandmaster = this.floorGrandmaster;
    this.moveGrandmaster(this.grandmasterImage, this.floorGrandmaster);
  }

  afterAwake() {
    const { grandmasterImage, scene } = this;
    scene.tweens.add({
      targets: grandmasterImage, alpha: 0, duration: 700,
      onComplete: () => {
        this.goToOffice();
        grandmasterImage.setAlpha(1);
      },
    });
  }

  talkToGrandmaster() {
    if (this.isSolved && !this.hasSeenEnding) this.playEnding();
    else super.talkToGrandmaster();
  }

  playEnding() {
    const { scene } = this;
    scene.startDialogue(lines.ENDING, () => {
      this.hasSeenEnding = true;
      this.showFloor();
      scene.buildBridge("salt");
      audio.sfx("success");
      scene.triggerAutosave();
      scene.showTitleCard("THE PAPER ISLES", "all but one delivered");
    });
  }

  isAtFloor(feetX, feetY, distance = 100) {
    return this.isSolved && Phaser.Math.Distance.Between(feetX, feetY, this.floor.x, this.floor.y) < distance;
  }

  musicAt(feetX, feetY) {
    if (this.isAtFloor(feetX, feetY, 280) && !this.hasSeenEnding) return PLAN.music;
    return super.musicAt(feetX, feetY);
  }

  // ─── The road to the next region ─────────────────────────────────────────
  createGate({ x, y }) {
    const isOpen = !!this.scene.initSaveData?.progression?.saltDiscovered;
    this.gate = { x, y, isOpen, image: this.scene.add.image(x, y, isOpen ? "salt-gate-open" : "salt-gate").setOrigin(0.5, 0.97).setDepth(y) };
    for (const side of [-1, 1]) this.addBlock(x + side * 72, y - 6, 20, 16);
    if (!isOpen) this.gate.block = this.addBlock(x, y - 6, 176, 20);
  }

  /** The Tollkeeper comes, after all this time, and lifts the pole. */
  ringBell() {
    const { scene, gate } = this;
    audio.sfx("bell");
    scene.startDialogue(BELL, () => {
      gate.isOpen = true;
      gate.block.destroy();
      gate.image.setTexture("salt-gate-open");
      audio.sfx("gate");
      scene.time.delayedCall(900, () => this.goUp());
    });
  }

  goUp() {
    this.scene.travelTo("SaltRoadsScene", SALT_ROADS.x, SALT_ROADS.y);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, isles, ropes, current, roll, hasAsked } = this.state;
    const title = `LAKE ${stage + 1} OF ${STAGE_COUNT}     ${tiedCount(this.state)} OF ${isles.length - 1} ROPES TIED     ROLL ${roll}`;
    if (phase === "done") return [title, "Everybody is joined, and the roll is empty", ""];
    if (phase === "lost") return [title, "...", ""];
    const { a, b, length } = ropes[current];
    const [from, to] = [isles[a].name, isles[b].name];
    const [first, second] = captainsOf(this.state).map((isle) => isles[isle].name);
    let main = `${length}: ${from} to ${to}`;
    if (hasAsked) main = first === second ? `${length}: ${from} and ${to}, captain ${first}` : `${length}: ${from} (captain ${first}) to ${to} (captain ${second})`;
    return [title, main, "[A] [D] Look   [C] Ask for the captains   [T] Tie it   [X] One raft already   [Q] Leave"];
  }

  /** In the fog: the two ends of one rope, and their captains if the hero has asked. */
  isInSight(i) {
    const { ropes, current, hasAsked } = this.state;
    const { a, b } = ropes[current];
    return i === a || i === b || (hasAsked && captainsOf(this.state).includes(i));
  }

  drawRope(from, to, { edge, fill, seam }) {
    const { planks } = this;
    planks.lineStyle(11, edge).lineBetween(from.x, from.y, to.x, to.y);
    planks.lineStyle(7, fill).lineBetween(from.x, from.y, to.x, to.y);
    const length = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
    const [dx, dy] = [(to.x - from.x) / length, (to.y - from.y) / length];
    planks.lineStyle(2, seam);
    for (let d = 5; d < length - 4; d += 7) {
      const [x, y] = [from.x + dx * d, from.y + dy * d];
      planks.lineBetween(x - dy * 3.5, y + dx * 3.5, x + dx * 4 + dy * 3.5, y + dy * 4 - dx * 3.5);
    }
  }

  /** A rope that nobody has tied yet is only a row of dots, with its length on a tag. */
  drawPossible(from, to, { length, isGolden }, isCurrent) {
    const { planks, marks } = this;
    const distance = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
    const color = isGolden ? GOLDEN.fill : 0xf4ead0;
    const size = isCurrent || isGolden ? 3.4 : 2.4;
    for (let d = 8; d < distance; d += 11) {
      const [x, y] = [from.x + ((to.x - from.x) * d) / distance, from.y + ((to.y - from.y) * d) / distance];
      planks.fillStyle(isGolden ? GOLDEN.edge : 0x1a2c4a, isGolden ? 1 : 0.55).fillCircle(x, y, size + 1.6);
      planks.fillStyle(isCurrent && !isGolden ? SIDES[0] : color, 1).fillCircle(x, y, size);
      if (isGolden) planks.fillStyle(GOLDEN.seam).fillCircle(x - 1, y - 1, 1.3);
    }
    // On a steep rope the tag moves down, away from the name of the upper island
    const isSteep = Math.abs(to.y - from.y) > Math.abs(to.x - from.x);
    const [x, y] = [(from.x + to.x) / 2, (from.y + to.y) / 2 + (isSteep ? 4 : 0)];
    marks.fillStyle(isCurrent ? 0xffffff : 0x3a2413).fillRoundedRect(x - 16, y - 12, 32, 24, 6);
    marks.fillStyle(isGolden ? GOLDEN.fill : 0xf4ead0).fillRoundedRect(x - 13, y - 9, 26, 18, 4);
    this.drawLabel(x, y, `${length}`);
  }

  drawBridges(isFoggy) {
    const { ropes, fates, current, phase } = this.state;
    ropes.forEach((rope, i) => {
      const isCurrent = this.isActive && i === current && phase !== "done";
      if (isFoggy && !isCurrent) return;
      const [from, to] = [this.placeOf(rope.a), this.placeOf(rope.b)];
      if (fates[i] === "tied") this.drawRope(from, to, rope.isGolden ? GOLDEN : ROPE);
      else if (fates[i] === null && phase !== "done") this.drawPossible(from, to, rope, isCurrent);
    });
  }

  drawOnIsle(i, x, y) {
    const { cup, ropes, current, hasAsked, sizes, phase } = this.state;
    if (i === cup) this.addDrawing(x - 26, y - 22, "cup-sign");
    if (!this.isActive || phase === "done") return;
    const side = [ropes[current].a, ropes[current].b].indexOf(i);
    if (side >= 0) this.marks.lineStyle(3, SIDES[side]).strokeEllipse(x, y, 92, 62);
    if (hasAsked && captainsOf(this.state).includes(i)) this.addDrawing(x + 4, y + 2, sizes[i] === 1 ? "captain-one" : "captain-many").setOrigin(0.5, 1);
  }

  /** Nobody sails here. */
  placeBoat() {
    this.boat.setVisible(false);
  }

  /** One card for each rope that could be tied, in no order. */
  drawQuay() {
    const { ropes, fates, current, phase } = this.state;
    ropes.forEach(({ length, isGolden }, i) => {
      const x = CARDS.x + i * CARDS.step;
      const kind = fates[i] ?? (isGolden ? "golden" : "open");
      this.addDrawing(x, CARDS.y, `rope-card-${kind}`).setAlpha(kind === "left" ? 0.6 : 1);
      this.drawLabel(x, CARDS.y - 9, `${length}`);
      if (i === current && phase === "choosing") this.marks.lineStyle(3, SIDES[0]).strokeRect(x - 19, CARDS.y - 22, 38, 44);
    });
  }

  refresh() {
    super.refresh();
    this.drawRoll();
  }

  /** The roll gets thinner with every knot. */
  drawRoll() {
    const { ropes, fates, roll } = this.state;
    const used = ropes.reduce((sum, { length }, i) => sum + (fates[i] === "tied" ? length : 0), 0);
    const coils = Math.ceil((COILS * roll) / (roll + used));
    const { x, y } = this.rollPlace;
    const { roll: art } = this;
    art.clear();
    art.fillStyle(0x000000, 0.22).fillEllipse(x, y, 74, 18);
    art.fillStyle(0x2b1a0d).fillEllipse(x, y - 6, 66, 22).fillStyle(0x9c6a3c).fillEllipse(x, y - 8, 60, 18);
    art.fillStyle(0x2b1a0d).fillRect(x - 11, y - 56, 22, 50).fillStyle(0x7a4e2b).fillRect(x - 8, y - 56, 16, 50);
    for (let i = 0; i < coils; i++) {
      art.fillStyle(ROPE.edge).fillEllipse(x, y - 13 - i * 6, 54, 16);
      art.fillStyle(i % 2 ? 0xc9a562 : ROPE.fill).fillEllipse(x, y - 14 - i * 6, 49, 12);
    }
    art.fillStyle(0x2b1a0d).fillEllipse(x, y - 58, 66, 22).fillStyle(0xb57d49).fillEllipse(x, y - 60, 60, 18).fillStyle(0x2b1a0d).fillEllipse(x, y - 60, 14, 5);
    // The label
    art.fillStyle(0x2b1a0d).fillRect(x + 12, y - 42, 24, 16).fillStyle(0xf4ead0).fillRect(x + 14, y - 40, 20, 12).fillStyle(0x4a3a28).fillRect(x + 17, y - 35, 14, 2);
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    switch (key) {
      case "a": case "arrowleft": return { after: look(state, -1), sound: "page" };
      case "d": case "arrowright": return { after: look(state, 1), sound: "page" };
      case "c": return { after: askCaptains(state), sound: "horn" };
      case "t": return { after: tie(state), sound: "rope" };
      case "x": return { after: leave(state) };
      default: return null;
    }
  }

  update(feetX, feetY) {
    if (this.isSolved && !this.floor.image.visible) this.showFloor();
    if (super.update(feetX, feetY)) return true;

    const say = (dialogue) => () => this.scene.startDialogue(dialogue);
    if (this.isAtFloor(feetX, feetY)) this.offer("[E] Read the floor", this.hasSeenEnding ? say(lines.FLOOR) : () => this.playEnding());
    else if (this.isNear(feetX, feetY, this.gate)) this.offer(this.gate.isOpen ? "[E] Up to the Salt Roads" : "[E] Ring the bell", () => (this.gate.isOpen ? this.goUp() : this.ringBell()));
    else if (this.isNear(feetX, feetY, this.grandmaster)) return false;
    else if (this.isNear(feetX, feetY, this.rollPlace)) this.offer("[E] Read the label", say(this.isDelivered ? lines.EMPTY_ROLL : lines.LABEL));
    else if (this.isNear(feetX, feetY, this.signpost)) {
      this.offer("[E] Ask the Signpost", () => this.scene.startDialogue(this.isDelivered ? lines.SIGNPOST_AFTER : lines.SIGNPOST[this.chatLine++ % lines.SIGNPOST.length]));
    }
    return false;
  }

  getProgress() {
    const progress = super.getProgress();
    return { ...progress, quest20Data: { ...progress.quest20Data, hasSeenEnding: this.hasSeenEnding } };
  }
}
