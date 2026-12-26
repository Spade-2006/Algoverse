import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import { STAGE_COUNT, createLanterns, explainMistake, lightNext, pick, putInLine } from "../puzzles/lanternTree";
import { withChoice } from "./choices";
import { RegionQuest, ensurePuff, ensureTexture } from "./regionQuest";
import * as lines from "./lanternDialogue";

const REGION = { left: 1920, right: 2752, top: 1280, bottom: 1792 };
const CENTER_X = (REGION.left + REGION.right) / 2;
const VIEW = { y: 1546, width: 860 };
const TOP_Y = 1412;
const HANG = { stepX: 58, stepY: 66 };
const SHELF = { x: 2070, y: 1752, step: 48, width: 400 };
const HERO_SPOT = { x: 2020, y: 1762 };
const FLAME_MS = 280;
const REVEAL_MS = 1300;

const CORD = 0x4a3a22;
const BOUGH = 0x6b4526;
const BOUGH_EDGE = 0x3a2413;
const HELD = 0x7ff4ff;

const KEYS = {
  a: "left", arrowleft: "left", d: "right", arrowright: "right",
  w: "front", arrowup: "front", s: "back", arrowdown: "back", l: "light",
};

const paintLantern = (paper, shade, rim) => (context) => {
  const row = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  row(rim, 11, 0, 8, 4);
  row(rim, 6, 4, 18, 3);
  row(shade, 3, 7, 24, 22);
  row(shade, 1, 11, 28, 14);
  row(paper, 5, 8, 20, 20);
  row(paper, 3, 12, 24, 12);
  row(shade, 5, 13, 20, 1);
  row(shade, 5, 22, 20, 1);
  row(rim, 6, 29, 18, 3);
  row(rim, 14, 32, 2, 5);
};

/**
 * Verdant Arbor, Quest 12: light a tree of lanterns row by row, by keeping the ones
 * still to light in a line. Rules live in puzzles/lanternTree.js; this draws them
 * and reads the keys.
 */
export class LanternQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0xffc457);
    this.rules = lines.RULES;
    this.challengeId = "breadth-first";
    this.isBriefed = !!saved?.quest12Discovered;
    this.isLit = !!saved?.quest12PhysicalSolved;
    this.isSolved = !!saved?.quest12Solved;
    this.state = createLanterns(saved?.quest12Data?.stage ?? 0);
    this.isFlying = false;

    const { objects } = map.getObjectLayer("Lantern Tree");
    this.grandmaster = objects.find((o) => o.name === "lanterns_grandmaster");
    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addGrandmaster(this.grandmaster);

    ensureTexture(scene, "lantern-dark", 30, 37, paintLantern("#59607a", "#3d4359", "#23202b"));
    ensureTexture(scene, "lantern-lit", 30, 37, paintLantern("#ffd76a", "#e8953a", "#5a2f16"));
    ensurePuff(scene, "root-light", "rgba(255, 226, 140, 1)", "rgba(255, 180, 60, 0)");

    this.shade = scene.add.rectangle(CENTER_X, (REGION.top + REGION.bottom) / 2, REGION.right - REGION.left, REGION.bottom - REGION.top, 0x05070f)
      .setDepth(1).setAlpha(0);
    this.cords = scene.add.graphics().setDepth(2);
    this.drawn = [];
    this.createPanel();
    this.refresh();
  }

  /** The brambles pull back when the quest before this one is solved. */
  open(isAlreadyOpen = false) {
    super.open();
    this.scene.clearBrambles("lantern", isAlreadyOpen);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  isDark() {
    return this.isActive && this.state.isDark && this.state.phase === "lighting";
  }

  placeOf(i) {
    const { lanterns } = this.state;
    const { column, row } = lanterns[i];
    return { x: CENTER_X + (column - (lanterns.length - 1) / 2) * HANG.stepX, y: TOP_Y + row * HANG.stepY };
  }

  describePanel() {
    const { stage, phase, lanterns, at, held, litCount } = this.state;
    const title = `TREE ${stage + 1} OF ${STAGE_COUNT}     LIT ${litCount} OF ${lanterns.length}`;
    if (phase === "done") return [title, "Every row is lit", "From the top to the bottom"];
    if (phase === "lost") return [title, "...", ""];
    if (held) return [title, `You hold the ${held} one`, "[W] Front of the line   [S] Back of the line   [Q] Leave"];
    const main = at === null ? "The top one is first in line" : `Lantern ${lanterns[at].brightness} is lit`;
    return [title, main, "[A] Take the left one   [D] Take the right one   [L] Light the next in line   [Q] Leave"];
  }

  drawLantern(x, y, { number = "", isLit = false, isHeld = false, isInLine = false }) {
    const { scene } = this;
    if (isLit) this.drawn.push(scene.add.image(x, y, "root-light").setDepth(3).setScale(0.9).setAlpha(0.8));
    this.drawn.push(scene.add.image(x, y, isLit ? "lantern-lit" : "lantern-dark").setDepth(4).setAlpha(isInLine ? 0.45 : 1));
    this.drawn.push(this.addNumber(x, y, "15px").setText(number).setDepth(5).setStroke("#1a0508", 4).setAlpha(isInLine ? 0.45 : 1));
    if (isHeld) this.cords.lineStyle(3, HELD).strokeRoundedRect(x - 19, y - 23, 38, 46, 6);
  }

  refresh() {
    const { lanterns, at, held, litCount } = this.state;
    const isDark = this.isDark();
    this.fade(this.shade, isDark ? 0.75 : 0);
    this.cords.clear();
    this.drawn.forEach((part) => part.destroy());
    this.drawn = [];

    const shown = at ?? 0;
    const below = [lanterns[shown].left, lanterns[shown].right];
    const isSeen = (i) => !isDark || i === shown || (at !== null && below.includes(i));

    if (!isDark) this.drawBough(this.placeOf(0));
    lanterns.forEach(({ left, right }, i) => {
      if (isDark && (i !== shown || at === null)) return;
      const from = this.placeOf(i);
      for (const side of [left, right]) {
        if (side === null) continue;
        const to = this.placeOf(side);
        this.cords.lineStyle(3, isDark ? 0x8a744c : CORD).lineBetween(from.x, from.y + 14, to.x, to.y - 16);
      }
    });
    lanterns.forEach(({ brightness }, i) => {
      if (!isSeen(i)) return;
      const { x, y } = this.placeOf(i);
      const isLit = this.isLit || i < litCount;
      this.drawLantern(x, y, {
        number: isDark && !isLit ? "?" : brightness,
        isLit,
        isInLine: this.isActive && this.state.line.includes(i), // it is on the shelf already
        isHeld: held !== null && i === lanterns[at][held],
      });
    });
    if (this.isActive) this.drawLine();
    this.updatePanel();
  }

  /** The branch that the top lantern hangs from. */
  drawBough({ x, y }) {
    const curve = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(REGION.right + 30, y + 30),
      new Phaser.Math.Vector2(REGION.right - 90, y - 60),
      new Phaser.Math.Vector2(x - 40, y - 48),
    );
    const points = curve.getPoints(16);
    this.cords.lineStyle(20, BOUGH_EDGE).strokePoints(points);
    this.cords.lineStyle(13, BOUGH).strokePoints(points);
    this.cords.lineStyle(3, CORD).lineBetween(x, y - 46, x, y - 16);
  }

  /** The lanterns waiting their turn, on a shelf beside the hero, the front one first. */
  drawLine() {
    const { x, y, step, width } = SHELF;
    this.cords.fillStyle(BOUGH_EDGE).fillRect(x - 30, y + 18, width, 9);
    this.cords.fillStyle(BOUGH).fillRect(x - 30, y + 18, width, 5);
    const label = (text, atX, originX) => this.drawn.push(
      this.addNumber(atX, y, "13px").setText(text).setOrigin(originX, 0).setPosition(atX, y + 21).setColor("#ffe2a8").setDepth(5).setStroke("#1a0508", 4),
    );
    label("FRONT", x - 26, 0);
    label("BACK", x + width - 34, 1);
    this.state.line.forEach((i, place) => {
      this.drawLantern(x + place * step, y, { number: this.state.isDark && i !== 0 ? "?" : this.state.lanterns[i].brightness });
    });
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle(CENTER_X, VIEW.y, VIEW.width);
    audio.sfx("reveal");
    this.startTree(this.state.stage);
    this.walkHeroTo(HERO_SPOT.x, HERO_SPOT.y, "right");
  }

  startTree(stage) {
    this.state = createLanterns(stage);
    this.refresh();
  }

  talkToGrandmaster() {
    const { scene } = this;
    if (this.isSolved) {
      scene.startDialogue(lines.AT_REST);
    } else if (this.isLit) {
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
      scene.startDialogue(withChoice(lines.BRIEFING, "lantern"), () => {
        this.isBriefed = true;
        scene.triggerAutosave();
        this.begin();
        scene.startDialogue(lines.RULES);
      });
    }
  }

  isBusy() {
    return this.isWalking || this.isFlying || this.state.phase !== "lighting" || this.scene.isDialogueActive;
  }

  handleTyping({ key, repeat }) {
    const move = KEYS[key.toLowerCase()];
    if (!this.isActive || this.isBusy() || repeat || !move) return;

    const before = this.state;
    let after;
    if (move === "light") after = lightNext(before);
    else if (move === "front" || move === "back") after = putInLine(before, move);
    else after = pick(before, move);

    if (after === before) {
      audio.sfx("wrong"); // nothing there, already in line, or the hero's hands are full
    } else if (move === "light" && before.line.length > 0) {
      this.sendFlame(after);
    } else {
      this.state = after;
      if (after.phase === "lost") this.loseTree();
      else {
        audio.sfx("tin");
        this.refresh();
      }
    }
  }

  /** The flame flies from the front of the line to where that lantern hangs. */
  sendFlame(after) {
    const { x, y } = this.placeOf(this.state.line[0]);
    const flame = this.scene.add.image(SHELF.x, SHELF.y, "root-light").setScale(0.5).setDepth(6);
    this.isFlying = true;
    audio.sfx("flame");
    this.scene.tweens.add({
      targets: flame, x, y,
      duration: FLAME_MS,
      ease: "Sine.easeOut",
      onComplete: () => {
        flame.destroy();
        this.isFlying = false;
        this.state = after;
        if (after.phase === "lost") this.loseTree();
        else this.showLit();
      },
    });
  }

  showLit() {
    audio.sfx("ignite");
    this.refresh();
    if (this.state.phase !== "done") return;
    audio.sfx("success");
    this.scene.time.delayedCall(REVEAL_MS, () => this.finishTree());
  }

  loseTree() {
    const { state } = this;
    this.refresh();
    const reason = explainMistake(state);
    this.handleLoss(reason, lines.lost(reason), () => this.startTree(state.stage));
  }

  finishTree() {
    const { scene } = this;
    const next = this.state.stage + 1;
    if (next < STAGE_COUNT) {
      this.startTree(next);
      scene.triggerAutosave();
      scene.startDialogue(lines.NEXT_TREE[next]);
      return;
    }
    this.isLit = true;
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.LIT);
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();
    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      audio.sfx("fanfare");
      scene.time.delayedCall(700, () => scene.startDialogue(lines.AWAKE));
    });
  }

  isInside(feetX, feetY) {
    return feetX > REGION.left && feetX < REGION.right && feetY > REGION.top && feetY < REGION.bottom + 20;
  }

  musicAt(feetX, feetY) {
    return this.isInside(feetX, feetY) && !this.isSolved ? "lanterns" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    if (this.isActive) {
      if (!this.isBusy() && Phaser.Input.Keyboard.JustDown(this.scene.qKey)) this.closePuzzle();
      return true;
    }

    if (this.isInside(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE LANTERN TREE", "please take a number");
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isLit) prompt = "[E] Take the flame";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  getProgress() {
    return {
      quest12Discovered: this.isBriefed,
      quest12PhysicalSolved: this.isLit,
      quest12Solved: this.isSolved,
      breadthFirstUnlocked: this.isSolved,
      quest12Data: { stage: this.state.stage },
    };
  }
}
