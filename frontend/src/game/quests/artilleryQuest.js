import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import {
  CRATER_COUNT, PASS_COUNT, SHIELD_STRENGTH, LOOKS,
  createField, currentStrike, carve, carvings, walk, look, raiseShield, explainMistake,
} from "../puzzles/artilleryField";
import { addProp } from "./props";
import { RegionQuest, ensurePuff, ensureTexture } from "./regionQuest";
import * as lines from "./artilleryDialogue";

const REGION = { left: 1440, right: 2464, top: 1344, bottom: 1920 };
const CLIFF_Y = 1440;
const ROAD = { top: 1696, bottom: 1792 };
const CROSSING = { x: 1408, y: 1744, columns: [43, 44], rows: [53, 54, 55] };
const WALKWAY_Y = 1662; // where the hero's feet go during the puzzle
const VIEW_WIDTH = 940; // world width that shows every crater and stump
const CRATER_WIDTH = 78;
const SHIELD_MS = 1100; // long enough to read the difference

const Keys = Phaser.Input.Keyboard;

/**
 * Plains of Origins, Quest 3: a field under fire from engines behind the hills.
 * Rules live in puzzles/artilleryField.js; this draws them and reads the keys.
 */
export class ArtilleryQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0xd08a3c);
    this.rules = lines.RULES;
    this.chances = null; // the rules forgive some mistakes themselves
    this.challengeId = "prefix-sum";
    this.isBriefed = !!saved?.quest3Discovered;
    this.isHeld = !!saved?.quest3PhysicalSolved;
    this.isSolved = !!saved?.quest3Solved;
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
    // The road's own gate belongs to the next quest
    this.addBlock(REGION.right, (REGION.top + ROAD.top) / 2, 40, ROAD.top - REGION.top);
    this.addBlock(REGION.right, (ROAD.bottom + REGION.bottom) / 2, 40, REGION.bottom - ROAD.bottom);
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
    // Drawn small and scaled up, to match the chunky pixels of the tiles
    ensureTexture(this.scene, "crater", 26, 18, (context) => {
      [["#6b4a2c", 13, 9], ["#8a6238", 12, 8], ["#3a2617", 10, 6.4], ["#22150d", 8, 4.8]].forEach(([color, rx, ry]) => {
        context.fillStyle = color;
        for (let y = 0; y < 18; y++) {
          for (let x = 0; x < 26; x++) {
            if (((x - 12.5) / rx) ** 2 + ((y - 8.5) / ry) ** 2 <= 1) context.fillRect(x, y, 1, 1);
          }
        }
      });
    });
    ensurePuff(this.scene, "smoke-puff", "rgba(128, 118, 112, 0.95)", "rgba(84, 76, 72, 0)");
  }

  createCraters() {
    this.craterImages = this.craters.map(({ x, y }) =>
      this.scene.add.image(x, y, "crater").setDisplaySize(CRATER_WIDTH, 54).setDepth(2));
    this.craterNames = this.craters.map(({ x, y }, i) =>
      this.addNumber(x, y - 42, "14px").setText(`${i + 1}`).setColor("#ffcf8a"));
    this.craterValues = this.craters.map(({ x, y }) => this.addNumber(x, y, "24px"));

    this.zone = this.scene.add.rectangle(0, this.craters[0].y - 6, 10, 104, 0xff8c2e, 0.12)
      .setStrokeStyle(3, 0xffa94d).setDepth(this.craters[0].y + 300);

    // Something grows back once the engines are quiet
    this.flowers = this.craters.map(({ x, y }) => addProp(this.scene, "flowers", x, y + 16).setAlpha(0));
  }

  createStumps() {
    this.stumps.forEach(({ x, y }) => this.addScenery("stump", x, y));
    this.stumpLabels = this.stumps.map(({ x, y }) => this.addNumber(x, y - 30, "19px"));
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

  dropShell(x, y, delay, scale) {
    const shell = this.scene.add.rectangle(x + 90, y - 320, 8, 14, 0x1c1614).setAngle(16).setDepth(y + 340);
    this.scene.time.delayedCall(delay, () => audio.sfx("whistle"));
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
    const { pass, position, shield, phase, looks, stumps, strike, strikes } = this.state;
    const title = `PASS ${pass + 1} OF ${PASS_COUNT}     SHIELD ${shield} OF ${SHIELD_STRENGTH}`;

    if (phase === "carve") {
      const { together, alone } = carvings(this.state);
      return [
        title,
        `Crater ${position} ${alone < 0 ? "gave back" : "cost"} ${Math.abs(alone)}. What do you carve?`,
        `[W] Last stump and this crater: ${together}     [S] This crater only: ${alone}     [X] A duck     [Q] Leave`,
      ];
    }
    const { from, to } = currentStrike(this.state);
    const strikeTitle = `${title}     STRIKE ${strike + 1} OF ${strikes.length}`;
    if (looks.length === LOOKS) {
      const [before, after] = looks.toSorted((a, b) => a - b).map((stump) => stumps[stump]);
      return [strikeTitle, `Shield: ${after} - ${before} = ${after - before}`, "The shield goes up"];
    }
    return [
      strikeTitle,
      `Craters ${from} to ${to}. Which two stumps?`,
      `[A] [D] Walk     [E] Touch this stump (${LOOKS - looks.length} left)     [Q] Leave`,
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
    this.walkHeroTo(this.stumps[this.state.position].x, WALKWAY_Y, "up");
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

  isBusy() {
    return super.isBusy() || this.state.looks.length === LOOKS;
  }

  /** A click on a stump during a strike walks there and touches it. */
  handleClick(x, y) {
    if (this.isBusy() || this.state.phase !== "strike") return;
    const stump = this.stumps.findIndex((place) => Math.abs(x - place.x) < 38 && Math.abs(y - place.y + 14) < 52);
    if (stump < 0) return;
    this.state = walk(this.state, stump - this.state.position);
    this.walkToStump();
    this.touchStump();
  }

  carveHere(number) {
    if (this.state.phase !== "carve") return;
    this.state = carve(this.state, number);
    audio.sfx("carve");
    if (this.state.phase === "carve") {
      this.walkToStump();
      return;
    }
    this.refresh();
    if (this.state.pass === 0) this.scene.startDialogue(lines.SMOKE);
  }

  raiseShield() {
    const strike = currentStrike(this.state);
    this.state = raiseShield(this.state);
    this.showStrike(strike, !this.state.mistake);
    this.refresh();

    if (this.state.mistake) this.handleMistake();
    else if (this.state.phase === "held") this.finishPass();
    else audio.sfx("shield");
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
      audio.sfx("fanfare");
      this.refresh();
      scene.time.delayedCall(900, () => scene.startDialogue(lines.SILENCE));
    });
  }

  isInRegion(feetX, feetY) {
    return feetX > REGION.left && feetX < REGION.right && feetY > REGION.top;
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
    if (this.isBusy()) return;
    const { qKey, eKey, xKey, wasd, cursors } = this.scene;
    const { together, alone, duck } = carvings(this.state);

    if (Keys.JustDown(qKey)) this.closePuzzle();
    else if (Keys.JustDown(wasd.up)) this.carveHere(together);
    else if (Keys.JustDown(wasd.down)) this.carveHere(alone);
    else if (Keys.JustDown(xKey)) this.carveHere(duck);
    else if (Keys.JustDown(eKey)) this.touchStump();
    else if (Keys.JustDown(wasd.left) || Keys.JustDown(cursors.left)) this.stepTo(-1);
    else if (Keys.JustDown(wasd.right) || Keys.JustDown(cursors.right)) this.stepTo(1);
  }

  touchStump() {
    const next = look(this.state);
    if (next === this.state) return;
    this.state = next;
    audio.sfx("tablet");
    this.refresh();
    if (next.looks.length === LOOKS) this.scene.time.delayedCall(SHIELD_MS, () => this.raiseShield());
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
