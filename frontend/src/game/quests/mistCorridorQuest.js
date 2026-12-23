import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import {
  SLAB_COUNT, WARD_SIZE, CROSSING_COUNT, WARD_STRENGTH,
  createCrossing, submitTotal, plantLantern, slideWard, cross, isLastStretch, stretchTotal, explainMistake,
} from "../puzzles/mistCorridor";
import { addProp } from "./props";
import { PlainsQuest } from "./plainsQuest";
import * as lines from "./mistDialogue";

const REGION = { x: 0, y: 976, width: 1376, height: 944 };
const SLAB_WIDTH = 96;
const WALL_HEIGHT = 84;
const VIEW_WIDTH = 940; // world width that shows all nine slabs

const Keys = Phaser.Input.Keyboard;

/**
 * Plains of Origins, Quest 2: a wall of mist nine slabs wide, which the hero
 * crosses at its calmest three. Rules live in puzzles/mistCorridor.js; this
 * draws them and reads the keys. The scene owns the hero, dialogue and saving.
 */
export class MistCorridorQuest extends PlainsQuest {
  constructor(scene, map, saved) {
    super(scene, 0xb83248);
    this.challengeId = "sliding-window";
    this.isBriefed = !!saved?.quest2Discovered;
    this.isParted = !!saved?.quest2PhysicalSolved;
    this.isSolved = !!saved?.quest2Solved;
    this.gap = saved?.quest2Data?.gap ?? 0;
    this.state = createCrossing(saved?.quest2Data?.crossing ?? 0);

    const objects = map.getObjectLayer("Mist Corridor").objects;
    const find = (name) => objects.find((o) => o.name === name);
    this.slabs = Array.from({ length: SLAB_COUNT }, (_, i) => find(`mist_slab_${i + 1}`));
    this.altar = find("mist_altar");
    this.grandmaster = find("mist_grandmaster");
    this.wallY = this.slabs[0].y;

    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addScenery("altar", this.altar.x, this.altar.y);
    this.grandmasterImage = this.addGrandmaster(this.grandmaster);
    this.createSlabs();
    this.createWall();
    this.createMist();
    this.createPanel();
    this.refresh();
  }

  // ─── World ───────────────────────────────────────────────────────────────
  createSlabs() {
    this.slabLabels = this.slabs.map(({ x, y }) => {
      addProp(this.scene, "slab", x, y + 46).setDepth(1);
      return this.addNumber(x, y, "20px");
    });

    this.ward = this.scene.add.rectangle(0, this.wallY, SLAB_WIDTH * WARD_SIZE - 6, 94, 0x00e5ff, 0.12)
      .setStrokeStyle(3, 0x7ff4ff).setDepth(this.wallY + 300);
    this.lantern = addProp(this.scene, "stone-lantern", 0, this.wallY - 46).setDepth(this.wallY + 310);
  }

  createWall() {
    // Cliffs stand at both ends; without these the hero could slip past them
    const left = this.slabs[0].x - SLAB_WIDTH / 2;
    const right = this.slabs[SLAB_COUNT - 1].x + SLAB_WIDTH / 2;
    this.addBlock(left / 2, this.wallY, left, WALL_HEIGHT);
    this.addBlock((right + REGION.width) / 2, this.wallY, REGION.width - right, WALL_HEIGHT);

    this.mistBlocks = this.slabs.map(({ x, y }) =>
      this.addBlock(x, y, SLAB_WIDTH, WALL_HEIGHT, () => this.touchMist()));
  }

  createMist() {
    const { scene } = this;
    if (!scene.textures.exists("mist-puff")) {
      const canvas = scene.textures.createCanvas("mist-puff", 128, 128);
      const gradient = canvas.context.createRadialGradient(64, 64, 4, 64, 64, 64);
      gradient.addColorStop(0, "rgba(214, 40, 62, 0.75)");
      gradient.addColorStop(0.5, "rgba(150, 18, 42, 0.4)");
      gradient.addColorStop(1, "rgba(110, 8, 30, 0)");
      canvas.context.fillStyle = gradient;
      canvas.context.fillRect(0, 0, 128, 128);
      canvas.refresh();
    }

    this.tint = scene.add.rectangle(REGION.x, REGION.y, REGION.width, REGION.height, 0x4a0614, 0.3)
      .setOrigin(0).setDepth(1900);

    // Each slab has its own bank of mist, so the ward can clear three of them
    this.mistBanks = this.slabs.map(({ x, y }) => {
      const bank = scene.add.container(x, y).setDepth(y + 60);
      for (let i = 0; i < 6; i++) {
        const puff = scene.add.image(Phaser.Math.Between(-34, 34), Phaser.Math.Between(-44, 34), "mist-puff")
          .setScale(Phaser.Math.FloatBetween(1, 1.5));
        bank.add(puff);
        scene.tweens.add({
          targets: puff,
          x: puff.x + Phaser.Math.Between(-22, 22),
          y: puff.y - Phaser.Math.Between(4, 16),
          alpha: { from: 0.55, to: 1 },
          duration: Phaser.Math.Between(1800, 3600),
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }
      return bank;
    });

    this.drift = scene.add.particles(0, 0, "mist-puff", {
      x: { min: REGION.x, max: REGION.width },
      y: { min: REGION.y + 120, max: this.wallY + 60 },
      speedX: { min: 6, max: 22 },
      scale: { min: 0.8, max: 2.2 },
      alpha: { values: [0, 0.35, 0] },
      lifespan: 7000,
      frequency: 260,
    }).setDepth(1800);
  }

  touchMist() {
    if (this.hasTouchedMist || this.isParted || this.scene.isDialogueActive) return;
    this.hasTouchedMist = true;
    audio.sfx("wrong");
    this.scene.startDialogue(lines.MIST_TOUCH);
  }

  describePanel() {
    const { crossing, mist, start, total, lantern, strength, phase } = this.state;
    const title = `PASS ${crossing + 1} OF ${CROSSING_COUNT}     WARD STRENGTH ${strength} OF ${WARD_STRENGTH}`;

    if (phase === "total") {
      const leaving = crossing === 0 ? mist[start - 1] : "?";
      const sum = start === 0
        ? mist.slice(0, WARD_SIZE).join(" + ")
        : `${total} - ${leaving} + ${mist[start + WARD_SIZE - 1]}`;
      return [title, `${sum} = ${this.typed}_`, `Type the ${start === 0 ? "" : "new "}total     [ENTER] Confirm     [Q] Leave`];
    }

    const isHere = lantern === start;
    const lanternTotal = crossing === 0 ? ` (${stretchTotal(mist, lantern)})` : "";
    const actions = [
      !isHere && "[F] Bring lantern here",
      isLastStretch(this.state) ? "[ENTER] Cross at the lantern" : "[D] Slide ward",
    ].filter(Boolean);
    return [title, `TOTAL ${total}`, `Lantern: ${isHere ? "here" : `slabs ${lantern + 1}-${lantern + WARD_SIZE}${lanternTotal}`}     ${actions.join("     ")}`];
  }

  isVisible(slab) {
    const { crossing, start, phase } = this.state;
    if (start === 0) return slab < WARD_SIZE;
    if (slab === start + WARD_SIZE - 1) return true;
    return crossing === 0 && phase === "total" && slab === start - 1;
  }

  /** Draws everything from the current state. */
  refresh() {
    const { start, lantern, mist } = this.state;
    const isMeasuring = this.isActive;

    this.slabLabels.forEach((label, i) => {
      const isLeaving = i === start - 1;
      label.setVisible(isMeasuring);
      label.setText(this.isVisible(i) ? `${mist[i]}` : "?");
      label.setColor(!this.isVisible(i) ? "#b06a74" : isLeaving ? "#ff8a96" : "#ffffff");
    });

    this.ward.setVisible(isMeasuring).setX(this.slabs[start + 1].x);
    this.lantern.setVisible(isMeasuring && lantern !== null);
    if (lantern !== null) this.lantern.setX(this.slabs[lantern + 1].x);

    this.mistBanks.forEach((bank, i) => {
      const from = this.isParted ? this.gap : start;
      const isClear = this.isSolved || ((isMeasuring || this.isParted) && i >= from && i < from + WARD_SIZE);
      this.fade(bank, isClear ? (isMeasuring ? 0.15 : 0) : 1);
      this.mistBlocks[i].body.enable = !(this.isSolved || (this.isParted && isClear));
    });
    this.fade(this.tint, this.isSolved ? 0 : 1);
    this.drift.emitting = !this.isSolved;

    this.updatePanel();
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle(this.slabs[4].x, this.wallY - 40, VIEW_WIDTH);
    audio.sfx("reveal");
  }

  useAltar() {
    if (this.isBriefed) {
      this.begin();
      return;
    }
    this.scene.startDialogue(lines.BRIEFING, () => {
      this.isBriefed = true;
      this.scene.triggerAutosave();
      this.begin();
      this.scene.startDialogue(lines.RULES);
    });
  }

  handleTyping(event) {
    if (!this.isActive || this.scene.isDialogueActive || this.state.phase !== "total") return;
    if (/^[0-9]$/.test(event.key) && this.typed.length < 2) this.typed += event.key;
    else if (event.key === "Backspace") this.typed = this.typed.slice(0, -1);
    else return;
    audio.sfx("select");
    this.refresh();
  }

  confirmTotal() {
    if (this.typed === "") return;
    this.state = submitTotal(this.state, Number(this.typed));
    this.typed = "";

    if (this.state.mistake) this.handleMistake();
    else audio.sfx("reveal");
    this.refresh();
  }

  handleMistake() {
    const reason = explainMistake(this.state);
    audio.sfx("wrong");
    this.scene.cameras.main.flash(400, 200, 30, 50);

    if (this.state.phase !== "broken") {
      this.scene.startDialogue(lines.wardHolds(reason));
      return;
    }
    this.scene.startDialogue(lines.wardBreaks(reason), () => {
      this.state = createCrossing(this.state.crossing);
      this.refresh();
    });
  }

  attemptCrossing() {
    this.state = cross(this.state);
    if (this.state.phase === "broken") {
      this.handleMistake();
      return;
    }

    audio.sfx("success");
    if (this.state.crossing < CROSSING_COUNT - 1) {
      this.state = createCrossing(this.state.crossing + 1);
      this.scene.triggerAutosave();
      this.refresh();
      this.scene.startDialogue(lines.SECOND_PASS);
      return;
    }

    this.isParted = true;
    this.gap = this.state.lantern;
    this.closePuzzle();
    this.scene.triggerAutosave();
    this.scene.startDialogue(lines.PARTED);
  }

  talkToGrandmaster() {
    if (this.isSolved) {
      this.scene.startDialogue(lines.AT_REST);
    } else if (this.hasSpokenOnFarSide) {
      this.scene.openCodeTerminal(this.challengeId);
    } else {
      this.scene.startDialogue(lines.FAR_SIDE, () => {
        this.hasSpokenOnFarSide = true;
        this.scene.openCodeTerminal(this.challengeId);
      });
    }
  }

  handleCodePassed() {
    if (this.isSolved) return;
    this.isSolved = true;
    this.scene.triggerAutosave();

    this.scene.time.delayedCall(800, () => {
      this.scene.closeCodeTerminal();
      audio.sfx("gate");
      this.refresh();
      this.scene.time.delayedCall(900, () => this.scene.startDialogue(lines.MIST_LIFTED));
    });
  }

  isInRegion(feetX, feetY) {
    return feetY > REGION.y && feetX < REGION.width;
  }

  musicAt(feetX, feetY) {
    return this.isInRegion(feetX, feetY) && !this.isSolved ? "mist" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    const { scene } = this;

    if (this.isActive) {
      this.readPuzzleKeys();
      return true;
    }

    // He is waiting on the far bank by the time the hero gets there
    this.grandmasterImage.setVisible(feetX < REGION.width);

    if (this.isInRegion(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      scene.showTitleCard("THE CRIMSON MIST CORRIDOR", "where forgotten things gather");
    }

    if (!this.isParted && this.isNear(feetX, feetY, this.altar)) {
      this.offer(this.isBriefed ? "[E] Raise the ward" : "[E] Touch the altar", () => this.useAltar());
    } else if ((this.isParted || this.isSolved) && this.isNear(feetX, feetY, this.grandmaster)) {
      const canWrite = this.hasSpokenOnFarSide && !this.isSolved;
      this.offer(canWrite ? "[E] Write it down" : "[E] Talk", () => this.talkToGrandmaster());
    }
    return false;
  }

  readPuzzleKeys() {
    const { enterKey, qKey, fKey, wasd, cursors } = this.scene;

    if (Keys.JustDown(qKey)) {
      this.closePuzzle();
    } else if (Keys.JustDown(enterKey)) {
      if (this.state.phase === "total") this.confirmTotal();
      else if (isLastStretch(this.state)) this.attemptCrossing();
    } else if (Keys.JustDown(fKey)) {
      this.changeState(plantLantern(this.state));
    } else if (Keys.JustDown(wasd.right) || Keys.JustDown(cursors.right)) {
      this.changeState(slideWard(this.state));
    }
  }

  changeState(next) {
    if (next === this.state) return;
    this.state = next;
    audio.sfx("move");
    this.refresh();
  }

  getProgress() {
    return {
      quest2Discovered: this.isBriefed,
      quest2PhysicalSolved: this.isParted,
      quest2Solved: this.isSolved,
      slidingWindowUnlocked: this.isSolved,
      quest2Data: { crossing: this.state.crossing, gap: this.gap },
    };
  }
}
