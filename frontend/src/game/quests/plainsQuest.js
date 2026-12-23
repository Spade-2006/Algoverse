import Phaser from "phaser";
import { PROPS, addProp } from "./props";

const FONT = '"Press Start 2P", monospace';
const PANEL_HEIGHT = 92;

/**
 * What every quest on the Plains shares: solid scenery, the panel at the top of
 * the screen, the camera while a puzzle is open, and typing numbers.
 *
 * A subclass sets `challengeId`, fills in `describePanel()` and `refresh()`, and
 * reports its own save flags from `getProgress()`.
 */
export class PlainsQuest {
  constructor(scene, panelColor) {
    this.scene = scene;
    this.panelColor = panelColor;
    this.isActive = false;
    this.typed = "";

    this.onKeyDown = (event) => this.handleTyping(event);
    scene.input.keyboard.on("keydown", this.onKeyDown);
  }

  // ─── World ───────────────────────────────────────────────────────────────
  addBlock(x, y, width, height, onTouch) {
    const block = this.scene.add.zone(x, y, width, height);
    this.scene.physics.add.existing(block, true);
    this.scene.physics.add.collider(this.scene.player, block, onTouch);
    return block;
  }

  addScenery(type, x, y) {
    const image = addProp(this.scene, type, x, y);
    if (PROPS[type].solid) this.addBlock(x, y - 14, image.displayWidth * 0.45, 16);
    return image;
  }

  addGrandmaster({ x, y }) {
    this.addBlock(x, y, 40, 24);
    return this.scene.add.image(x, y, "grandmaster-idle").setScale(0.075).setOrigin(0.5, 0.78).setDepth(y);
  }

  addNumber(x, y, size) {
    return this.scene.add.text(x, y, "", { fontFamily: FONT, fontSize: size, color: "#ffffff" })
      .setOrigin(0.5).setDepth(y + 400).setStroke("#1a0508", 6);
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
    this.scene.promptTextUI.setText(prompt).setVisible(true);
    if (Phaser.Input.Keyboard.JustDown(this.scene.eKey)) {
      this.scene.promptTextUI.setVisible(false);
      action();
    }
  }

  // ─── Panel ───────────────────────────────────────────────────────────────
  createPanel() {
    const text = (size, color) => this.scene.add.text(0, 0, "", { fontFamily: FONT, fontSize: size, color, align: "center" })
      .setOrigin(0.5, 0).setScrollFactor(0).setDepth(5001);
    this.panel = this.scene.add.graphics().setScrollFactor(0).setDepth(5000);
    this.panelTitle = text("9px", "#e8a0a8");
    this.panelMain = text("18px", "#ffffff");
    this.panelHelp = text("9px", "#7ff4ff");
  }

  updatePanel() {
    const [title, main, help] = this.isActive ? this.describePanel() : ["", "", ""];
    this.panelTitle.setText(title);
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
    this.panelTitle.setPosition(width / 2, top + 14);
    this.panelMain.setPosition(width / 2, top + 36);
    this.panelHelp.setPosition(width / 2, top + 70);
  }

  // ─── Opening and closing the puzzle ──────────────────────────────────────
  openPuzzle(centerX, centerY, viewWidth) {
    const { scene } = this;
    const camera = scene.cameras.main;
    this.isActive = true;
    this.typed = "";
    this.previousZoom = camera.zoom;

    camera.setZoom(Math.min(camera.zoom, scene.scale.width / viewWidth));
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
