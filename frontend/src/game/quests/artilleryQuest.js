import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import {
  CRATER_COUNT, PASS_COUNT, SHIELD_STRENGTH, LOOKS, MAX_NUMBER,
  createField, currentStrike, carve, walk, look, answerStrike, explainMistake,
} from "../puzzles/artilleryField";
import { addProp } from "./props";
import { PlainsQuest } from "./plainsQuest";
import * as lines from "./artilleryDialogue";

const REGION = { left: 1440, right: 2464, top: 1344, bottom: 1920 };
const CLIFF_Y = 1440;
const CROSSING = { x: 1408, y: 1744, columns: [43, 44], rows: [53, 54, 55] };
const WALKWAY_Y = 1662; // where the hero's feet go during the puzzle
const VIEW_WIDTH = 940; // world width that shows every crater and stump
const WALK_SPEED = 260;
const CRATER_WIDTH = 78;

const Keys = Phaser.Input.Keyboard;

/**
 * Plains of Origins, Quest 3: a field under fire from engines behind the hills.
 * Rules live in puzzles/artilleryField.js; this draws them and reads the keys.
 */
export class ArtilleryQuest extends PlainsQuest {
  constructor(scene, map, saved) {
    super(scene, 0xd08a3c);
    this.challengeId = "prefix-sum";
    this.isBriefed = !!saved?.quest3Discovered;
    this.isHeld = !!saved?.quest3PhysicalSolved;
    this.isSolved = !!saved?.quest3Solved;
    this.isOpen = false;
    this.isWalking = false;
    this.state = createField(saved?.quest3Data?.pass ?? 0);

    const objects = map.getObjectLayer("Artillery Field").objects;
    const find = (name) => objects.find((o) => o.name === name);
    this.craters = Array.from({ length: CRATER_COUNT }, (_, i) => find(`crater_${i + 1}`));
    this.stumps = Array.from({ length: CRATER_COUNT + 1 }, (_, i) => find(`stump_${i}`));
    this.grandmaster = find("artillery_grandmaster");

    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addGrandmaster(this.grandmaster);
    this.addEdges();
    this.createTextures();
    this.scorch = scene.add.rectangle(REGION.left, REGION.top, REGION.right - REGION.left, REGION.bottom - REGION.top, 0x2e1206, 0.38)
      .setOrigin(0).setDepth(1900);
    this.createCraters();
    this.createStumps();
    this.createSmoke();
    this.createPanel();
    this.refresh();
  }

  // ─── World ───────────────────────────────────────────────────────────────
  addEdges() {
    const width = REGION.right - REGION.left;
    this.addBlock(REGION.left + width / 2, CLIFF_Y - 40, width, 80);
    this.addBlock(REGION.right, (REGION.top + REGION.bottom) / 2, 40, REGION.bottom - REGION.top);
  }

  /** A stone rises in the river once the mist has lifted. */
  open(isInstant) {
    this.isOpen = true;
    CROSSING.rows.forEach((row) => CROSSING.columns.forEach((column) => {
      this.scene.waterLayer.getTileAt(column, row).setCollision(false, false, false, false);
    }));
    const stone = addProp(this.scene, "slab", CROSSING.x, CROSSING.y + 47).setDepth(1);
    if (isInstant) return;
    stone.setAlpha(0);
    this.fade(stone, 1);
  }

  createTextures() {
    const { textures } = this.scene;
    const draw = (name, width, height, paint) => {
      if (textures.exists(name)) return;
      const canvas = textures.createCanvas(name, width, height);
      paint(canvas.context);
      canvas.refresh();
    };

    // Drawn small and scaled up, to match the chunky pixels of the tiles
    draw("crater", 26, 18, (context) => {
      [["#6b4a2c", 13, 9], ["#8a6238", 12, 8], ["#3a2617", 10, 6.4], ["#22150d", 8, 4.8]].forEach(([color, rx, ry]) => {
        context.fillStyle = color;
        for (let y = 0; y < 18; y++) {
          for (let x = 0; x < 26; x++) {
            if (((x - 12.5) / rx) ** 2 + ((y - 8.5) / ry) ** 2 <= 1) context.fillRect(x, y, 1, 1);
          }
        }
      });
    });
    const puff = (name, inner, outer) => draw(name, 96, 96, (context) => {
      const gradient = context.createRadialGradient(48, 48, 2, 48, 48, 48);
      gradient.addColorStop(0, inner);
      gradient.addColorStop(1, outer);
      context.fillStyle = gradient;
      context.fillRect(0, 0, 96, 96);
    });
    puff("smoke-puff", "rgba(128, 118, 112, 0.95)", "rgba(84, 76, 72, 0)");
    puff("blast-puff", "rgba(255, 214, 120, 1)", "rgba(230, 80, 20, 0)");
  }

  createCraters() {
    this.craterImages = this.craters.map(({ x, y }) =>
      this.scene.add.image(x, y, "crater").setDisplaySize(CRATER_WIDTH, 54).setDepth(2));
    this.craterNames = this.craters.map(({ x, y }, i) =>
      this.addNumber(x, y - 42, "9px").setText(`${i + 1}`).setColor("#ffcf8a"));
    this.craterValues = this.craters.map(({ x, y }) => this.addNumber(x, y, "18px"));

    this.zone = this.scene.add.rectangle(0, this.craters[0].y - 6, 10, 104, 0xff8c2e, 0.12)
      .setStrokeStyle(3, 0xffa94d).setDepth(this.craters[0].y + 300);

    // Something grows back once the engines are quiet
    this.flowers = this.craters.map(({ x, y }) => addProp(this.scene, "flowers", x, y + 16).setAlpha(0));
  }

  createStumps() {
    this.stumps.forEach(({ x, y }) => this.addScenery("stump", x, y));
    this.stumpLabels = this.stumps.map(({ x, y }) => this.addNumber(x, y - 30, "13px"));
  }

  createSmoke() {
    const { scene } = this;
    this.smoke = this.craters.map(({ x, y }) => {
      const bank = scene.add.container(x, y).setDepth(y + 60).setAlpha(0);
      for (let i = 0; i < 7; i++) {
        const puff = scene.add.image(Phaser.Math.Between(-28, 28), Phaser.Math.Between(-18, 18), "smoke-puff").setScale(1.25);
        bank.add(puff);
        scene.tweens.add({
          targets: puff, x: puff.x + Phaser.Math.Between(-16, 16), alpha: { from: 0.7, to: 1 },
          duration: Phaser.Math.Between(1600, 3000), yoyo: true, repeat: -1, ease: "Sine.easeInOut",
        });
      }
      return bank;
    });
  }

  blast(x, y, scale = 1) {
    const flash = this.scene.add.image(x, y, "blast-puff").setDepth(y + 350).setScale(0.3 * scale);
    this.scene.tweens.add({ targets: flash, scale: 1.3 * scale, alpha: 0, duration: 450, onComplete: () => flash.destroy() });
  }

  dropShell(x, y, delay, scale) {
    const shell = this.scene.add.rectangle(x + 90, y - 320, 8, 14, 0x1c1614).setAngle(16).setDepth(y + 340);
    this.scene.tweens.add({
      targets: shell, x, y, delay, duration: 380, ease: "Quad.easeIn",
      onComplete: () => {
        shell.destroy();
        this.blast(x, y, scale);
        audio.sfx("boom");
      },
    });
  }

  /** Shells land on every crater of a strike, on the shield if it held. */
  showStrike({ from, to }, isShielded) {
    const first = this.craters[from - 1];
    const last = this.craters[to - 1];
    this.craters.slice(from - 1, to).forEach(({ x, y }, i) => this.dropShell(x, isShielded ? y - 50 : y, i * 60, 1));
    if (!isShielded) return;

    const shield = this.scene.add.rectangle((first.x + last.x) / 2, first.y - 6, last.x - first.x + 90, 108, 0x00e5ff, 0.28)
      .setStrokeStyle(4, 0x9ff8ff).setDepth(first.y + 330);
    this.scene.tweens.add({ targets: shield, alpha: 0, delay: 700, duration: 500, onComplete: () => shield.destroy() });
  }

  /** The engines never stop: a flash behind the hills, then a shell far from the hero. */
  fireAmbient(feetX) {
    const { scene } = this;
    if (scene.time.now < (this.nextShellAt ?? 0)) return;
    this.nextShellAt = scene.time.now + Phaser.Math.Between(2600, 5200);

    this.blast(Phaser.Math.Between(REGION.left + 80, REGION.right - 80), CLIFF_Y - 150, 1.8);
    let x;
    do {
      x = Phaser.Math.Between(REGION.left + 60, REGION.right - 60);
    } while (Math.abs(x - feetX) < 160 || Math.abs(x - this.grandmaster.x) < 100);
    this.dropShell(x, Phaser.Math.Between(1830, 1890), 500, 0.8);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describePanel() {
    const { pass, position, damage, shield, phase, looks, strike, strikes } = this.state;
    const title = `PASS ${pass + 1} OF ${PASS_COUNT}     SHIELD ${shield} OF ${SHIELD_STRENGTH}`;

    if (phase === "carve") {
      const crater = position === 0 ? "No crater yet" : `Crater ${position}: ${damage[position - 1]}`;
      return [title, `${crater}    Carve: ${this.typed}_`, "Type any number     [ENTER] Carve and walk on     [Q] Leave"];
    }
    const { from, to } = currentStrike(this.state);
    return [
      `${title}     STRIKE ${strike + 1} OF ${strikes.length}`,
      `Craters ${from} to ${to} = ${this.typed}_`,
      `[A] [D] Walk     [E] Look (${LOOKS - looks.length} left)     [ENTER] Raise shield     [Q] Leave`,
    ];
  }

  refresh() {
    const { damage, stumps, position, looks, phase } = this.state;
    const isCarving = this.isActive && phase === "carve";
    const isStrike = this.isActive && phase === "strike";
    const strike = currentStrike(this.state);

    this.craterNames.forEach((name) => name.setVisible(this.isActive));
    this.craterValues.forEach((label, i) => {
      const isSeen = isCarving && i === position - 1 && !this.isWalking;
      label.setVisible(isCarving);
      label.setText(isSeen ? `${damage[i]}` : "?");
      label.setColor(!isSeen ? "#8f7a66" : damage[i] < 0 ? "#9dffa0" : "#ffffff");
    });
    this.stumpLabels.forEach((label, i) => {
      const isReadable = isCarving || looks.includes(i);
      label.setVisible(this.isActive && stumps[i] !== null);
      label.setText(isReadable ? `${stumps[i]}` : "?");
      label.setColor(isReadable ? "#fff2c4" : "#8f7a66");
    });

    this.zone.setVisible(isStrike);
    if (isStrike) {
      const first = this.craters[strike.from - 1];
      const last = this.craters[strike.to - 1];
      this.zone.setX((first.x + last.x) / 2).setSize(last.x - first.x + 84, 104).setOrigin(0.5);
    }

    this.smoke.forEach((bank) => this.fade(bank, isStrike ? 1 : 0));
    this.fade(this.scorch, this.isSolved ? 0 : 1);
    this.flowers.forEach((flower) => this.fade(flower, this.isSolved ? 1 : 0));
    this.updatePanel();
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle(this.stumps[CRATER_COUNT / 2].x, 1600, VIEW_WIDTH);
    audio.sfx("reveal");
    this.walkToStump();
  }

  /** Walks the hero to the stump the rules say they stand at. */
  walkToStump() {
    const { scene } = this;
    const { player } = scene;
    const x = this.stumps[this.state.position].x;
    const y = player.y + WALKWAY_Y - player.body.bottom;
    const distance = Phaser.Math.Distance.Between(player.x, player.y, x, y);

    this.isWalking = true;
    this.refresh();
    player.setDepth(WALKWAY_Y);
    if (distance > 4) player.anims.play(x < player.x ? "plains-walk-left" : "plains-walk-right", true);
    scene.tweens.add({
      targets: player, x, y,
      duration: (distance / WALK_SPEED) * 1000,
      onComplete: () => {
        this.isWalking = false;
        player.anims.stop();
        player.setTexture(scene.idleTexture.up);
        scene.lastFacing = "up";
        this.refresh();
      },
    });
  }

  talkToGrandmaster() {
    const { scene } = this;
    if (this.isSolved) {
      scene.startDialogue(lines.AT_REST);
    } else if (this.isHeld) {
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

  handleTyping({ key }) {
    if (!this.isActive || this.isWalking || this.scene.isDialogueActive) return;
    if (/^[0-9]$/.test(key) && Number(this.typed + key) <= MAX_NUMBER && this.typed.length < 2) this.typed += key;
    else if (key === "Backspace") this.typed = this.typed.slice(0, -1);
    else return;
    audio.sfx("select");
    this.refresh();
  }

  confirm() {
    if (this.typed === "") return;
    const number = Number(this.typed);
    this.typed = "";
    if (this.state.phase === "carve") this.confirmCarving(number);
    else this.confirmAnswer(number);
  }

  confirmCarving(number) {
    this.state = carve(this.state, number);
    audio.sfx("move");
    if (this.state.phase === "carve") {
      this.walkToStump();
      return;
    }
    this.refresh();
    if (this.state.pass === 0) this.scene.startDialogue(lines.SMOKE);
  }

  confirmAnswer(number) {
    const strike = currentStrike(this.state);
    this.state = answerStrike(this.state, number);
    this.showStrike(strike, !this.state.mistake);
    this.refresh();

    if (this.state.mistake) this.handleMistake();
    else if (this.state.phase === "held") this.finishPass();
    else audio.sfx("reveal");
  }

  handleMistake() {
    const { scene } = this;
    const reason = explainMistake(this.state);
    audio.sfx("wrong");
    scene.cameras.main.shake(300, 0.006);

    if (this.state.phase !== "broken") {
      scene.startDialogue(lines.shieldCracks(reason));
      return;
    }
    scene.startDialogue(lines.shieldBreaks(reason), () => this.startPass(this.state.pass));
  }

  startPass(pass) {
    this.state = createField(pass);
    this.walkToStump();
  }

  finishPass() {
    const { scene } = this;
    audio.sfx("success");
    if (this.state.pass < PASS_COUNT - 1) {
      this.startPass(this.state.pass + 1);
      scene.triggerAutosave();
      scene.startDialogue(lines.SECOND_PASS);
      return;
    }
    this.isHeld = true;
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.HELD);
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();

    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      audio.sfx("gate");
      this.refresh();
      scene.time.delayedCall(900, () => scene.startDialogue(lines.SILENCE));
    });
  }

  isInRegion(feetX, feetY) {
    return feetX > REGION.left && feetY > REGION.top;
  }

  musicAt(feetX, feetY) {
    return this.isInRegion(feetX, feetY) && !this.isSolved ? "artillery" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    if (this.isActive) {
      this.readPuzzleKeys();
      return true;
    }

    if (this.isInRegion(feetX, feetY)) {
      if (!this.isHeld) this.fireAmbient(feetX);
      if (!this.isBriefed && !this.hasShownTitle) {
        this.hasShownTitle = true;
        this.scene.showTitleCard("THE ARTILLERY STRIKE ZONES", "where the guards outlived the guarded");
      }
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isHeld) prompt = "[E] Walk the field";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  readPuzzleKeys() {
    if (this.isWalking) return;
    const { enterKey, qKey, eKey, wasd, cursors } = this.scene;

    if (Keys.JustDown(qKey)) this.closePuzzle();
    else if (Keys.JustDown(enterKey)) this.confirm();
    else if (Keys.JustDown(eKey)) this.lookAtStump();
    else if (Keys.JustDown(wasd.left) || Keys.JustDown(cursors.left)) this.stepTo(-1);
    else if (Keys.JustDown(wasd.right) || Keys.JustDown(cursors.right)) this.stepTo(1);
  }

  lookAtStump() {
    const next = look(this.state);
    if (next === this.state) return;
    this.state = next;
    audio.sfx("reveal");
    this.refresh();
  }

  stepTo(step) {
    const next = walk(this.state, step);
    if (next === this.state) return;
    this.state = next;
    this.walkToStump();
  }

  getProgress() {
    return {
      quest3Discovered: this.isBriefed,
      quest3PhysicalSolved: this.isHeld,
      quest3Solved: this.isSolved,
      prefixSumUnlocked: this.isSolved,
      quest3Data: { pass: this.state.pass },
    };
  }
}
