import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import { freshStart } from "./freshStart";

/** How far a puzzle reaches above and below its middle, for each step of its width. */
const ABOVE = 0.2;
const BELOW = 0.32;
// The pixel font's 8 looks like &, and its 2 like 8, so numbers use another one
export const NUMBER_FONT = 'Consolas, "Courier New", monospace';
const WALK_SPEED = 260;

/** Shapes are built anew for every frame, seen or not. This leaves them out while the camera is somewhere else. */
export function drawOnlyNear(graphics, { x, y }, reachX = 620, reachY = 460) {
  const willRender = graphics.willRender;
  graphics.willRender = function isSeen(camera) {
    const view = camera.worldView;
    const isNear = view.right > x - reachX && view.x < x + reachX && view.bottom > y - reachY && view.y < y + reachY;
    return isNear && willRender.call(this, camera);
  };
  return graphics;
}

/** Boxes with corners in steps, like the rest of the pixels. The smooth ones cost a hundred points for each corner, in every frame. */
const STEPS = 3;
export function withPixelCorners(graphics) {
  graphics.fillRoundedRect = (x, y, width, height, radius) => {
    const step = radius / STEPS;
    for (let i = 0; i < STEPS; i++) {
      const inset = radius * (1 - Math.sqrt(1 - (1 - (i + 0.5) / STEPS) ** 2));
      graphics.fillRect(x + inset, y + i * step, width - 2 * inset, step);
      graphics.fillRect(x + inset, y + height - (i + 1) * step, width - 2 * inset, step);
    }
    return graphics.fillRect(x, y + radius, width, height - 2 * radius);
  };
  return graphics;
}

/** Paints a texture once and keeps it for the whole game. */
export function ensureTexture(scene, name, width, height, paint) {
  if (scene.textures.exists(name)) return;
  const canvas = scene.textures.createCanvas(name, width, height);
  paint(canvas.context);
  canvas.refresh();
}

/** A soft round puff that fades from one colour to another. */
export function ensurePuff(scene, name, inner, outer) {
  ensureTexture(scene, name, 96, 96, (context) => {
    const gradient = context.createRadialGradient(48, 48, 2, 48, 48, 48);
    gradient.addColorStop(0, inner);
    gradient.addColorStop(1, outer);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 96, 96);
  });
}

const BARK = { edge: 0x3a2413, fill: 0x6b4526 };

/** Draws a root, branch or trail with a bend, so that it looks grown. `reach` cuts it short. */
export function drawBranch(graphics, from, to, reach = 1, { edge, fill } = BARK) {
  const curve = new Phaser.Curves.QuadraticBezier(
    new Phaser.Math.Vector2(from.x, from.y),
    new Phaser.Math.Vector2(to.x, (from.y + to.y) / 2 - 8),
    new Phaser.Math.Vector2(to.x, to.y),
  );
  const points = Array.from({ length: 13 }, (_, i) => curve.getPoint((i / 12) * reach));
  graphics.lineStyle(13, edge).strokePoints(points);
  graphics.lineStyle(8, fill).strokePoints(points);
}

/**
 * What every quest from the Crimson Mist Corridor on shares: solid scenery, the panel at the top of
 * the screen, the camera while a puzzle is open, walking the hero, and typing
 * numbers.
 *
 * A subclass sets `challengeId`, fills in `describePanel()` and `refresh()`, and
 * reports its own save flags from `getProgress()`. The scene calls `open()` once
 * the quest before it is solved.
 *
 * Its `state` comes from the rules and is never changed in place. One mistake ends a round, and
 * `handleLoss()` then starts it over with another puzzle.
 */
export class RegionQuest {
  constructor(scene, panelColor) {
    this.scene = scene;
    this.panelColor = panelColor;
    this.isActive = false;
    this.isOpen = false;
    this.isWalking = false;
    this.typed = "";
    this.rules = []; // what the Old Book says when [H] is pressed
    this.hasLost = false;

    this.onKeyDown = (event) => {
      if (event.key.toLowerCase() !== "h") this.handleTyping(event);
    };
    scene.input.keyboard.on("keydown", this.onKeyDown);
  }

  /** Where the hero is needed next. Only the second and third hint tell. */
  goal() {
    return this.grandmaster;
  }

  isBusy() {
    return this.isWalking || this.scene.isDialogueActive;
  }

  /** The puzzle is done, and the Code Trial isn't. */
  get isWaitingForCode() {
    return !!this.hasHeardLesson && !this.isSolved;
  }

  currentRules() {
    return this.rules;
  }

  // ─── Mistakes ────────────────────────────────────────────────────────────
  /**
   * Explains a mistake, and starts the round over with another puzzle. Everything that
   * `lostLines` have to say is said only once; after that the `reason` is enough.
   */
  handleLoss(reason, lostLines, restart, whatNow = freshStart()) {
    const { scene } = this;
    this.showMistake();
    scene.cameras.main.shake(300, 0.004);
    const lines = this.hasLost ? [{ speaker: "Grandmaster", text: reason }] : lostLines;
    this.hasLost = true;
    scene.startDialogue([...lines, ...whatNow], restart);
  }

  showMistake() {
    this.roundId++;
    audio.sfx("wrong");
  }

  // ─── World ───────────────────────────────────────────────────────────────
  addBlock(x, y, width, height, onTouch) {
    return this.scene.addBlock(x, y, width, height, onTouch);
  }

  addScenery(type, x, y) {
    return this.scene.addScenery(type, x, y);
  }

  addGrandmaster({ x, y }) {
    const block = this.addBlock(x, y, 40, 24);
    return this.scene.add.image(x, y, "grandmaster-idle").setScale(0.075).setOrigin(0.5, 0.78).setDepth(y).setData("block", block);
  }

  /** Puts the Grandmaster somewhere else. */
  moveGrandmaster(image, { x, y }) {
    image.setPosition(x, y).setDepth(y);
    const block = image.getData("block").setPosition(x, y);
    block.body.updateFromGameObject();
  }

  addNumber(x, y, size) {
    return this.scene.add.text(x, y, "", { fontFamily: NUMBER_FONT, fontStyle: "bold", fontSize: size, color: "#ffffff" })
      .setOrigin(0.5).setDepth(y + 400).setStroke("#1a0508", 6);
  }

  open() {
    this.isOpen = true;
  }

  blast(x, y, scale = 1) {
    ensurePuff(this.scene, "blast-puff", "rgba(255, 214, 120, 1)", "rgba(230, 80, 20, 0)");
    const flash = this.scene.add.image(x, y, "blast-puff").setDepth(y + 350).setScale(0.3 * scale);
    this.scene.tweens.add({ targets: flash, scale: 1.3 * scale, alpha: 0, duration: 450, onComplete: () => flash.destroy() });
  }

  /** Walks the hero to a spot during a puzzle, and leaves them facing one way. */
  walkHeroTo(x, feetY, facing) {
    const { scene } = this;
    const { player } = scene;
    const y = player.y + feetY - player.body.bottom;
    const distance = Phaser.Math.Distance.Between(player.x, player.y, x, y);

    this.isWalking = true;
    this.refresh();
    player.setDepth(feetY);
    if (distance > 4) player.anims.play(x < player.x ? "plains-walk-left" : "plains-walk-right", true);
    scene.tweens.add({
      targets: player, x, y,
      duration: (distance / WALK_SPEED) * 1000,
      onComplete: () => {
        this.isWalking = false;
        player.anims.stop();
        player.setTexture(scene.idleTexture[facing]);
        scene.lastFacing = facing;
        this.refresh();
      },
    });
  }

  fade(target, alpha) {
    this.scene.tweens.killTweensOf(target);
    this.scene.tweens.add({ targets: target, alpha, duration: 500 });
  }

  isNear(feetX, feetY, { x, y }) {
    return Phaser.Math.Distance.Between(feetX, feetY, x, y) < 80;
  }

  /** Shows a prompt, and runs the action when [E] is pressed. */
  offer(prompt, action) {
    this.scene.offer(prompt, action);
  }

  // ─── Panel ───────────────────────────────────────────────────────────────
  /** What the panel says. The keys in `panelHelp` are also what a phone shows as buttons. */
  createPanel() {
    this.panelTitle = { text: "" };
    this.panelMain = { text: "" };
    this.panelHelp = { text: "" };
    this.roundId = 0;
    this.tension = 0;
  }

  updatePanel() {
    const { hud } = this.scene;
    const lines = this.isActive ? this.describePanel() : ["", "", ""];
    const [title, main, help] = lines;
    const roundOf = (text) => text.split(/ {3,}/)[0];
    if (roundOf(title) !== roundOf(this.panelTitle.text)) this.roundId++; // the third hint is for one puzzle only
    this.panelTitle.text = title;
    this.panelMain.text = main;
    this.panelHelp.text = help;

    const [, at, count] = title.match(/(\d+) OF (\d+)/) ?? [];
    this.tension = !this.isActive ? 0 : at && at === count ? 2 : 1;
    if (this.isActive) hud.showPanel(this, lines, this.panelColor);
    else hud.hidePanel(this);
  }

  // ─── Typing ──────────────────────────────────────────────────────────────
  /** Whether the puzzle is waiting for a number. */
  canType() {
    return false;
  }

  maxNumber() {
    return 99;
  }

  handleTyping({ key }) {
    if (!this.isActive || this.isWalking || this.scene.isDialogueActive || !this.canType()) return;
    if (/^[0-9]$/.test(key) && this.typed.length < 2 && Number(this.typed + key) <= this.maxNumber()) this.typed += key;
    else if (key === "Backspace") this.typed = this.typed.slice(0, -1);
    else return;
    audio.sfx("select");
    this.refresh();
  }

  /** A click or a tap on the world while the puzzle is open. */
  handleClick() {}

  // ─── Opening and closing the puzzle ──────────────────────────────────────
  openPuzzle(centerX, centerY, viewWidth) {
    const { scene } = this;
    const camera = scene.cameras.main;
    this.isActive = true;
    this.typed = "";
    this.previousZoom = camera.zoom;

    camera.stopFollow();
    this.refresh();
    // The window of the puzzle is drawn first, because the puzzle has to fit below it
    scene.events.once("postupdate", () => {
      // The region may have been left in the same frame, and then this camera is gone
      if (!this.isActive || scene.cameras.main !== camera) return;
      const { width, height } = scene.scale;
      const top = scene.hud.panelBottom();
      camera.setZoom(Math.min(camera.zoom, width / viewWidth, (height - top) / (viewWidth * (ABOVE + BELOW))));
      const lowest = centerY - viewWidth * ABOVE + (height / 2 - top) / camera.zoom;
      camera.pan(centerX, Math.min(centerY, lowest), 600, "Sine.easeInOut");
    });
  }

  closePuzzle() {
    const camera = this.scene.cameras.main;
    this.isActive = false;
    camera.setZoom(this.previousZoom);
    camera.startFollow(this.scene.player, true, 0.12, 0.12);
    this.refresh();
  }

  destroy() {
    this.scene.input.keyboard?.off("keydown", this.onKeyDown);
  }
}
