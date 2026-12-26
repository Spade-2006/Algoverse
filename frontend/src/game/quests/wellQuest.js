import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import { STAGE_COUNT, TALLEST, addVoice, createRow, explainMistake, stopVoice } from "../puzzles/theWell";
import { addProp } from "./props";
import { withChoice } from "./choices";
import { RegionQuest, ensurePuff, ensureTexture } from "./regionQuest";
import * as lines from "./wellDialogue";

const REGION = { left: 2688, right: 3520, top: 320, bottom: 960 };
const CENTER_X = (REGION.left + REGION.right) / 2;
const VIEW = { y: 700, width: 860 };
const ROW = { y: 650, step: 58 };
const HERO_Y = 706;
const PILE = { y: 905, step: 22 };
const ARBOR_ENTRANCE = { x: 1440, y: 1690 };
const MOVE_MS = 260;
const REVEAL_MS = 1500;
const DOORWAY = { width: 60, height: 62 };

const VOICE_COLOR = 0xc9a3ff;
const ANSWERED_COLOR = "#7ff4ff";

function paintDoorway(context, isOpen) {
  const { width, height } = DOORWAY;
  const row = (color, x, y, w, h) => {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  };
  row("#23263a", 0, 0, width, height);
  row("#6d7286", 3, 3, width - 6, height - 3);
  if (!isOpen) {
    row("#4a4f64", 9, 9, width - 18, height - 9);
    row("#343849", width / 2 - 1, 9, 2, height - 9);
    return;
  }
  row("#07110c", 9, 9, width - 18, height - 9);
  [[12, 40], [19, 22], [27, 33], [35, 17], [43, 45]].forEach(([x, length], i) => {
    row(i % 2 ? "#3f6b3c" : "#5a4630", x, 9, 4, length);
    row("#6fae57", x - 2, 9 + length - 8, 5, 4);
  });
}

function paintWell(context) {
  const ring = (color, rx, ry, dy = 0) => {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(100, 50 + dy, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  };
  ring("#23263a", 100, 48, 2);
  ring("#6d7286", 96, 44);
  ring("#3a3e4e", 80, 34);
  ring("#8a7a5c", 76, 31, 1);
  ring("#a8956f", 60, 22);
}

/**
 * Temple of Echoes, Quest 10: walk a row of statues once, and find who stops each
 * voice. Rules live in puzzles/theWell.js; this draws them and reads the keys.
 */
export class WellQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, VOICE_COLOR);
    this.rules = lines.RULES;
    this.challengeId = "monotonic-stack";
    this.isBriefed = !!saved?.quest10Discovered;
    this.isAnswered = !!saved?.quest10PhysicalSolved;
    this.isSolved = !!saved?.quest10Solved;
    this.hasSeenEnding = !!saved?.quest10Data?.hasSeenEnding;
    this.state = createRow(saved?.quest10Data?.stage ?? 0);

    const { objects } = map.getObjectLayer("Well");
    const find = (name) => objects.find((o) => o.name === name);
    this.grandmaster = find("well_grandmaster");
    this.door = find("well_door");
    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addGrandmaster(this.grandmaster);

    ensureTexture(scene, "well-floor", 200, 104, paintWell);
    ensurePuff(scene, "well-light", "rgba(190, 215, 255, 0.5)", "rgba(190, 215, 255, 0)");
    ensurePuff(scene, "well-voice", "rgba(226, 204, 255, 1)", "rgba(150, 90, 230, 0)");
    ensureTexture(scene, "well-door-shut", DOORWAY.width, DOORWAY.height, (context) => paintDoorway(context, false));
    ensureTexture(scene, "well-door-open", DOORWAY.width, DOORWAY.height, (context) => paintDoorway(context, true));
    const bottom = find("well_floor");
    scene.add.image(bottom.x, bottom.y, "well-floor").setDepth(1);
    // Daylight, from a very long way up
    scene.add.image(bottom.x, bottom.y - 10, "well-light").setScale(3, 1.6).setDepth(2);
    this.doorway = scene.add.image(this.door.x, this.door.y, "well-door-shut").setOrigin(0.5, 1).setDepth(2);

    this.rowBlock = this.addBlock(CENTER_X, ROW.y - 6, ROW.step, 18);
    this.shade = scene.add.rectangle(CENTER_X, (REGION.top + REGION.bottom) / 2, REGION.right - REGION.left, REGION.bottom - REGION.top, 0x05060c)
      .setDepth(3).setAlpha(0);
    this.statues = [];
    this.pile = [];
    this.createPanel();
    this.drawRow();
    this.refresh();
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  isDark() {
    return this.isActive && this.state.isDark && this.state.phase === "walking";
  }

  statueX(i) {
    return CENTER_X + (i - (this.state.heights.length - 1) / 2) * ROW.step;
  }

  /** Builds the statues of a new row. */
  drawRow() {
    this.statues.forEach(({ parts }) => parts.forEach((part) => part.destroy()));
    this.statues = this.state.heights.map((height, i) => {
      const x = this.statueX(i);
      const image = addProp(this.scene, "statue", x, ROW.y);
      image.setScale(0.2 + height * 0.04);
      const number = this.addNumber(x, ROW.y - image.displayHeight - 10, "17px").setText(height);
      const answer = this.addNumber(x, ROW.y + 14, "13px").setColor(ANSWERED_COLOR);
      return { image, number, answer, parts: [image, number, answer] };
    });
    // One wall for the whole row, since the statues change with every row
    this.rowBlock.setSize(this.statues.length * ROW.step, 18).body.updateFromGameObject();
  }

  describePanel() {
    const { stage, phase, heights, index, pile } = this.state;
    const title = `ROW ${stage + 1} OF ${STAGE_COUNT}`;
    if (phase === "done") return [title, "Every voice has its answer", "Nobody stops the rest"];
    if (phase === "lost") return [title, "...", ""];
    const top = pile.length > 0 ? `Voice on top: ${heights[pile.at(-1)]}` : "The pile is empty";
    return [
      `${title}     STATUE ${index + 1} OF ${heights.length}`,
      `In front: ${heights[index]}     ${top}`,
      "[1] Stop the voice on top   [2] Add this voice, and walk on   [Q] Leave",
    ];
  }

  refresh() {
    const { heights, index, stoppedBy } = this.state;
    const isDark = this.isDark();
    this.fade(this.shade, isDark ? 0.65 : 0);
    this.statues.forEach(({ image, number, answer }, i) => {
      const isSeen = !isDark || i === index;
      image.setAlpha(isSeen ? 1 : 0.06).setTint(isSeen ? 0xffffff : 0x000000);
      // In the dark, every statue has the same outline
      image.setScale(0.2 + (isSeen ? heights[i] : 5) * 0.04);
      number.setVisible(this.isActive && isSeen);
      answer.setVisible(this.isActive && !isDark && stoppedBy[i] !== null).setText(`by ${heights[stoppedBy[i]]}`);
    });
    this.drawPile();
    this.updatePanel();
  }

  slotY(i) {
    return PILE.y - i * PILE.step;
  }

  drawPile() {
    this.pile.forEach((voice) => voice.destroy());
    const { pile, heights } = this.state;
    this.pile = (this.isActive ? pile : []).map((statue, i) => {
      const isHidden = this.isDark() && i < pile.length - 1;
      return this.addVoiceBar(CENTER_X, this.slotY(i), isHidden ? null : heights[statue]);
    });
  }

  /** A voice on the pile: the taller its statue, the wider it is. */
  addVoiceBar(x, y, height) {
    const { scene } = this;
    const bar = scene.add.rectangle(0, 0, 36 + (height ?? TALLEST) * 14, 19, VOICE_COLOR, height === null ? 0.12 : 0.55)
      .setStrokeStyle(1, VOICE_COLOR, height === null ? 0.3 : 1);
    const label = this.addNumber(0, 0, "15px").setText(height ?? "");
    return scene.add.container(x, y, [bar, label]).setDepth(REGION.bottom + 20);
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle(CENTER_X, VIEW.y, VIEW.width);
    audio.sfx("reveal");
    this.startRow(this.state.stage);
  }

  startRow(stage) {
    this.state = createRow(stage);
    this.drawRow();
    this.walkToStatue();
  }

  walkToStatue() {
    const i = Math.min(this.state.index, this.state.heights.length - 1);
    this.walkHeroTo(this.statueX(i), HERO_Y, "up");
  }

  talkToGrandmaster() {
    const { scene } = this;
    if (this.isSolved) {
      if (this.hasSeenEnding) scene.startDialogue(lines.AT_REST);
      else this.playEnding();
    } else if (this.isAnswered) {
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
      scene.startDialogue(withChoice(lines.BRIEFING, "well"), () => {
        this.isBriefed = true;
        scene.triggerAutosave();
        this.begin();
        scene.startDialogue(lines.RULES);
      });
    }
  }

  isBusy() {
    return this.isWalking || this.isMoving || this.state.phase !== "walking" || this.scene.isDialogueActive;
  }

  handleTyping({ key, repeat }) {
    if (!this.isActive || this.isBusy() || repeat) return;
    if (key === "1") this.stop();
    else if (key === "2") this.add();
  }

  /** Plays a movement, and draws the new state once it has ended. */
  animate(duration, onDone) {
    this.isMoving = true;
    this.updatePanel();
    this.scene.time.delayedCall(duration, () => {
      this.isMoving = false;
      onDone();
    });
  }

  stop() {
    const next = stopVoice(this.state);
    if (next === this.state) {
      audio.sfx("wrong"); // the pile is empty
      return;
    }
    const x = this.statueX(this.state.index);
    this.state = next;
    if (next.phase === "lost") {
      this.loseRow();
      return;
    }
    audio.sfx("hush");
    this.scene.tweens.add({ targets: this.pile.at(-1), x, y: ROW.y - 30, scale: 0.4, alpha: 0.3, duration: MOVE_MS, ease: "Sine.easeIn" });
    this.animate(MOVE_MS + 30, () => {
      this.flash(x, ROW.y - 30);
      this.refresh();
    });
  }

  add() {
    const { scene } = this;
    const x = this.statueX(this.state.index);
    const count = this.state.pile.length;
    this.state = addVoice(this.state);
    if (this.state.phase === "lost") {
      this.loseRow();
      return;
    }
    audio.sfx("plop");
    const orb = scene.add.image(x, ROW.y - 40, "well-voice").setScale(0.4).setDepth(REGION.bottom + 30);
    scene.tweens.add({
      targets: orb, x: CENTER_X, y: this.slotY(count), duration: MOVE_MS, ease: "Sine.easeInOut",
      onComplete: () => orb.destroy(),
    });
    this.animate(MOVE_MS + 30, () => {
      if (this.state.phase === "done") this.releaseVoices();
      else this.walkToStatue();
    });
  }

  flash(x, y) {
    const { scene } = this;
    const flash = scene.add.image(x, y, "well-voice").setScale(0.5).setDepth(REGION.bottom + 30);
    scene.tweens.add({ targets: flash, scale: 1.1, alpha: 0, duration: 400, onComplete: () => flash.destroy() });
  }

  /** The voices nobody stopped rise out of the well. */
  releaseVoices() {
    this.refresh();
    audio.sfx("rise");
    this.pile.forEach((voice, i) => {
      this.scene.tweens.add({ targets: voice, y: voice.y - 420, alpha: 0, delay: 250 + (this.pile.length - i) * 90, duration: 900, ease: "Sine.easeIn" });
    });
    this.scene.time.delayedCall(REVEAL_MS + this.pile.length * 90, () => this.finishRow());
  }

  loseRow() {
    const { state } = this;
    this.refresh();
    const reason = explainMistake(state);
    this.handleLoss(reason, lines.lost(reason), () => this.startRow(state.stage));
  }

  finishRow() {
    const { scene } = this;
    const next = this.state.stage + 1;
    if (next < STAGE_COUNT) {
      this.startRow(next);
      scene.triggerAutosave();
      scene.startDialogue(lines.NEXT_ROW[next]);
      return;
    }
    this.isAnswered = true;
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.ANSWERED);
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();
    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      scene.time.delayedCall(700, () => this.playEnding());
    });
  }

  playEnding() {
    this.scene.startDialogue(lines.ENDING, () => {
      this.hasSeenEnding = true;
      audio.sfx("fanfare");
      this.scene.triggerAutosave();
      this.scene.showTitleCard("THE TEMPLE OF ECHOES", "has nothing left to repeat");
    });
  }

  goToArbor() {
    const { scene } = this;
    const leave = () => scene.travelTo("VerdantArborScene", ARBOR_ENTRANCE.x, ARBOR_ENTRANCE.y);
    if (scene.initSaveData?.progression?.arborDiscovered) leave();
    else scene.startDialogue(lines.NEXT_DOOR, leave);
  }

  isInside(feetX) {
    return feetX > REGION.left;
  }

  musicAt(feetX) {
    return this.isInside(feetX) ? "well" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    this.doorway.setTexture(this.hasSeenEnding ? "well-door-open" : "well-door-shut");
    if (this.isActive) {
      if (!this.isBusy() && Phaser.Input.Keyboard.JustDown(this.scene.qKey)) this.closePuzzle();
      return true;
    }

    if (this.isInside(feetX) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE WELL", "mind the third step");
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isAnswered) prompt = "[E] Walk the row";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    } else if (this.hasSeenEnding && this.isNear(feetX, feetY, this.door)) {
      this.offer("[E] Climb through the roots", () => this.goToArbor());
    }
    return false;
  }

  getProgress() {
    return {
      quest10Discovered: this.isBriefed,
      quest10PhysicalSolved: this.isAnswered,
      quest10Solved: this.isSolved,
      monotonicStackUnlocked: this.isSolved,
      quest10Data: { stage: this.state.stage, hasSeenEnding: this.hasSeenEnding },
    };
  }
}
