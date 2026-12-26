import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import {
  STAGE_COUNT, createPathState, explainMistake, claim, isAtWall, isTogether, walk,
} from "../puzzles/circlingHall";
import { withChoice } from "./choices";
import { RegionQuest } from "./regionQuest";
import * as lines from "./circlingDialogue";

const REGION = { left: 1344, right: 2016, top: 704, bottom: 1088 };
const VIEW_WIDTH = 800; // world width that shows the whole hall
const LANE = { left: 1424, middle: 1680, right: 1936, y: 1040 };
const ECHO_SIDE = 46; // how far behind the hero the Echo stands
const CROSSING_MS = 230;
const REVEAL_MS = 1500;

// The drawing on the floor: the path comes in from the left, and circles at the right
const DRAWING = { left: 1490, right: 1900, y: 860, radiusX: 105, radiusY: 78 };

const GOLD = 0xffcf8a;
const HERO_COLOR = 0x7ff4ff;
const ECHO_COLOR = 0xc9a3ff;
const ECHO_GLOW = 0x7a4fd0; // screened over the hero's own colours, for a ghost
const KEYS = { 1: "same", 2: "double", b: "back" };
const ANSWERS = { c: "circle", x: "end" };

/**
 * Temple of Echoes, Quest 7: walk a path of identical rooms with an Echo twice
 * as fast. Rules live in puzzles/circlingHall.js; this draws them and reads the
 * keys. One hall plays every room: the hero leaves at the right and comes back in
 * at the left.
 */
export class CirclingQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, GOLD);
    this.rules = lines.RULES;
    this.challengeId = "fast-slow";
    this.isBriefed = !!saved?.quest7Discovered;
    this.isFound = !!saved?.quest7PhysicalSolved;
    this.isSolved = !!saved?.quest7Solved;
    this.state = createPathState(saved?.quest7Data?.stage ?? 0);

    const { objects } = map.getObjectLayer("Circling Hall");
    this.grandmaster = objects.find((o) => o.name === "circling_grandmaster");
    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addGrandmaster(this.grandmaster);

    this.shade = scene.add.rectangle(
      (REGION.left + REGION.right) / 2, (REGION.top + REGION.bottom) / 2,
      REGION.right - REGION.left, REGION.bottom - REGION.top, 0x05060c,
    ).setDepth(3).setAlpha(0);
    this.drawing = scene.add.graphics().setDepth(4);
    this.echoImage = scene.add.sprite(LANE.middle, LANE.y, scene.idleTexture.right)
      .setScale(scene.player.scale).setTint(ECHO_GLOW).setTintMode(Phaser.TintModes.SCREEN).setAlpha(0).setDepth(LANE.y - 1);
    this.createPanel();
    this.refresh();
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describeRoom() {
    if (isAtWall(this.state)) return "\"Ow.\" The Echo found a wall";
    if (this.state.justMet) return "You meet the Echo again";
    return isTogether(this.state) ? "The Echo is here with you" : "You are alone";
  }

  describePanel() {
    const { stage, goal, stepsLeft, phase } = this.state;
    const title = `PATH ${stage + 1} OF ${STAGE_COUNT}     ${goal === "find" ? "WHERE DOES THE CIRCLE BEGIN?" : "DOES IT END, OR CIRCLE?"}${stepsLeft === null ? "" : `     OIL ${stepsLeft}`}`;
    if (phase === "solved") return [title, "That is proof", "Look at the floor"];
    if (goal === "find") {
      return [title, this.describeRoom(), "[1] One room each   [2] Echo walks two   [B] Entrance   [ENTER] Begins here   [Q] Leave"];
    }
    return [title, this.describeRoom(), "[1] One room each   [2] Echo walks two   [C] It circles   [X] It ends   [Q] Leave"];
  }

  isDark() {
    return this.isActive && !this.state.isLit && this.state.phase === "walking";
  }

  refresh() {
    this.fade(this.shade, this.isDark() ? 0.65 : 0);
    this.drawPath();
    this.updatePanel();
  }

  /** Where each room of the path goes in the drawing. */
  placeRooms({ tail, loop }) {
    const { left, right, y, radiusX, radiusY } = DRAWING;
    if (loop === 0) {
      return Array.from({ length: tail }, (_, i) => ({ x: left + (i * (right - left)) / (tail - 1), y }));
    }
    const circleLeft = right - 2 * radiusX;
    const straight = Array.from({ length: tail }, (_, i) => ({ x: left + (i * (circleLeft - left)) / tail, y }));
    const circle = Array.from({ length: loop }, (_, i) => {
      const angle = Math.PI + (i * 2 * Math.PI) / loop;
      return { x: right - radiusX + Math.cos(angle) * radiusX, y: y + Math.sin(angle) * radiusY };
    });
    return [...straight, ...circle];
  }

  /** Drawn while the path is lit, and once its answer is known. */
  drawPath() {
    this.drawing.clear();
    const { path, phase, hero, echo } = this.state;
    if (!this.isActive || this.isDark()) return;

    const rooms = this.placeRooms(path);
    const links = rooms.slice(1).map((room, i) => [rooms[i], room]);
    if (path.loop > 0) links.push([rooms.at(-1), rooms[path.tail]]);
    this.drawing.lineStyle(9, 0x0a0c14, 0.75);
    links.forEach(([a, b]) => this.drawing.lineBetween(a.x, a.y, b.x, b.y));
    this.drawing.lineStyle(4, GOLD, 1);
    links.forEach(([a, b]) => this.drawing.lineBetween(a.x, a.y, b.x, b.y));

    rooms.forEach(({ x, y }, i) => {
      const isBeginning = phase !== "walking" && path.loop > 0 && i === path.tail;
      this.drawing.fillStyle(0x0a0c14, 1).fillCircle(x, y, 12);
      this.drawing.fillStyle(isBeginning ? 0xffffff : GOLD, 1).fillCircle(x, y, isBeginning ? 10 : 8);
    });
    if (path.loop === 0) {
      const { x, y } = rooms.at(-1);
      this.drawing.fillStyle(0x0a0c14, 1).fillRect(x + 16, y - 24, 10, 48);
    }
    // The hero is a dot and the Echo a ring around it, so both show in one room
    this.drawing.lineStyle(4, ECHO_COLOR, 1).strokeCircle(rooms[echo].x, rooms[echo].y, 16);
    this.drawing.fillStyle(HERO_COLOR, 1).fillCircle(rooms[hero].x, rooms[hero].y, 7);
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle((REGION.left + REGION.right) / 2, (REGION.top + REGION.bottom) / 2 - 30, VIEW_WIDTH);
    audio.sfx("reveal");
    this.startPath(this.state.stage);
  }

  startPath(stage) {
    this.state = createPathState(stage);
    this.scene.tweens.killTweensOf(this.echoImage);
    this.echoImage.setPosition(LANE.middle - ECHO_SIDE, this.laneY()).setAlpha(0.75);
    this.walkHeroTo(LANE.middle, LANE.y, "right");
  }

  /** The hero's centre when their feet are on the lane. */
  laneY() {
    const { player } = this.scene;
    return player.y + LANE.y - player.body.bottom;
  }

  /** Goes out through one door and in through the left one, into the next room. */
  changeRoom(exitX) {
    const { scene } = this;
    const { player } = scene;
    const wasTogether = this.echoImage.alpha > 0;
    const echoComes = isTogether(this.state);
    const echoStays = exitX === LANE.left; // only the hero goes back
    const facing = exitX < player.x ? "left" : "right";

    const cross = (target, x, alpha, onComplete) => {
      target.anims.play(`plains-walk-${x < target.x ? "left" : "right"}`, true);
      scene.tweens.add({ targets: target, x, alpha, duration: CROSSING_MS, onComplete });
    };

    this.isWalking = true;
    scene.lastFacing = facing;
    if (wasTogether && !echoStays) cross(this.echoImage, exitX, 0);
    cross(player, exitX, 0, () => {
      this.refresh();
      scene.tweens.killTweensOf(this.echoImage);
      this.echoImage.setPosition(LANE.left - ECHO_SIDE, player.y).setAlpha(0);
      player.setX(LANE.left);
      if (echoComes) cross(this.echoImage, LANE.middle - ECHO_SIDE, 0.75, () => this.stand(this.echoImage));
      cross(player, LANE.middle, 1, () => {
        this.stand(player);
        this.isWalking = false;
        scene.lastFacing = "right";
        if (this.state.justMet) audio.sfx("echo");
      });
    });
  }

  stand(sprite) {
    sprite.anims.stop();
    sprite.setTexture(this.scene.idleTexture.right);
  }

  talkToGrandmaster() {
    const { scene } = this;
    if (this.isSolved) {
      scene.startDialogue(lines.AT_REST);
    } else if (this.isFound) {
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
      scene.startDialogue(withChoice(lines.BRIEFING, "circling"), () => {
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
    if (!this.isActive || this.isBusy() || repeat) return;
    const name = key.toLowerCase();
    if (KEYS[name]) this.makeMove(KEYS[name]);
    else if (ANSWERS[name]) this.answer(ANSWERS[name]);
  }

  makeMove(name) {
    const next = walk(this.state, name);
    if (next === this.state) return;
    this.state = next;
    if (next.phase === "lost") {
      this.losePath();
      return;
    }
    audio.sfx("whoosh");
    this.changeRoom(name === "back" ? LANE.left : LANE.right);
  }

  answer(what) {
    const next = claim(this.state, what);
    if (next === this.state) return;
    this.state = next;
    if (next.phase === "lost") {
      this.losePath();
      return;
    }
    audio.sfx("success");
    this.refresh();
    this.scene.time.delayedCall(REVEAL_MS, () => this.finishPath());
  }

  losePath() {
    const { state } = this;
    this.refresh();
    const reason = explainMistake(state);
    this.handleLoss(reason, lines.lost(reason), () => this.startPath(state.stage));
  }

  finishPath() {
    const { scene } = this;
    const next = this.state.stage + 1;
    if (next < STAGE_COUNT) {
      this.startPath(next);
      scene.triggerAutosave();
      scene.startDialogue(lines.NEXT_PATH[next]);
      return;
    }
    this.isFound = true;
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.FOUND);
  }

  closePuzzle() {
    super.closePuzzle();
    this.fade(this.echoImage, 0);
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();
    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      audio.sfx("fanfare");
      scene.time.delayedCall(700, () => scene.startDialogue(lines.CIRCLED));
    });
  }

  isInside(feetX, feetY) {
    return feetX > REGION.left && feetX < REGION.right && feetY > REGION.top && feetY < REGION.bottom + 20;
  }

  musicAt(feetX, feetY) {
    return this.isInside(feetX, feetY) && !this.isSolved ? "circling" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    if (this.isActive) {
      this.readPuzzleKeys();
      return true;
    }

    if (this.isInside(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE CIRCLING HALL", "you have been here before");
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isFound) prompt = "[E] Walk with the Echo";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  readPuzzleKeys() {
    if (this.isBusy()) return;
    const { enterKey, qKey } = this.scene;
    if (Phaser.Input.Keyboard.JustDown(qKey)) this.closePuzzle();
    else if (Phaser.Input.Keyboard.JustDown(enterKey)) this.answer("here");
  }

  getProgress() {
    return {
      quest7Discovered: this.isBriefed,
      quest7PhysicalSolved: this.isFound,
      quest7Solved: this.isSolved,
      fastSlowUnlocked: this.isSolved,
      quest7Data: { stage: this.state.stage },
    };
  }
}
