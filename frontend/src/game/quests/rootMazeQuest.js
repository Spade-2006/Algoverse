import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import { STAGE_COUNT, createMaze, explainMistake, goDown, goUp, light } from "../puzzles/rootMaze";
import { RegionQuest, ensurePuff, ensureTexture } from "./regionQuest";
import * as lines from "./arborDialogue";

const REGION = { left: 128, right: 960, top: 1280, bottom: 1792 };
const CENTER_X = (REGION.left + REGION.right) / 2;
const VIEW = { y: 1546, width: 860 };
const TOP_Y = 1420;
const ROOT = { stepX: 58, stepY: 74, knot: 9 };
const REVEAL_MS = 1300;

const BARK = 0x6b4526;
const BARK_EDGE = 0x3a2413;
const LIGHT = 0xffd76a;

const KEYS = { a: "left", arrowleft: "left", d: "right", arrowright: "right", w: "up", arrowup: "up", l: "light" };
const CAME_FROM = {
  above: "You came down to this knot",
  left: "You came back from the left",
  right: "You came back from the right",
};

function paintBucket(context) {
  const row = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  row("#3a2413", 4, 0, 14, 2);
  row("#3a2413", 2, 2, 2, 6);
  row("#3a2413", 18, 2, 2, 6);
  row("#c9a15a", 9, 0, 4, 2); // where the handle has been mended
  row("#3a2413", 1, 8, 20, 15);
  row("#8a5a30", 3, 10, 16, 12);
  row("#a87440", 3, 10, 4, 12);
  row("#7d8496", 1, 12, 20, 2);
  row("#7d8496", 1, 19, 20, 2);
}

/**
 * Verdant Arbor, Quest 11: light the knots of a root maze from left to right.
 * Rules live in puzzles/rootMaze.js; this draws them and reads the keys.
 */
export class RootMazeQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0x9fd67a);
    this.challengeId = "depth-first";
    this.isBriefed = !!saved?.quest11Discovered;
    this.isLit = !!saved?.quest11PhysicalSolved;
    this.isSolved = !!saved?.quest11Solved;
    this.state = createMaze(saved?.quest11Data?.stage ?? 0);

    const { objects } = map.getObjectLayer("Root Maze");
    const find = (name) => objects.find((o) => o.name === name);
    this.grandmaster = find("roots_grandmaster");
    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addGrandmaster(this.grandmaster);

    ensureTexture(scene, "old-bucket", 22, 24, paintBucket);
    ensurePuff(scene, "root-light", "rgba(255, 226, 140, 1)", "rgba(255, 180, 60, 0)");
    const bucket = find("bucket");
    scene.add.image(bucket.x, bucket.y, "old-bucket").setOrigin(0.5, 1).setScale(1.4).setDepth(bucket.y);

    this.shade = scene.add.rectangle(CENTER_X, (REGION.top + REGION.bottom) / 2, REGION.right - REGION.left, REGION.bottom - REGION.top, 0x070a05)
      .setDepth(1).setAlpha(0);
    this.roots = scene.add.graphics().setDepth(2);
    this.lights = [];
    this.createPanel();
    this.refresh();
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  isDark() {
    return this.isActive && this.state.isDark && this.state.phase === "walking";
  }

  /** Knots are numbered from left to right, so the number gives the column. */
  knotAt(i) {
    const { knots } = this.state;
    return { x: CENTER_X + (i - (knots.length - 1) / 2) * ROOT.stepX, y: TOP_Y + knots[i].depth * ROOT.stepY };
  }

  describePanel() {
    const { stage, phase, knots, at, litCount, cameFrom } = this.state;
    const title = `ROOTS ${stage + 1} OF ${STAGE_COUNT}     LIGHTS ${litCount} OF ${knots.length}`;
    if (phase === "done") return [title, "Every knot is lit", "From left to right"];
    if (phase === "lost") return [title, "...", ""];
    const where = this.isWalking ? "..." : `${CAME_FROM[cameFrom]}${at < litCount ? ". It is lit" : ""}`;
    return [title, where, "[A] Left side   [D] Right side   [W] Back up   [L] Light this knot   [Q] Leave"];
  }

  /** Draws the roots with a bend, so that they look grown. `reach` cuts them short. */
  drawRoot(from, to, reach = 1) {
    const curve = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(from.x, from.y),
      new Phaser.Math.Vector2(to.x, (from.y + to.y) / 2 - 8),
      new Phaser.Math.Vector2(to.x, to.y),
    );
    const points = Array.from({ length: 13 }, (_, i) => curve.getPoint((i / 12) * reach));
    this.roots.lineStyle(13, BARK_EDGE).strokePoints(points);
    this.roots.lineStyle(8, BARK).strokePoints(points);
  }

  refresh() {
    const { knots, at, litCount } = this.state;
    const isDark = this.isDark();
    this.fade(this.shade, isDark ? 0.75 : 0);
    this.roots.clear();
    this.lights.forEach((glow) => glow.destroy());
    this.lights = [];

    const trunk = this.knotAt(knots.findIndex(({ parent }) => parent === null));
    if (!isDark) this.drawRoot({ x: trunk.x + 10, y: TOP_Y - 70 }, trunk);
    knots.forEach(({ left, right }, i) => {
      if (isDark && i !== at) return;
      for (const side of [left, right]) if (side !== null) this.drawRoot(this.knotAt(i), this.knotAt(side), isDark ? 0.45 : 1);
    });
    knots.forEach((_, i) => {
      if (isDark && i !== at) return;
      const { x, y } = this.knotAt(i);
      const isLit = this.isLit || i < litCount;
      this.roots.fillStyle(BARK_EDGE).fillCircle(x, y, ROOT.knot + 3);
      this.roots.fillStyle(isLit ? LIGHT : 0x8a5a30).fillCircle(x, y, ROOT.knot);
      if (isLit) this.lights.push(this.scene.add.image(x, y, "root-light").setScale(0.75).setDepth(3).setAlpha(0.85));
    });
    this.updatePanel();
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle(CENTER_X, VIEW.y, VIEW.width);
    audio.sfx("reveal");
    this.startMaze(this.state.stage);
  }

  startMaze(stage) {
    this.state = createMaze(stage);
    this.walkToKnot();
  }

  walkToKnot() {
    const { x, y } = this.knotAt(this.state.at);
    this.walkHeroTo(x, y + 4, "down");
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
      scene.startDialogue(lines.BRIEFING, () => {
        this.isBriefed = true;
        scene.triggerAutosave();
        this.begin();
        scene.startDialogue(lines.RULES);
      });
    }
  }

  isBusy() {
    return this.isWalking || this.state.phase !== "walking" || this.scene.isDialogueActive;
  }

  handleTyping({ key, repeat }) {
    const move = KEYS[key.toLowerCase()];
    if (!this.isActive || this.isBusy() || repeat || !move) return;

    const before = this.state;
    if (move === "light") this.state = light(before);
    else if (move === "up") this.state = goUp(before);
    else this.state = goDown(before, move);

    if (this.state === before) audio.sfx("wrong"); // no root there, or already lit
    else if (this.state.phase === "lost") this.loseMaze();
    else if (move === "light") this.showLight();
    else {
      audio.sfx("move");
      this.walkToKnot();
    }
  }

  showLight() {
    audio.sfx("select");
    this.refresh();
    if (this.state.phase !== "done") return;
    audio.sfx("success");
    this.scene.time.delayedCall(REVEAL_MS, () => this.finishMaze());
  }

  loseMaze() {
    const { state } = this;
    this.refresh();
    audio.sfx("wrong");
    this.scene.cameras.main.shake(300, 0.004);
    this.scene.startDialogue(lines.lost(explainMistake(state)), () => this.startMaze(state.stage));
  }

  finishMaze() {
    const { scene } = this;
    const next = this.state.stage + 1;
    if (next < STAGE_COUNT) {
      this.startMaze(next);
      scene.triggerAutosave();
      scene.startDialogue(lines.NEXT_MAZE[next]);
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
      audio.sfx("gate");
      scene.time.delayedCall(700, () => scene.startDialogue(lines.AWAKE));
    });
  }

  isInside(feetX, feetY) {
    return feetX > REGION.left && feetX < REGION.right && feetY > REGION.top && feetY < REGION.bottom + 20;
  }

  musicAt(feetX, feetY) {
    return this.isInside(feetX, feetY) && !this.isSolved ? "roots" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    if (this.isActive) {
      if (!this.isBusy() && Phaser.Input.Keyboard.JustDown(this.scene.qKey)) this.closePuzzle();
      return true;
    }

    if (this.isInside(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE ROOT MAZE", "up is out, out is up");
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isLit) prompt = "[E] Take the lamp";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  getProgress() {
    return {
      quest11Discovered: this.isBriefed,
      quest11PhysicalSolved: this.isLit,
      quest11Solved: this.isSolved,
      depthFirstUnlocked: this.isSolved,
      quest11Data: { stage: this.state.stage },
    };
  }
}
