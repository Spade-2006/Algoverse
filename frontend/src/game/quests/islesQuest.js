import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import { withChoice } from "./choices";
import { RegionQuest, drawOnlyNear, ensureTexture, withPixelCorners } from "./regionQuest";

const ISLE = { width: 84, height: 58, stepX: 132, stepY: 104 };
const VIEW_WIDTH = 860;
export const LAGOON = { left: -664, top: -300, width: 1170, height: 520 }; // from the middle of the view
const SAIL_MS = 420;
const REVEAL_MS = 1700;

const IN_VIEW = 0x7ff4ff;
const HERE = 0xffe27a;
const PLANK = { edge: 0x2b1a0d, fill: 0x9c6a3c, seam: 0x5a3819 };
const WAY = { edge: 0x7a4a08, fill: 0xffd75a, seam: 0xc98a1a };

export const rects = (context, list) => {
  for (const [color, x, y, width, height] of list) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }
};

/** A small island with something on it: a tree, a hut or a few stones. */
const paintIsle = (kind) => (context) => {
  const { width } = ISLE;
  const oval = (color, y, rx, ry) => {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(width / 2, y, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  };
  oval("#bfe2fb", 34, 42, 24);
  oval("#3a2210", 32, 39, 22);
  oval("#8b582a", 30, 38, 21);
  oval("#deb86a", 25, 38, 20);
  oval("#6f9d2c", 24, 34, 17);
  oval("#86b838", 22, 31, 14);
  if (kind === 0) rects(context, [["#3a2210", 17, 14, 5, 12], ["#2f5a1a", 9, 0, 21, 14], ["#4d8527", 11, 1, 16, 10], ["#73ab36", 13, 2, 8, 5]]);
  if (kind === 1) rects(context, [["#3a2210", 9, 9, 24, 17], ["#c9b48a", 11, 13, 20, 12], ["#3a2210", 18, 16, 6, 9], ["#8c3a2e", 7, 5, 28, 7], ["#b5533f", 9, 5, 24, 3]]);
  if (kind === 2) rects(context, [["#4a4e58", 12, 16, 18, 10], ["#9aa0ac", 13, 15, 15, 8], ["#c4c9d2", 15, 15, 8, 3], ["#f2b7d0", 32, 28, 4, 4], ["#ffffff", 24, 31, 4, 4]]);
  // Its Signpost
  rects(context, [["#2b1a0d", 57, 10, 5, 19], ["#2b1a0d", 47, 5, 25, 12], ["#b57d49", 49, 7, 21, 8], ["#d39c62", 49, 7, 21, 2]]);
};

/** The letter itself, folded into a boat. */
function paintBoat(context) {
  const shape = (color, points) => {
    context.fillStyle = color;
    context.beginPath();
    points.forEach(([x, y], i) => context[i ? "lineTo" : "moveTo"](x, y));
    context.closePath();
    context.fill();
  };
  shape("#3a2a18", [[0, 14], [44, 14], [34, 32], [10, 32]]);
  shape("#3a2a18", [[22, 0], [35, 17], [9, 17]]);
  shape("#f4ead0", [[4, 16], [40, 16], [32, 30], [12, 30]]);
  shape("#fffaf0", [[22, 3], [31, 16], [13, 16]]);
  shape("#cbbc94", [[22, 3], [31, 16], [22, 16]]);
  rects(context, [["#a23b2e", 19, 20, 6, 6]]);
}

/** A bank of fog, solid in the middle and gone at every edge. */
export const paintFog = (color) => (context) => {
  const { width, height } = context.canvas;
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
  context.globalCompositeOperation = "destination-in";
  for (const [x, y, length] of [[width, 0, width], [0, height, height]]) {
    const gradient = context.createLinearGradient(0, 0, x, y);
    const edge = 45 / length;
    [[0, 0], [edge * 0.5, 0.35], [edge, 1], [1 - edge, 1], [1 - edge * 0.5, 0.35], [1, 0]].forEach(([at, alpha]) => gradient.addColorStop(at, `rgba(0, 0, 0, ${alpha})`));
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  }
};

/**
 * What the quests of the Paper Isles share: a lake of small islands with bridges, fog, a
 * paper boat on the island the hero asks about, and the way from the briefing through the
 * lakes to the Code Trial.
 *
 * A subclass gives a plan and its rules:
 *   number, unlocks       its save flags: quest16Solved and so on, and the Codex page
 *   challengeId           its Code Trial
 *   layer, grandmaster    where the map keeps its objects
 *   view, heroSpot        the middle of the lake, and where the hero stands
 *   region, music         where it can be heard
 *   title, subtitle, prompt
 *   lines                 its dialogue module
 *   rules                 { create(stage), stageCount, explain(state) }, and stageAfterLoss(stage)
 *                         if a lost round does not start over at the same stage. The dialogue
 *                         then has PRACTISE_FIRST, and BACK_AGAIN for the second time there
 * and says what is its own in `describePanel`, `play`, `drawOnIsle`, `drawQuay` and `way`.
 * Its state has `stage, isles, bridges, at, picked, phase, isFoggy`. A quest without bridges,
 * or without one island to stand on, brings its own `drawBridges`, `isInSight` and `placeBoat`.
 *
 * The Salt Roads have towns instead of islands. What is different there is in townsQuest.js.
 */
export class IslesQuest extends RegionQuest {
  constructor(scene, map, saved, plan) {
    super(scene, plan.panelColor);
    this.plan = plan;
    this.challengeId = plan.challengeId;
    this.rules = plan.lines.RULES;
    this.isBriefed = !!saved?.[`quest${plan.number}Discovered`];
    this.isDelivered = !!saved?.[`quest${plan.number}PhysicalSolved`];
    this.isSolved = !!saved?.[`quest${plan.number}Solved`];
    this.state = plan.rules.create(saved?.[`quest${plan.number}Data`]?.stage ?? 0);
    this.isSailing = false;

    this.objects = map.getObjectLayer(plan.layer).objects;
    this.grandmaster = this.objects.find((o) => o.name === plan.grandmaster);
    this.objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.grandmasterImage = this.addGrandmaster(this.grandmaster);

    for (const kind of [0, 1, 2]) ensureTexture(scene, `small-isle-${kind}`, ISLE.width, ISLE.height, paintIsle(kind));
    ensureTexture(scene, "paper-boat", 44, 32, paintBoat);

    this.fog = this.createFog();
    this.planks = drawOnlyNear(withPixelCorners(scene.add.graphics().setDepth(3)), plan.view);
    this.marks = drawOnlyNear(withPixelCorners(scene.add.graphics().setDepth(5)), plan.view);
    this.boat = scene.add.image(0, 0, "paper-boat").setDepth(7).setScale(0.8).setVisible(false);
    this.drawn = [];
    this.createPanel();
    this.createOwn();
    this.refresh();
  }

  /** Anything a quest needs before the first drawing. */
  createOwn() {}

  createFog() {
    const { view } = this.plan;
    ensureTexture(this.scene, "fog-bank", LAGOON.width / 2, LAGOON.height / 2, paintFog("#e2eaf2"));
    return this.scene.add.image(view.x + LAGOON.left, view.y + LAGOON.top, "fog-bank").setOrigin(0).setScale(2).setDepth(2).setAlpha(0);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  isFoggy() {
    return this.isActive && this.state.isFoggy && this.state.phase !== "done";
  }

  placeOf(i) {
    const { view } = this.plan;
    const { column, row } = this.state.isles[i];
    // Nothing in a lake stands in a straight line
    return {
      x: view.x + (column - 2.5) * ISLE.stepX + ((row * 7 + column * 3) % 5 - 2) * 7,
      y: view.y + (row - 1) * ISLE.stepY + ((column * 5 + row) % 3 - 1) * 8,
    };
  }

  drawBridge(from, to, { edge, fill, seam }) {
    const { planks } = this;
    planks.lineStyle(15, edge).lineBetween(from.x, from.y, to.x, to.y);
    planks.lineStyle(10, fill).lineBetween(from.x, from.y, to.x, to.y);
    const length = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
    const [dx, dy] = [(to.x - from.x) / length, (to.y - from.y) / length];
    planks.lineStyle(2, seam);
    for (let d = 6; d < length; d += 9) {
      const [x, y] = [from.x + dx * d, from.y + dy * d];
      planks.lineBetween(x - dy * 5, y + dx * 5, x + dy * 5, y - dx * 5);
    }
  }

  /** Something thinner than a bridge, with an arrow in the middle that shows which way it goes. */
  drawRibbon(from, to, { edge, fill }, size = 14) {
    const { planks } = this;
    planks.lineStyle(9, edge).lineBetween(from.x, from.y, to.x, to.y);
    planks.lineStyle(5, fill).lineBetween(from.x, from.y, to.x, to.y);
    const [width, height] = [to.x - from.x, to.y - from.y];
    const length = Math.hypot(width, height);
    const [dx, dy] = [width / length, height / length];
    const [x, y] = [from.x + width / 2, from.y + height / 2];
    for (const [reach, color] of [[size, edge], [size - 5, fill]]) {
      planks.fillStyle(color).fillTriangle(
        x + dx * reach, y + dy * reach,
        x - dx * reach * 0.7 - dy * reach, y - dy * reach * 0.7 + dx * reach,
        x - dx * reach * 0.7 + dy * reach, y - dy * reach * 0.7 - dx * reach,
      );
    }
  }

  drawText(x, y, text, size, color = "#ffffff") {
    this.drawn.push(this.addNumber(x, y, size).setText(text).setColor(color).setStroke("#1a0f08", 4).setDepth(6));
  }

  addDrawing(x, y, texture) {
    const image = this.scene.add.image(x, y, texture).setDepth(5);
    this.drawn.push(image);
    return image;
  }

  /** A name on paper: dark, without an outline. */
  drawLabel(x, y, text) {
    this.drawn.push(this.addNumber(x, y, "13px").setText(text).setColor("#3a2a18").setStroke("#f4ead0", 0).setDepth(6));
  }

  drawIsle(i) {
    const { at, picked, isles } = this.state;
    const { x, y } = this.placeOf(i);
    this.addDrawing(x, y, this.isleTexture(i)).setDepth(4);
    this.drawText(x, y + 32, isles[i].name, "13px", this.nameColor(i));
    this.drawOnIsle(i, x, y);
    if (!this.isActive) return;
    if (i === at) this.marks.lineStyle(3, HERE).strokeEllipse(x, y, 92, 62);
    if (i === picked) this.marks.lineStyle(3, IN_VIEW).strokeEllipse(x, y, 92, 62);
  }

  isleTexture(i) {
    return i === 0 ? "small-isle-1" : `small-isle-${(i * 2) % 3}`;
  }

  nameColor() {
    return "#ffffff";
  }

  drawOnIsle() {}

  /** What lies on the quay beside the hero while a puzzle is open. */
  drawQuay() {}

  /** Islands whose bridges are drawn in gold, one after the other. */
  way() {
    return [];
  }

  bridgeStyle(a, b) {
    const way = this.way();
    const isOnWay = way.some((isle, step) => (isle === a && way[step + 1] === b) || (isle === b && way[step + 1] === a));
    return isOnWay ? WAY : PLANK;
  }

  refresh() {
    const isFoggy = this.isFoggy();
    this.fade(this.fog, isFoggy ? 0.94 : 0);
    this.planks.clear();
    this.marks.clear();
    this.drawn.forEach((part) => part.destroy());
    this.drawn = [];

    this.drawBridges(isFoggy);
    this.state.isles.forEach((_, i) => {
      if (!isFoggy || this.isInSight(i)) this.drawIsle(i);
    });
    if (this.isActive) this.drawQuay();
    this.placeBoat();
    this.updatePanel();
  }

  drawBridges(isFoggy) {
    const { bridges, at } = this.state;
    for (const [a, b] of bridges) {
      if (isFoggy && a !== at && b !== at) continue;
      this.drawBridge(this.placeOf(a), this.placeOf(b), this.bridgeStyle(a, b));
    }
  }

  /** Whether an island can be seen in the fog. */
  isInSight(i) {
    const { isles, at } = this.state;
    return i === at || isles[at].neighbours.includes(i);
  }

  placeBoat() {
    if (!this.isSailing) {
      const { x, y } = this.placeOf(this.state.at);
      this.boat.setPosition(x - 34, y + 14);
    }
    this.boat.setVisible(this.isActive);
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    const { view, heroSpot } = this.plan;
    this.openPuzzle(view.x, view.y, VIEW_WIDTH);
    audio.sfx("open");
    this.startRound(this.state.stage);
    this.walkHeroTo(heroSpot.x, heroSpot.y, "up");
  }

  startRound(stage) {
    this.state = this.plan.rules.create(stage);
    this.refresh();
  }

  talkToGrandmaster() {
    const { scene } = this;
    const { lines } = this.plan;
    if (this.isSolved) {
      scene.startDialogue(lines.AT_REST);
    } else if (this.isDelivered) {
      const openTrial = () => scene.openCodeTerminal(this.challengeId);
      if (this.hasHeardLesson) {
        openTrial();
        return;
      }
      scene.startDialogue(lines.LESSON, () => {
        this.hasHeardLesson = true;
        openTrial();
      });
    } else if (this.isBriefed) {
      this.begin();
    } else {
      scene.startDialogue(withChoice(lines.BRIEFING, this.plan.choice), () => {
        this.isBriefed = true;
        scene.triggerAutosave();
        this.begin();
        scene.startDialogue(lines.RULES);
      });
    }
  }

  isBusy() {
    const { phase } = this.state;
    return this.isWalking || this.isSailing || this.scene.isDialogueActive || phase === "done" || phase === "lost";
  }

  handleTyping({ key, repeat }) {
    if (!this.isActive || this.isBusy() || repeat) return;
    const before = this.state;
    const move = this.play(before, key.toLowerCase());
    if (!move) return; // not one of its keys
    this.take(move);
  }

  /** Shows what a move changed. */
  take({ after, sound = "select" }) {
    const before = this.state;
    if (after === before) audio.sfx("wrong"); // a key that means nothing here
    else if (after.phase !== "lost" && after.at !== before.at) this.sail(after);
    else this.show(after, sound);
  }

  get travelSound() {
    return "splash";
  }

  /** The paper boat carries the question to the next island. */
  sail(after) {
    const { x, y } = this.placeOf(after.at);
    this.isSailing = true;
    audio.sfx(this.travelSound);
    this.boat.setFlipX(x - 34 < this.boat.x);
    this.scene.tweens.add({
      targets: this.boat, x: x - 34, y: y + 14,
      duration: SAIL_MS,
      ease: "Sine.easeInOut",
      onComplete: () => {
        this.isSailing = false;
        this.show(after, "select");
      },
    });
  }

  show(after, sound) {
    this.state = after;
    this.refresh();
    if (after.phase === "lost") {
      this.loseRound();
      return;
    }
    audio.sfx(sound);
    if (after.phase !== "done") return;
    audio.sfx("success");
    this.scene.time.delayedCall(REVEAL_MS, () => this.finishRound());
  }

  loseRound() {
    const { state } = this;
    const { lines, rules } = this.plan;
    const reason = rules.explain(state);
    const next = rules.stageAfterLoss?.(state.stage) ?? state.stage;
    const whatNow = next === state.stage ? undefined : lines.PRACTISE_FIRST;
    if (next !== state.stage) this.isBackAgain = true;
    this.handleLoss(reason, lines.lost(reason), () => this.startRound(next), whatNow);
  }

  /** The place under the pointer, or -1. */
  placeAt(x, y) {
    return this.state.isles.findIndex((_, i) => {
      const place = this.placeOf(i);
      return Math.abs(x - place.x) < ISLE.width / 2 && Math.abs(y - place.y) < ISLE.height / 2 + 8;
    });
  }

  /** A click on a place looks at it, as if [D] had been pressed until it was reached. */
  handleClick(x, y) {
    if (this.isBusy() || !this.describePanel()[2].includes("[D] Look")) return;
    const clicked = this.placeAt(x, y);
    let after = this.state;
    for (let i = 0; i < this.state.isles.length && after?.picked !== clicked; i++) after = this.play(after, "d")?.after;
    if (clicked >= 0 && after?.picked === clicked && after !== this.state) this.show(after, "select");
  }

  finishRound() {
    const { scene } = this;
    const { lines, rules } = this.plan;
    const next = this.state.stage + 1;
    if (next < rules.stageCount) {
      this.startRound(next);
      scene.triggerAutosave();
      scene.startDialogue(this.isBackAgain ? lines.BACK_AGAIN : lines.NEXT_ROUND[next]);
      this.isBackAgain = false;
      return;
    }
    this.isDelivered = true;
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.DELIVERED);
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();
    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      audio.sfx("fanfare");
      scene.time.delayedCall(700, () => scene.startDialogue(this.plan.lines.AWAKE, () => this.afterAwake()));
    });
  }

  /** What changes when the last words of a quest have been said. */
  afterAwake() {}

  isInside(feetX, feetY) {
    const { left, right, top, bottom } = this.plan.region;
    return feetX > left && feetX < right && feetY > top && feetY < bottom;
  }

  musicAt(feetX, feetY) {
    return this.isInside(feetX, feetY) && !this.isSolved ? this.plan.music : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    if (this.isActive) {
      if (!this.isBusy() && Phaser.Input.Keyboard.JustDown(this.scene.qKey)) this.closePuzzle();
      return true;
    }

    if (this.isInside(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard(this.plan.title, this.plan.subtitle);
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isDelivered) prompt = this.plan.prompt;
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  getProgress() {
    const { number, unlocks } = this.plan;
    return {
      [`quest${number}Discovered`]: this.isBriefed,
      [`quest${number}PhysicalSolved`]: this.isDelivered,
      [`quest${number}Solved`]: this.isSolved,
      [unlocks]: this.isSolved,
      [`quest${number}Data`]: { stage: this.state.stage },
    };
  }
}
