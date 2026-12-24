import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import { makeClickable } from "../controls";
import { CHANCES, forgive } from "./secondChances";

const FONT = '"Press Start 2P", monospace';
// The pixel font's 8 looks like &, and its 2 like 8, so numbers use another one
const NUMBER_FONT = 'Consolas, "Courier New", monospace';
const PANEL_HEIGHT = 92;
const WALK_SPEED = 260;

/** Which round of a quest a state belongs to. Quests have their own word for it. */
const roundOf = ({ stage, hall, rank }) => stage ?? hall ?? rank;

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
 * Its `state` comes from the rules and is never changed in place. The ones before a mistake are
 * kept here, so that `handleLoss()` can take the mistake back. A quest that has its own way of
 * forgiving sets `chances` to null.
 */
export class RegionQuest {
  constructor(scene, panelColor) {
    this.scene = scene;
    this.panelColor = panelColor;
    this.isActive = false;
    this.isOpen = false;
    this.isWalking = false;
    this.typed = "";
    this.rules = []; // what the Grandmaster says again when [H] is pressed
    this.chances = CHANCES;
    this.past = [];

    this.onKeyDown = (event) => {
      if (event.key.toLowerCase() === "h") this.repeatRules();
      else this.handleTyping(event);
    };
    scene.input.keyboard.on("keydown", this.onKeyDown);
  }

  get state() {
    return this.currentState;
  }

  set state(next) {
    if (this.currentState && roundOf(next) !== roundOf(this.currentState)) {
      this.past = [];
      if (this.chances !== null) this.chances = CHANCES;
    }
    if (next.phase !== "lost") this.past.push(next);
    this.currentState = next;
  }

  /** Where the hero is needed next. The scene points there. */
  goal() {
    return this.grandmaster;
  }

  isBusy() {
    return this.isWalking || this.scene.isDialogueActive;
  }

  repeatRules() {
    if (this.isActive && !this.isBusy() && this.rules.length > 0) this.scene.startDialogue(this.rules);
  }

  // ─── Mistakes ────────────────────────────────────────────────────────────
  /** The state to go back to after a mistake, or nothing if there is no way back. */
  beforeMistake() {
    return this.past.at(-1);
  }

  /** Draws the state again after a mistake was taken back. */
  showAgain() {
    this.refresh();
  }

  /**
   * Explains a mistake. While there are chances left, it is then taken back. After that the
   * round starts over, with `lostLines` to say so.
   */
  handleLoss(reason, lostLines, restart) {
    const { scene } = this;
    audio.sfx("wrong");
    scene.cameras.main.shake(300, 0.004);
    const before = this.chances > 0 ? this.beforeMistake() : null;
    if (!before) {
      scene.startDialogue(lostLines, () => {
        this.chances = CHANCES;
        this.past = [];
        restart();
      });
      return;
    }
    this.chances--;
    scene.startDialogue([{ speaker: "Grandmaster", text: reason }, ...forgive(this.chances)], () => {
      this.state = before;
      this.showAgain();
    });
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
  createPanel() {
    const text = (size, color, font = NUMBER_FONT) => this.scene.add.text(0, 0, "", { fontFamily: font, fontStyle: font === FONT ? "" : "bold", fontSize: size, color, align: "center" })
      .setOrigin(0.5, 0).setScrollFactor(0).setDepth(5001);
    this.panel = this.scene.add.graphics().setScrollFactor(0).setDepth(5000);
    this.panelTitle = text("14px", "#e8a0a8");
    this.panelMain = text("26px", "#ffffff");
    this.panelHelp = text("9px", "#7ff4ff", FONT);
    [this.panelTitle, this.panelHelp].forEach(makeClickable);
  }

  updatePanel() {
    const [title, main, help] = this.isActive ? this.describePanel() : ["", "", ""];
    const hearts = this.chances ? `     ${"♥".repeat(this.chances)}` : "";
    this.panelTitle.setText(this.isActive ? `${title}${hearts}     [H] Rules` : "");
    this.panelMain.setText(main);
    this.panelHelp.setText(help);
    this.layout();
  }

  layout() {
    const { scene } = this;
    const { width, height } = scene.scale;
    const top = height / 2 - height / scene.cameras.main.zoom / 2 + 14;
    const boxWidth = Math.max(this.panelTitle.width, this.panelMain.width, this.panelHelp.width, 380) + 40;

    this.panel.clear();
    if (this.isActive) {
      this.panel.fillStyle(0x14060a, 0.94).fillRoundedRect(width / 2 - boxWidth / 2, top, boxWidth, PANEL_HEIGHT, 8);
      this.panel.lineStyle(2, this.panelColor, 1).strokeRoundedRect(width / 2 - boxWidth / 2, top, boxWidth, PANEL_HEIGHT, 8);
    }
    this.panelTitle.setPosition(width / 2, top + 11);
    this.panelMain.setPosition(width / 2, top + 32);
    this.panelHelp.setPosition(width / 2, top + 70);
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
    if (this.chances !== null) this.chances = CHANCES;
    this.previousZoom = camera.zoom;

    // Each puzzle needs a view about 0.64 times as high as it is wide, so low screens zoom out further
    const { width, height } = scene.scale;
    camera.setZoom(Math.min(camera.zoom, width / viewWidth, height / (viewWidth * 0.64)));
    camera.stopFollow();
    camera.pan(centerX, centerY, 600, "Sine.easeInOut");
    scene.layoutUI();
    this.refresh();
  }

  closePuzzle() {
    const camera = this.scene.cameras.main;
    this.isActive = false;
    camera.setZoom(this.previousZoom);
    camera.startFollow(this.scene.player, true, 0.12, 0.12);
    this.scene.layoutUI();
    this.refresh();
  }

  destroy() {
    this.scene.input.keyboard?.off("keydown", this.onKeyDown);
  }
}
