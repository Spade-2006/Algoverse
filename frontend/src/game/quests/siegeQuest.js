import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import {
  WALL_COUNT, assignShots, countShots, createWall, cupOf, knownRange,
  testStrength, loadStone, throwLoad, fire, explainMistake,
} from "../puzzles/siegeWall";
import { addProp } from "./props";
import { RegionQuest } from "./regionQuest";
import * as lines from "./siegeDialogue";

const REGION = { left: 1984, right: 2880, top: 330, bottom: 1280 };
const GATE = { x: 2464, y: 1744, width: 40, height: 96 };
const CROSSING = { x: 2640, y: 1312, columns: [81, 82, 83], rows: [40, 41] };
const RIVER_X = 1920; // the river's east bank, where the cliffs begin
const MEMORIAL_Y = 560; // north of here, the hero is behind the wall
const VIEW_WIDTH = 940; // world width that shows the whole wall
const SCALE = { left: 2110, right: 2754, y: 706, height: 18 };
const SHOT_COLORS = ["#7ff4ff", "#ffcf8a", "#c9a3ff", "#9dffa0"];

const Keys = Phaser.Input.Keyboard;
const AIM_REPEAT_MS = 130; // while [A] or [D] is held

/**
 * Plains of Origins, Quest 4: a wall, a catapult, and the weakest strength that
 * opens it. Rules live in puzzles/siegeWall.js; this draws them and reads the
 * keys.
 */
export class SiegeQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0x8a93a8);
    this.rules = lines.RULES;
    this.chances = null; // the rules forgive some mistakes themselves
    this.challengeId = "answer-search";
    this.isBriefed = !!saved?.quest4Discovered;
    this.isLoosened = !!saved?.quest4PhysicalSolved;
    this.isSolved = !!saved?.quest4Solved;
    this.hasReadNames = !!saved?.quest4Data?.hasReadNames;
    this.isFiring = false;
    this.state = createWall(saved?.quest4Data?.wall ?? 0);
    this.aim = this.state.top; // the only strength that is known to be enough

    const objects = map.getObjectLayer("Titan-Breaker Siege").objects;
    const find = (name) => objects.find((o) => o.name === name);
    const count = objects.filter((o) => o.name.startsWith("siege_stone_")).length;
    this.places = Array.from({ length: count }, (_, i) => find(`siege_stone_${i + 1}`));
    this.catapult = find("siege_catapult");
    this.grandmaster = find("siege_grandmaster");
    this.memorial = find("siege_memorial");
    this.memorialGrandmaster = find("siege_memorial_grandmaster");

    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addScenery("altar", this.memorial.x, this.memorial.y);
    this.grandmasterImage = this.addGrandmaster(this.grandmaster);
    this.memorialImage = this.addGrandmaster(this.memorialGrandmaster).setVisible(false);
    this.fences = objects.filter((o) => o.name === "siege_gate").map((o) => addProp(scene, "fence", o.x, o.y));
    this.gateBlock = this.addBlock(GATE.x, GATE.y, GATE.width, GATE.height);

    this.createWallStones();
    this.createCatapult();
    this.createCrossing();
    this.createPanel();
    this.refresh();
  }

  // ─── World ───────────────────────────────────────────────────────────────
  open(isInstant) {
    this.isOpen = true;
    this.gateBlock.body.enable = false;
    this.fences.forEach((fence) => (isInstant ? fence.setVisible(false) : this.fade(fence, 0)));
  }

  createCrossing() {
    CROSSING.rows.forEach((row) => CROSSING.columns.forEach((column) => {
      this.scene.waterLayer.getTileAt(column, row).setCollision(false, false, false, false);
    }));
    addProp(this.scene, "slab", CROSSING.x, CROSSING.y + 47).setDepth(1);
  }

  createWallStones() {
    const first = this.places[0];
    const last = this.places.at(-1);
    this.stones = this.places.map(({ x, y }) => addProp(this.scene, "pillar", x, y));
    this.weightLabels = this.places.map(({ x, y }) => this.addNumber(x, y - 60, "26px"));
    this.shotLabels = this.places.map(({ x, y }) => this.addNumber(x, y + 18, "14px"));
    this.wallBlock = this.addBlock((first.x + last.x) / 2, first.y - 16, last.x - first.x + 96, 36);

    // The cliffs on both sides, and the far end of the garden behind the wall
    this.addBlock((RIVER_X + first.x - 46) / 2, first.y - 16, first.x - 46 - RIVER_X, 36);
    this.addBlock((REGION.right + last.x + 46) / 2, first.y - 16, REGION.right - last.x - 46, 36);
    this.addBlock((REGION.left + REGION.right) / 2, REGION.top, REGION.right - REGION.left, 30);

    this.scaleBar = this.scene.add.graphics().setDepth(SCALE.y + 200);
    this.scaleLabels = ["weak", "enough"].map(() => this.addNumber(0, SCALE.y + 24, "15px"));
  }

  createCatapult() {
    const { x, y } = this.catapult;
    this.addScenery("cart", x, y);
    const beam = this.scene.add.rectangle(0, 0, 9, 92, 0x7a4a22).setStrokeStyle(2, 0x3a2210).setOrigin(0.5, 1);
    const cup = this.scene.add.circle(0, -92, 13, 0x5a3517).setStrokeStyle(2, 0x3a2210);
    this.arm = this.scene.add.container(x, y - 26, [beam, cup]).setAngle(-62).setDepth(y + 1);
  }

  /** Swings the arm once and lands a boulder on (x, y). */
  throwBoulder(x, y, onLand) {
    const { scene, arm, catapult } = this;
    audio.sfx("throw");
    scene.tweens.add({ targets: arm, angle: 8, duration: 130, ease: "Quad.easeIn", yoyo: true, hold: 160 });

    const boulder = scene.add.circle(catapult.x, catapult.y - 110, 11, 0x8d8474).setStrokeStyle(3, 0x3b352c).setDepth(2000);
    const flight = { t: 0 };
    scene.tweens.add({
      targets: flight, t: 1, delay: 120, duration: 480,
      onUpdate: () => boulder.setPosition(
        Phaser.Math.Linear(catapult.x, x, flight.t),
        Phaser.Math.Linear(catapult.y - 110, y, flight.t) - Math.sin(flight.t * Math.PI) * 120,
      ),
      onComplete: () => {
        boulder.destroy();
        this.blast(x, y, 0.9);
        audio.sfx("boom");
        onLand();
      },
    });
  }

  /** Throws at each group of stones in turn, then calls back. */
  playShots(groups, onDone) {
    this.isFiring = true;
    this.refresh();
    const next = (index) => {
      if (index === groups.length) {
        this.isFiring = false;
        onDone();
        return;
      }
      const group = groups[index];
      const x = group.reduce((sum, i) => sum + this.places[i].x, 0) / group.length;
      this.throwBoulder(x, this.places[0].y - 50, () => {
        this.scene.tweens.add({ targets: group.map((i) => this.stones[i]), angle: 3, duration: 60, yoyo: true, repeat: 2 });
        this.scene.time.delayedCall(180, () => next(index + 1));
      });
    };
    next(0);
  }

  /** Which stones each shot takes. A stone too heavy to move gets one hopeless shot. */
  groupStones(strength) {
    const { stones } = this.state;
    const shots = assignShots(stones, strength);
    if (!shots) return [[stones.indexOf(Math.max(...stones))]];
    return Array.from({ length: shots.at(-1) }, (_, i) =>
      stones.map((_, stone) => stone).filter((stone) => shots[stone] === i + 1));
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describePanel() {
    const { wall, stones, shots, top, testsLeft, phase, loading, loads, chances } = this.state;
    const title = `WALL ${wall + 1} OF ${WALL_COUNT}     ${stones.length} STONES     ${shots} SHOTS ALLOWED`;

    if (this.isFiring) return [title, "...", "The Titan-Breaker is thinking"];
    if (phase === "load") {
      const { next, carried } = cupOf(this.state);
      return [
        `WALL ${wall + 1} OF ${WALL_COUNT}     SHOT ${loads.length} OF THE TEST     SLIPS LEFT ${chances - 1}`,
        `In the cup: ${carried} of ${loading}. Next stone: ${stones[next]}`,
        "[D] Load it     [F] Full. Throw it     [Q] Leave",
      ];
    }
    const { weak, enough } = knownRange(this.state);
    let known = "";
    if (this.aim <= weak) known = ": too weak";
    else if (this.aim >= enough) known = ": enough";
    return [
      `${title}     TESTS LEFT ${testsLeft}`,
      `Strength ${this.aim} of ${top}${known}`,
      `[A] [D] Aim     ${testsLeft > 0 && !known ? "[ENTER] Test it     " : ""}[F] Fire for real     [Q] Leave`,
    ];
  }

  refresh() {
    const { stones, wall, tested, phase, loads } = this.state;
    const isWeightShown = wall === 0 || this.isLoosened;
    const lastTest = tested.at(-1);
    const isLoading = phase === "load";
    const nextStone = isLoading ? cupOf(this.state).next : null;
    const loaded = isLoading ? stones.map((_, i) => loads.findIndex((load) => load.includes(i)) + 1 || null) : null;
    const shots = loaded ?? (this.isActive && wall === 0 && lastTest ? assignShots(stones, lastTest.strength) : null);

    this.places.forEach((_, i) => {
      const isStanding = i < stones.length;
      this.stones[i].setTint(!isStanding ? 0x8b8b96 : this.isActive && i === nextStone ? 0xffe08a : 0xffffff);
      this.weightLabels[i].setVisible(this.isActive && isStanding).setText(isWeightShown ? `${stones[i]}` : "?");
      this.shotLabels[i].setVisible(this.isActive && isStanding && !!shots?.[i] && (isLoading || !this.isFiring));
      if (shots?.[i] && isStanding) this.shotLabels[i].setText(`shot ${shots[i]}`).setColor(SHOT_COLORS[(shots[i] - 1) % SHOT_COLORS.length]);
    });
    this.drawScale();

    this.wallBlock.body.enable = !this.isSolved;
    this.stones.forEach((stone) => this.fade(stone, this.isSolved ? 0 : 1));
    this.updatePanel();
  }

  /** A ruler of every strength: red has failed, green is enough, and pale is unasked. */
  drawScale() {
    const { left, right, y, height } = SCALE;
    const { top, tested } = this.state;
    const { weak, enough } = knownRange(this.state);
    const step = (right - left) / top;
    const middleOf = (strength) => left + (strength - 0.5) * step;

    this.scaleBar.clear().setVisible(this.isActive);
    this.scaleBar.fillStyle(0x14060a, 0.9).fillRect(left - 4, y - 4, right - left + 8, height + 8);
    for (let strength = 1; strength <= top; strength++) {
      const color = strength <= weak ? 0xa8394a : strength >= enough ? 0x3f9a5a : 0xe6d9ae;
      this.scaleBar.fillStyle(color, 1).fillRect(left + (strength - 1) * step + 1, y, step - 2, height);
    }
    if (this.state.phase === "aim") {
      const x = middleOf(this.aim);
      this.scaleBar.fillStyle(0x14060a, 1).fillTriangle(x - 14, y - 24, x + 14, y - 24, x, y + 1);
      this.scaleBar.fillStyle(0x7ff4ff, 1).fillTriangle(x - 9, y - 21, x + 9, y - 21, x, y - 4);
    }
    tested.forEach(({ strength }) => {
      this.scaleBar.fillStyle(0xffffff, 1).fillRect(middleOf(strength) - 2, y - 4, 4, height + 8);
    });

    const [weakLabel, enoughLabel] = this.scaleLabels;
    const labelY = y + height + 14;
    weakLabel.setVisible(this.isActive && weak > 0).setText(`${weak} too weak`).setColor("#ff9aa6")
      .setOrigin(1, 0.5).setPosition(Math.max(left + 92, left + weak * step), labelY);
    enoughLabel.setVisible(this.isActive).setText(`${enough} enough`).setColor("#9dffa0")
      .setOrigin(0, 0.5).setPosition(Math.min(right - 80, left + (enough - 1) * step), labelY);
    // Close together, the two labels would overlap
    if (enoughLabel.x - weakLabel.x < 12) enoughLabel.setY(labelY + 16);
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle((SCALE.left + SCALE.right) / 2, 690, VIEW_WIDTH);
    audio.sfx("reveal");
    this.walkHeroTo(this.catapult.x - 88, this.catapult.y + 4, "up");
  }

  talkToGrandmaster() {
    const { scene } = this;
    if (this.isSolved) {
      scene.startDialogue(lines.OPENED);
    } else if (this.isLoosened) {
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

  readNames() {
    const { scene } = this;
    if (this.hasReadNames) {
      scene.startDialogue(lines.AT_REST);
      return;
    }
    scene.startDialogue(lines.NAMES, () => {
      this.hasReadNames = true;
      scene.triggerAutosave();
    });
  }

  isBusy() {
    return super.isBusy() || this.isFiring;
  }

  aimAt(strength) {
    const aim = Phaser.Math.Clamp(strength, 1, this.state.top);
    if (aim === this.aim) return;
    this.aim = aim;
    audio.sfx("ratchet");
    this.refresh();
  }

  /** A click on the ruler aims there. */
  handleClick(x, y) {
    const { left, right, y: top, height } = SCALE;
    if (this.isBusy() || this.state.phase !== "aim") return;
    if (x < left || x >= right || y < top - 40 || y > top + height + 40) return;
    this.aimAt(Math.floor(((x - left) / (right - left)) * this.state.top) + 1);
  }

  testAim() {
    const strength = this.aim;
    const next = testStrength(this.state, strength);
    if (next === this.state) {
      audio.sfx("wrong"); // already known, or no tests left
      this.refresh();
      return;
    }
    if (next.phase === "load") {
      this.state = next;
      audio.sfx("select");
      this.refresh();
      return;
    }
    // Behind the unlabelled wall, one boulder: the grouping would give weights away
    const middle = Math.floor(this.state.stones.length / 2);
    this.showTest(next, next.wall === 0 ? this.groupStones(strength) : [[middle - 1, middle]]);
  }

  showTest(next, groups) {
    this.playShots(groups, () => {
      this.state = next;
      audio.sfx(next.tested.at(-1).isEnough ? "success" : "wrong");
      this.refresh();
    });
  }

  /** Loading a stone, or throwing the ones in the cup. */
  load(move) {
    const before = this.state;
    const next = move(before);
    if (next === before) return;
    if (next.mistake) {
      this.state = next;
      this.refresh();
      audio.sfx("wrong");
      const reason = explainMistake(next);
      if (next.phase === "lost") this.scene.startDialogue(lines.lostLoad(reason), () => this.startWall(next.wall));
      else this.scene.startDialogue(lines.misloaded(reason));
      return;
    }
    if (next.phase === "aim") {
      this.showTest(next, [next.loads.at(-1)]); // the last stone was loaded
      return;
    }
    if (next.loads.length > before.loads.length) {
      this.playShots([before.loads.at(-1)], () => {
        this.state = next;
        this.refresh();
      });
      return;
    }
    this.state = next;
    audio.sfx("load");
    this.refresh();
  }

  fireForReal() {
    const strength = this.aim;
    const next = fire(this.state, strength);

    // Out of shots, the catapult stops, however many the wall still needs
    const groups = this.groupStones(strength).slice(0, this.state.shots);
    this.playShots(groups, () => {
      this.state = next;
      if (next.phase === "opened") {
        this.finishWall();
        return;
      }
      audio.sfx("wrong");
      const isTooStrong = strength > knownRange(next).weak && countShots(next.stones, strength) <= next.shots;
      this.scene.cameras.main.shake(isTooStrong ? 700 : 300, isTooStrong ? 0.012 : 0.004);
      this.refresh();
      this.scene.startDialogue(lines.misfired(explainMistake(next)), () => this.startWall(next.wall));
    });
  }

  startWall(wall) {
    this.state = createWall(wall);
    this.aim = this.state.top;
    this.refresh();
  }

  finishWall() {
    const { scene } = this;
    audio.sfx("success");
    if (this.state.wall < WALL_COUNT - 1) {
      this.startWall(this.state.wall + 1);
      scene.triggerAutosave();
      scene.startDialogue(lines.SECOND_WALL);
      return;
    }
    this.isLoosened = true;
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.LOOSENED);
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();

    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      audio.sfx("fanfare");
      scene.tweens.add({ targets: this.stones, y: "+=46", duration: 900, ease: "Quad.easeIn" });
      this.refresh();
      scene.time.delayedCall(1000, () => scene.startDialogue(lines.OPENED));
    });
  }

  musicAt(feetX, feetY) {
    const isHere = feetX > REGION.left && feetY < REGION.bottom && feetY > REGION.top;
    return isHere && !this.isSolved ? "siege" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    if (this.isActive) {
      this.readPuzzleKeys();
      return true;
    }

    if (this.musicAt(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE TITAN-BREAKER SIEGE", "undefeated, for want of titans");
    }

    // He is always there first
    const isBehindWall = this.isSolved && feetY < MEMORIAL_Y;
    this.grandmasterImage.setVisible(!isBehindWall);
    this.memorialImage.setVisible(isBehindWall);

    if (this.isSolved && this.isNear(feetX, feetY, this.memorial)) {
      this.offer(this.hasReadNames ? "[E] Talk" : "[E] Read the stone", () => this.readNames());
    } else if (!isBehindWall && this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isLoosened) prompt = "[E] Load the Titan-Breaker";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  readPuzzleKeys() {
    if (this.isBusy()) return;
    const { enterKey, qKey, fKey, wasd, cursors, input } = this.scene;
    const isPressed = (...keys) => keys.some((key) => Keys.JustDown(key));
    const isHeld = (...keys) => keys.some((key) => input.keyboard.checkDown(key, AIM_REPEAT_MS));

    if (isPressed(qKey)) this.closePuzzle();
    else if (this.state.phase === "load") {
      if (isPressed(wasd.right, cursors.right)) this.load(loadStone);
      else if (isPressed(fKey)) this.load(throwLoad);
    } else if (isHeld(wasd.left, cursors.left)) this.aimAt(this.aim - 1);
    else if (isHeld(wasd.right, cursors.right)) this.aimAt(this.aim + 1);
    else if (isPressed(enterKey)) this.testAim();
    else if (isPressed(fKey)) this.fireForReal();
  }

  getProgress() {
    return {
      quest4Discovered: this.isBriefed,
      quest4PhysicalSolved: this.isLoosened,
      quest4Solved: this.isSolved,
      answerSearchUnlocked: this.isSolved,
      quest4Data: { wall: this.state.wall, hasReadNames: this.hasReadNames },
    };
  }
}
