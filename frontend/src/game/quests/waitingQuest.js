import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import { STAGE_COUNT, createLine, explainMistake, isArrival, place, pour, serve } from "../puzzles/waitingHall";
import { withChoice } from "./choices";
import { RegionQuest, ensureTexture } from "./regionQuest";
import * as lines from "./waitingDialogue";

const REGION = { left: 1344, right: 2016, top: 192, bottom: 576 };
const VIEW_WIDTH = 800; // world width that shows the whole hall
const PILES = { left: { x: 1590 }, right: { x: 1790 } };
const PILE_Y = 536; // where the lowest tablet of a pile lies
const TABLET = { width: 92, height: 20, step: 22 };
const HERO_SPOT = { x: 1690, y: 548 };
const VISITOR = { x: 1460, y: 548 };
const DOOR = { x: 1930, y: 548 };
const MOVE_MS = 220;
const POUR_GAP_MS = 90;
const REVEAL_MS = 1100;

const SPIRIT_GLOW = 0x4f86b8;
const SIDES = { 1: "left", 2: "right" };
const POURS = { p: "left", o: "right" };
const OTHER = { left: "right", right: "left" };

const asNumber = (ticket) => ticket.toLocaleString("en-US");

function paintTablet(context) {
  const { width, height } = TABLET;
  const row = (color, x, y, w, h) => {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  };
  row("#14161f", 0, 0, width, height);
  row("#8d93a8", 2, 2, width - 4, height - 4);
  row("#b4bace", 2, 2, width - 4, 2);
  row("#666c82", 2, height - 4, width - 4, 2);
}

/**
 * Temple of Echoes, Quest 9: serve a line in order with nothing but two piles.
 * Rules live in puzzles/waitingHall.js; this draws them and reads the keys.
 */
export class WaitingQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0xe89a6a);
    this.rules = lines.RULES;
    this.challengeId = "queue";
    this.isBriefed = !!saved?.quest9Discovered;
    this.isServed = !!saved?.quest9PhysicalSolved;
    this.isSolved = !!saved?.quest9Solved;
    this.state = createLine(saved?.quest9Data?.stage ?? 0);

    const { objects } = map.getObjectLayer("Waiting Hall");
    this.grandmaster = objects.find((o) => o.name === "waiting_grandmaster");
    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addGrandmaster(this.grandmaster);
    ensureTexture(scene, "queue-tablet", TABLET.width, TABLET.height, paintTablet);

    this.shade = scene.add.rectangle(
      (REGION.left + REGION.right) / 2, (REGION.top + REGION.bottom) / 2,
      REGION.right - REGION.left, REGION.bottom - REGION.top, 0x05060c,
    ).setDepth(3).setAlpha(0);
    this.line = objects.filter((o) => o.name === "waiting_spirit").map(({ x, y }) => this.addSpirit(x, y, 0.55));
    this.visitor = this.addSpirit(VISITOR.x, VISITOR.y, 0);
    this.leaver = this.addSpirit(DOOR.x, DOOR.y, 0);
    this.pileNames = Object.entries(PILES).map(([side, { x }], i) => (
      this.addNumber(x, PILE_Y + 18, "14px").setText(`[${i + 1}] ${side.toUpperCase()}`).setColor("#7ff4ff")
    ));
    this.tablets = { left: [], right: [] };
    this.createPanel();
    if (this.isServed) this.line.forEach((spirit) => spirit.setVisible(false));
    this.refresh();
  }

  addSpirit(x, y, alpha) {
    const { scene } = this;
    return scene.add.sprite(x, y, scene.idleTexture.right).setOrigin(0.5, 1).setScale(scene.player.scale)
      .setTint(SPIRIT_GLOW).setTintMode(Phaser.TintModes.SCREEN).setAlpha(alpha).setDepth(y);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  isDark() {
    return this.isActive && this.state.isDark && this.state.phase === "waiting";
  }

  describePanel() {
    const { stage, phase, liftsLeft, nextTicket, nextServed } = this.state;
    const title = `LINE ${stage + 1} OF ${STAGE_COUNT}${liftsLeft === null ? "" : `     LIFTS LEFT ${liftsLeft}`}`;
    if (phase === "served") return [title, "Everyone was served", "In order"];
    const pours = "[P] Pour left onto right   [O] Pour right onto left   [Q] Leave";
    if (isArrival(this.state)) return [title, `Number ${asNumber(nextTicket)} arrives`, `[1] [2] Put on a pile   ${pours}`];
    return [title, `Now serving: ${asNumber(nextServed)}`, `[1] [2] Serve the top   ${pours}`];
  }

  refresh() {
    this.fade(this.shade, this.isDark() ? 0.65 : 0);
    this.pileNames.forEach((name) => name.setVisible(this.isActive));
    this.drawPiles();
    this.updatePanel();

    const arrives = this.isActive && this.state.phase === "waiting" && isArrival(this.state);
    this.scene.tweens.killTweensOf(this.visitor);
    this.visitor.setAlpha(arrives ? 0.8 : 0);
    this.held?.destroy();
    this.held = arrives ? this.addTablet(VISITOR.x, VISITOR.y - 72, this.state.nextTicket) : null;
  }

  addTablet(x, y, ticket) {
    const { scene } = this;
    const label = this.addNumber(0, 0, "15px").setText(ticket === null ? "" : asNumber(ticket)).setStroke("#1a1c26", 4);
    return scene.add.container(x, y, [scene.add.image(0, 0, "queue-tablet"), label]).setDepth(REGION.bottom + 20);
  }

  slot(side, i) {
    return { x: PILES[side].x, y: PILE_Y - 12 - i * TABLET.step };
  }

  drawPiles() {
    for (const side of Object.keys(PILES)) {
      this.tablets[side].forEach((tablet) => tablet.destroy());
      const pile = this.isActive ? this.state[side] : [];
      this.tablets[side] = pile.map((ticket, i) => {
        const { x, y } = this.slot(side, i);
        const isHidden = this.isDark() && i < pile.length - 1;
        return this.addTablet(x, y, isHidden ? null : ticket);
      });
    }
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle((REGION.left + REGION.right) / 2, (REGION.top + REGION.bottom) / 2 - 30, VIEW_WIDTH);
    audio.sfx("reveal");
    this.startLine(this.state.stage);
  }

  startLine(stage) {
    this.state = createLine(stage);
    this.walkHeroTo(HERO_SPOT.x, HERO_SPOT.y, "down");
  }

  talkToGrandmaster() {
    const { scene } = this;
    if (this.isSolved) {
      scene.startDialogue(lines.AT_REST);
    } else if (this.isServed) {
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
      scene.startDialogue(withChoice(lines.BRIEFING, "waiting"), () => {
        this.isBriefed = true;
        scene.triggerAutosave();
        this.begin();
        scene.startDialogue(lines.RULES);
      });
    }
  }

  isBusy() {
    return this.isWalking || this.isMoving || this.state.phase !== "waiting" || this.scene.isDialogueActive;
  }

  handleTyping({ key, repeat }) {
    if (!this.isActive || this.isBusy() || repeat) return;
    const name = key.toLowerCase();
    if (POURS[name]) this.pour(POURS[name]);
    else if (SIDES[name] && isArrival(this.state)) this.place(SIDES[name]);
    else if (SIDES[name]) this.serve(SIDES[name]);
  }

  /** Takes on the new state, unless nothing happened or the line is lost. */
  accept(next) {
    if (next === this.state) return false;
    this.state = next;
    if (next.phase !== "lost") return true;
    this.loseLine();
    return false;
  }

  /** Plays a movement, and draws the new state once it has ended. */
  animate(duration, onDone = () => {}) {
    this.isMoving = true;
    this.updatePanel();
    this.scene.time.delayedCall(duration, () => {
      this.isMoving = false;
      this.refresh();
      onDone();
    });
  }

  place(side) {
    const count = this.state[side].length;
    if (!this.accept(place(this.state, side))) return;
    audio.sfx("tablet");
    this.scene.tweens.add({ targets: this.held, ...this.slot(side, count), duration: MOVE_MS, ease: "Sine.easeIn" });
    this.scene.tweens.add({ targets: this.visitor, alpha: 0, duration: MOVE_MS });
    this.animate(MOVE_MS + 30);
  }

  pour(from) {
    const to = OTHER[from];
    const count = this.state[to].length;
    const moving = [...this.tablets[from]].reverse();
    if (!this.accept(pour(this.state, from))) return;
    moving.forEach((tablet, i) => {
      this.scene.time.delayedCall(i * POUR_GAP_MS, () => {
        audio.sfx("tablet");
        tablet.setDepth(REGION.bottom + 40 + i);
        this.scene.tweens.add({ targets: tablet, ...this.slot(to, count + i), duration: MOVE_MS, ease: "Sine.easeInOut" });
      });
    });
    this.animate(MOVE_MS + (moving.length - 1) * POUR_GAP_MS + 60);
  }

  serve(side) {
    const tablet = this.tablets[side].at(-1);
    if (!this.accept(serve(this.state, side))) return;
    const { scene } = this;
    audio.sfx("bell");
    scene.tweens.add({ targets: tablet, x: DOOR.x, y: DOOR.y - 72, alpha: 0, duration: MOVE_MS * 2, ease: "Sine.easeIn" });
    scene.tweens.killTweensOf(this.leaver);
    this.leaver.setPosition(DOOR.x - 30, DOOR.y).setAlpha(0.8);
    scene.tweens.add({ targets: this.leaver, x: DOOR.x + 40, alpha: 0, duration: 700 });
    this.animate(MOVE_MS * 2 + 30, () => {
      if (this.state.phase !== "served") return;
      audio.sfx("success");
      scene.time.delayedCall(REVEAL_MS, () => this.finishLine());
    });
  }

  loseLine() {
    const { state } = this;
    this.refresh();
    const reason = explainMistake(state);
    this.handleLoss(reason, lines.lost(reason), () => this.startLine(state.stage));
  }

  finishLine() {
    const { scene } = this;
    const next = this.state.stage + 1;
    if (next < STAGE_COUNT) {
      this.startLine(next);
      scene.triggerAutosave();
      scene.startDialogue(lines.NEXT_LINE[next]);
      return;
    }
    this.isServed = true;
    this.line.forEach((spirit) => this.fade(spirit, 0));
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.SERVED);
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();
    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      audio.sfx("fanfare");
      scene.time.delayedCall(700, () => scene.startDialogue(lines.CLOSED));
    });
  }

  isInside(feetX, feetY) {
    return feetX > REGION.left && feetX < REGION.right && feetY > REGION.top && feetY < REGION.bottom + 20;
  }

  musicAt(feetX, feetY) {
    return this.isInside(feetX, feetY) && !this.isSolved ? "waiting" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    if (this.isActive) {
      if (!this.isBusy() && Phaser.Input.Keyboard.JustDown(this.scene.qKey)) this.closePuzzle();
      return true;
    }

    if (this.isInside(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE WAITING HALL", "please take a number");
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isServed) prompt = "[E] Mind the desk";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  getProgress() {
    return {
      quest9Discovered: this.isBriefed,
      quest9PhysicalSolved: this.isServed,
      quest9Solved: this.isSolved,
      queueUnlocked: this.isSolved,
      quest9Data: { stage: this.state.stage },
    };
  }
}
