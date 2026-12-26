import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import {
  LEAST_URGENT, STAGE_COUNT, createLetters, explainMistake, stay, swap, takeNext, waysOut,
} from "../puzzles/lastLetters";
import { withChoice } from "./choices";
import { RegionQuest, drawBranch, drawOnlyNear, ensureTexture } from "./regionQuest";
import * as lines from "./lettersDialogue";

const REGION = { left: 1984, right: 2752, top: 640, bottom: 1152 };
const CENTER = { x: 2400, viewX: 2368, y: 906 };
const VIEW_WIDTH = 860;
const TREE = { width: 672, height: 400, bottom: 1068 };
const PILE = { width: 540, height: 66 };
const LETTER = { width: 44, height: 28 };
const TOP_Y = 782;
const ROW_STEP = 66;
const ROW_WIDTH = 544;
const HERO_Y = 1100;

const MOVE_MS = 300;
const PAUSE_MS = 350;
const REVEAL_MS = 1300;
const LOOSE_COLOR = 0xffe27a;

const KEYS = {
  a: "left", arrowleft: "left", d: "right", arrowright: "right", w: "up", arrowup: "up", s: "stay", arrowdown: "stay",
};

/** A broken trunk, wider than a house, hollow at the front. Drawn at half size, so that its pixels show. */
function paintHollowTree(context) {
  const { width, height } = TREE;
  context.scale(0.5, 0.5);
  const shape = (color, inset, points) => {
    context.fillStyle = color;
    context.beginPath();
    points.forEach(([x, y], i) => context[i ? "lineTo" : "moveTo"](x, y + inset));
    context.closePath();
    context.fill();
  };
  // Broken off at the top, and wider where the roots begin
  const broken = [30, 8, 34, 2, 26, 12, 36, 6, 28, 0, 32, 14, 24].map((y, i, all) => [44 + (i * (width - 88)) / (all.length - 1), y]);
  const outline = (d) => [
    ...broken.map(([x, y]) => [x + (x < width / 2 ? d : -d), y + d]),
    [width - 34 - d, height * 0.72], [width - d, height - 14 - d], [width - 70, height - d],
    [70, height - d], [d, height - 14 - d], [34 + d, height * 0.72],
  ];
  shape("#2a190c", 0, outline(0));
  shape("#6b4526", 0, outline(5));
  // Grooves in the bark, and moss where the rain gets in
  for (let i = 0; i < 150; i++) {
    const x = 46 + Math.floor(((i * 97) % (width - 92)) / 4) * 4;
    const y = 40 + ((i * 53) % (height - 80));
    context.fillStyle = ["#4c2e17", "#5a381d", "#835a34"][i % 3];
    context.fillRect(x, y, 4, 14 + ((i * 7) % 34));
  }
  broken.forEach(([x, y], i) => {
    for (let k = 0; k < 9; k++) {
      context.fillStyle = ["#5d8a2c", "#7fae3a", "#3f6a22"][(i + k) % 3];
      context.fillRect(x - 22 + ((i * 13 + k * 11) % 40), y + 10 + ((i * 5 + k * 7) % 22), 6, 4 + ((i + k) % 3) * 4);
    }
  });
  const opening = (color, inset) => {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(52 + inset, height - 12);
    context.lineTo(52 + inset, 150);
    context.bezierCurveTo(60 + inset, 20 + inset, width - 60 - inset, 20 + inset, width - 52 - inset, 150);
    context.lineTo(width - 52 - inset, height - 12);
    context.closePath();
    context.fill();
  };
  opening("#2a190c", 0);
  opening("#93683d", 5);
  opening("#1d130b", 12);
  for (let i = 0; i < 46; i++) { // the grain of the wood inside
    context.fillStyle = i % 2 ? "#261a10" : "#150d07";
    context.fillRect(84 + Math.floor(((i * 83) % (width - 172)) / 4) * 4, 130 + ((i * 47) % (height - 230)), 4, 30 + ((i * 11) % 50));
  }
}

/** Thousands of letters, as deep as a doorstep. */
function paintPile(context) {
  for (let i = 0; i < 150; i++) {
    const x = (i * 61) % (PILE.width - 26);
    const fromMiddle = Math.abs(x + 13 - PILE.width / 2) / (PILE.width / 2);
    const depth = 10 + fromMiddle * (PILE.height - 28); // heaped up at the sides
    context.save();
    context.translate(x + 13, PILE.height - 9 - (((i * 29) % 100) / 100) * depth);
    context.rotate((((i * 37) % 100) / 100 - 0.5) * 0.9);
    context.fillStyle = "#3a2a18";
    context.fillRect(-12, -8, 24, 16);
    context.fillStyle = ["#cfc19b", "#b9a981", "#ded1ae"][i % 3];
    context.fillRect(-10, -6, 20, 12);
    context.fillStyle = "#8c3a2e";
    context.fillRect(-2, -2, 4, 4);
    context.restore();
  }
}

function paintLetter(context) {
  const { width, height } = LETTER;
  const rect = (color, x, y, w, h) => {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  };
  rect("#3a2a18", 0, 0, width, height);
  rect("#ece0c2", 2, 2, width - 4, height - 4);
  for (let i = 0; i < 10; i++) { // the flap
    rect("#b9a981", 2 + i * 2, 2 + i, 2, 2);
    rect("#b9a981", width - 4 - i * 2, 2 + i, 2, 2);
  }
  rect("#a33a2e", width / 2 - 3, 9, 6, 6); // the seal
}

/**
 * Verdant Arbor, Quest 15, and the end of the region: always send the most urgent
 * letter, and keep the tree in shape. Rules live in puzzles/lastLetters.js; this draws
 * them and reads the keys.
 */
export class LettersQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0xe9d9a8);
    this.rules = lines.RULES;
    this.challengeId = "heap";
    this.isBriefed = !!saved?.quest15Discovered;
    this.isFound = !!saved?.quest15PhysicalSolved;
    this.isSolved = !!saved?.quest15Solved;
    this.hasSeenEnding = !!saved?.quest15Data?.hasSeenEnding;
    this.state = createLetters(saved?.quest15Data?.stage ?? 0);

    const { objects } = map.getObjectLayer("Last Letters");
    this.grandmaster = objects.find((o) => o.name === "letters_grandmaster");
    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addGrandmaster(this.grandmaster);

    ensureTexture(scene, "hollow-tree", TREE.width / 2, TREE.height / 2, paintHollowTree);
    scene.textures.get("hollow-tree").setFilter(Phaser.Textures.FilterMode.NEAREST);
    ensureTexture(scene, "letter-pile", PILE.width, PILE.height, paintPile);
    ensureTexture(scene, "letter", LETTER.width, LETTER.height, paintLetter);
    scene.add.image(CENTER.x, TREE.bottom, "hollow-tree").setOrigin(0.5, 1).setScale(2).setDepth(1);
    this.pile = scene.add.image(CENTER.x, TREE.bottom - 14, "letter-pile").setOrigin(0.5, 1).setDepth(1.5).setAlpha(this.isFound ? 0 : 1);
    // From the forest down to the foot, so that nobody can walk in from behind
    this.addBlock(CENTER.x, (REGION.top + TREE.bottom) / 2, TREE.width - 60, TREE.bottom - REGION.top - 16);

    this.shade = scene.add.rectangle(CENTER.viewX, (REGION.top + REGION.bottom) / 2, REGION.right - REGION.left, REGION.bottom - REGION.top, 0x0a0805)
      .setDepth(2).setAlpha(0);
    this.branches = drawOnlyNear(scene.add.graphics().setDepth(3), { x: CENTER.viewX, y: (REGION.top + REGION.bottom) / 2 });
    this.glow = scene.add.rectangle(0, 0, LETTER.width + 10, LETTER.height + 10).setStrokeStyle(3, LOOSE_COLOR).setDepth(6).setVisible(false);
    this.views = new Map(); // by number, since no two letters have the same
    this.lastLetter = this.addLetter(LEAST_URGENT, CENTER.x, TREE.bottom - 34);
    this.createPanel();
    this.syncLetters(0);
    this.refresh();
  }

  /** The brambles pull back when the quest before this one is solved. */
  open(isAlreadyOpen = false) {
    super.open();
    this.scene.clearBrambles("letters", isAlreadyOpen);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  isPlaying() {
    return this.state.phase === "ready" || this.state.phase === "moving";
  }

  isDark() {
    return this.isActive && this.state.isDark && this.isPlaying();
  }

  /** The letters hanging in the tree. Once they are sent, none do. */
  hanging() {
    return this.isFound ? [] : this.state.letters;
  }

  /** Rows of one, two, four and eight places. */
  placeOf(i) {
    const row = Math.floor(Math.log2(i + 1));
    const places = 2 ** row;
    const column = i + 1 - places;
    return { x: CENTER.x + ((column + 0.5) / places - 0.5) * ROW_WIDTH, y: TOP_Y + row * ROW_STEP };
  }

  isSeen(i) {
    if (!this.isDark()) return true;
    return i === this.state.loose || Object.values(waysOut(this.state)).includes(i);
  }

  describePanel() {
    const { stage, phase, events, step, letters, loose, isSinking } = this.state;
    const title = `TREE ${stage + 1} OF ${STAGE_COUNT}     LETTER ${Math.min(step + 1, events.length)} OF ${events.length}`;
    if (phase === "done") return [title, "Everything is where it belongs", ""];
    if (phase === "lost") return [title, "...", ""];
    if (phase === "ready" || this.isMoving) return [title, events[step]?.type === "arrive" ? "A letter falls in" : "The most urgent one leaves", ""];
    const { left, right, up } = waysOut(this.state);
    if (!isSinking) return [title, `This letter: ${letters[loose]}    Above it: ${letters[up]}`, "[W] Change places   [S] It stays here   [Q] Leave"];
    const below = [left, right].filter((place) => place !== undefined).map((place) => letters[place]);
    const keys = ["[A] Swap with the left", ...(right === undefined ? [] : ["[D] Swap with the right"]), "[S] It stays here", "[Q] Leave"];
    return [title, `This letter: ${letters[loose]}    Below it: ${below.join(" and ")}`, keys.join("   ")];
  }

  addLetter(number, x, y) {
    const label = this.addNumber(0, 2, "19px").setText(number);
    return this.scene.add.container(x, y, [this.scene.add.image(0, 0, "letter"), label]).setDepth(5);
  }

  /** Moves every letter to its place. New ones fall in, and sent ones fly off. */
  syncLetters(duration) {
    const { scene, views } = this;
    const letters = this.hanging();
    for (const [number, view] of views) {
      if (letters.includes(number)) continue;
      views.delete(number);
      scene.tweens.killTweensOf(view);
      if (duration === 0) {
        view.destroy();
        continue;
      }
      view.setDepth(REGION.bottom + 20);
      scene.tweens.add({
        targets: view, x: view.x + Phaser.Math.Between(-260, 260), y: REGION.top - 120, angle: Phaser.Math.Between(-60, 60), alpha: 0,
        duration: 1100, ease: "Sine.easeIn", onComplete: () => view.destroy(),
      });
    }
    letters.forEach((number, i) => {
      const { x, y } = this.placeOf(i);
      if (!views.has(number)) views.set(number, this.addLetter(number, x, duration === 0 ? y : TOP_Y - 60));
      const view = views.get(number);
      scene.tweens.killTweensOf(view);
      if (duration === 0) view.setPosition(x, y);
      else scene.tweens.add({ targets: view, x, y, duration, ease: "Sine.easeInOut" });
    });
  }

  refresh() {
    const letters = this.hanging();
    const { loose } = this.state;
    this.fade(this.shade, this.isDark() ? 0.6 : 0);
    this.branches.clear();
    letters.forEach((number, i) => {
      const above = (i - 1) >> 1;
      if (i > 0 && this.isSeen(i) && this.isSeen(above)) drawBranch(this.branches, this.placeOf(above), this.placeOf(i));
      // While letters are on the move, the dark hides only those that stay where they are
      this.views.get(number)?.setVisible(this.isSeen(i));
    });
    const isWaiting = this.isActive && loose !== null && !this.isMoving && this.state.phase !== "done";
    this.glow.setVisible(isWaiting);
    if (isWaiting) this.glow.setPosition(this.placeOf(loose).x, this.placeOf(loose).y);
    this.lastLetter.setVisible(this.isFound && !this.hasSeenEnding);
    this.updatePanel();
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle(CENTER.viewX, CENTER.y, VIEW_WIDTH);
    audio.sfx("reveal");
    this.startTree(this.state.stage);
  }

  startTree(stage) {
    this.state = createLetters(stage);
    this.isMoving = false;
    this.syncLetters(0);
    this.walkHeroTo(CENTER.x, HERO_Y, "up");
  }

  talkToGrandmaster() {
    const { scene } = this;
    if (this.isSolved) {
      if (this.hasSeenEnding) scene.startDialogue(lines.AT_REST);
      else this.playEnding();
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
      scene.startDialogue(withChoice(lines.BRIEFING, "letters"), () => {
        this.isBriefed = true;
        scene.triggerAutosave();
        this.begin();
        scene.startDialogue(lines.RULES);
      });
    }
  }

  isBusy() {
    return this.isWalking || this.isMoving || !this.isPlaying() || this.scene.isDialogueActive;
  }

  handleTyping({ key, repeat }) {
    const move = KEYS[key.toLowerCase()];
    if (!move || !this.isActive || this.isBusy() || repeat || this.state.phase !== "moving") return;
    const before = this.state;
    this.state = move === "stay" ? stay(before) : swap(before, move);
    if (this.state === before) {
      audio.sfx("wrong"); // nobody there to change places with
      return;
    }
    audio.sfx(move === "stay" ? "stamp" : "page");
    this.settleIn(MOVE_MS);
  }

  /** Lets the letters move to where the rules have put them, and then goes on. */
  settleIn(duration) {
    this.isMoving = true;
    this.syncLetters(duration);
    this.refresh();
    this.scene.time.delayedCall(duration + 40, () => {
      this.isMoving = false;
      this.refresh();
      if (this.state.phase === "lost") this.loseTree();
      else if (this.state.phase === "done") this.showDone();
    });
  }

  showDone() {
    audio.sfx("success");
    this.scene.time.delayedCall(REVEAL_MS, () => this.finishTree());
  }

  loseTree() {
    const { state } = this;
    const reason = explainMistake(state);
    this.handleLoss(reason, lines.lost(reason), () => this.startTree(state.stage));
  }

  finishTree() {
    const { scene } = this;
    const next = this.state.stage + 1;
    if (next < STAGE_COUNT) {
      this.startTree(next);
      scene.triggerAutosave();
      scene.startDialogue(lines.NEXT_TREE[next]);
      return;
    }
    this.isFound = true;
    this.closePuzzle();
    this.syncLetters(MOVE_MS); // all the others leave
    this.fade(this.pile, 0);
    this.releaseLetters();
    this.refresh();
    scene.triggerAutosave();
    scene.startDialogue(lines.FOUND);
  }

  /** Everything in the pile goes up and out, a few at a time. */
  releaseLetters() {
    const { scene } = this;
    for (let i = 0; i < 40; i++) {
      const letter = scene.add.image(CENTER.x + Phaser.Math.Between(-250, 250), TREE.bottom - Phaser.Math.Between(24, 60), "letter")
        .setScale(0.6).setDepth(REGION.bottom + 20).setVisible(false);
      scene.tweens.add({
        targets: letter, x: letter.x + Phaser.Math.Between(-300, 300), y: REGION.top - 200, angle: Phaser.Math.Between(-200, 200),
        delay: i * 70, duration: Phaser.Math.Between(1400, 2200), ease: "Sine.easeIn",
        onStart: () => letter.setVisible(true), onComplete: () => letter.destroy(),
      });
    }
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();
    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      audio.sfx("fanfare");
      scene.time.delayedCall(700, () => this.playEnding());
    });
  }

  playEnding() {
    this.scene.startDialogue(lines.ENDING, () => {
      this.hasSeenEnding = true;
      this.refresh();
      audio.sfx("fanfare");
      this.scene.triggerAutosave();
      this.scene.showTitleCard("VERDANT ARBOR", "has passed it on");
    });
  }

  isInside(feetX, feetY) {
    return feetX > REGION.left && feetX < REGION.right && feetY > REGION.top && feetY < REGION.bottom;
  }

  musicAt(feetX, feetY) {
    return this.isInside(feetX, feetY) && !this.hasSeenEnding ? "letters" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    const { scene } = this;
    if (this.isActive) {
      if (this.isBusy()) return true;
      if (Phaser.Input.Keyboard.JustDown(scene.qKey)) {
        this.closePuzzle();
      } else if (this.state.phase === "ready") {
        // A short rest between two letters, so that each can be followed
        this.isMoving = true;
        scene.time.delayedCall(PAUSE_MS, () => {
          this.state = takeNext(this.state);
          audio.sfx("page");
          this.settleIn(MOVE_MS * 2);
        });
      }
      return true;
    }

    if (this.isInside(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      scene.showTitleCard("THE LAST LETTERS", "return to sender");
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isFound) prompt = "[E] Sort the letters";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  getProgress() {
    return {
      quest15Discovered: this.isBriefed,
      quest15PhysicalSolved: this.isFound,
      quest15Solved: this.isSolved,
      heapUnlocked: this.isSolved,
      quest15Data: { stage: this.state.stage, hasSeenEnding: this.hasSeenEnding },
    };
  }
}
