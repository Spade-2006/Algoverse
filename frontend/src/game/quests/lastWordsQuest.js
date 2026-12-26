import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import {
  KIND_COUNT, STAGE_COUNT, agree, createArgument, currentWord, explainMistake, put, stop, take,
} from "../puzzles/lastWords";
import { withChoice } from "./choices";
import { RegionQuest, ensureTexture } from "./regionQuest";
import * as lines from "./lastWordsDialogue";

const REGION = { left: 160, right: 832, top: 192, bottom: 576 };
const VIEW_WIDTH = 800; // world width that shows the whole hall
const HERO_SPOT = { x: 490, y: 548 };
const PILE = { x: 250, y: 540, step: 46, scale: 2.5 };
const SPEAKER = { x: 590, y: 440, scale: 5 };
const MOVE_MS = 240;
const REVEAL_MS = 1100;
const MASK = { width: 16, height: 18 };

const COLORS = ["#e8785a", "#5ab4e8", "#7ed06a", "#e8c84a"];
// The mark on each forehead, so that colour is never the only clue
const MARKS = [
  ["0110", "0110", "0000"],
  ["1111", "0000", "1111"],
  ["0110", "1111", "1111"],
  ["1001", "0110", "1001"],
];
const KEYS = { p: put, t: take, x: stop };

function paintMask(context, kind, isAnswer) {
  const row = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  const outline = "#1a1420";
  row(outline, 2, 0, 12, 18);
  row(outline, 0, 2, 16, 12);
  row(COLORS[kind], 3, 1, 10, 16);
  row(COLORS[kind], 1, 3, 14, 10);
  MARKS[kind].forEach((line, y) => [...line].forEach((bit, x) => {
    if (bit === "1") row("#ffffff", 6 + x, 2 + y, 1, 1);
  }));
  row(outline, 3, 7, 3, 2);
  row(outline, 10, 7, 3, 2);
  if (isAnswer) {
    row(outline, 4, 12, 8, 1); // a closed mouth: it has said its piece
    row(outline, 3, 11, 1, 1);
    row(outline, 12, 11, 1, 1);
  } else {
    row(outline, 6, 11, 4, 4); // an open one: still asking
  }
}

const textureOf = ({ kind, isAnswer }) => `mask-${kind}-${isAnswer ? "answer" : "question"}`;

/**
 * Temple of Echoes, Quest 8: settle an argument between masks by keeping a pile
 * of the questions still waiting. Rules live in puzzles/lastWords.js; this draws
 * them and reads the keys.
 */
export class LastWordsQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0xc9a3ff);
    this.rules = lines.RULES;
    this.challengeId = "stack";
    this.isBriefed = !!saved?.quest8Discovered;
    this.isSettled = !!saved?.quest8PhysicalSolved;
    this.isSolved = !!saved?.quest8Solved;
    this.state = createArgument(saved?.quest8Data?.stage ?? 0);

    const { objects } = map.getObjectLayer("Hall of Last Words");
    this.grandmaster = objects.find((o) => o.name === "words_grandmaster");
    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addGrandmaster(this.grandmaster);

    for (let kind = 0; kind < KIND_COUNT; kind++) {
      for (const isAnswer of [false, true]) {
        ensureTexture(scene, textureOf({ kind, isAnswer }), MASK.width, MASK.height, (context) => paintMask(context, kind, isAnswer));
      }
    }
    this.createAudience(objects.filter((o) => o.name === "words_mask"));

    this.shade = scene.add.rectangle(
      (REGION.left + REGION.right) / 2, (REGION.top + REGION.bottom) / 2,
      REGION.right - REGION.left, REGION.bottom - REGION.top, 0x05060c,
    ).setDepth(3).setAlpha(0);
    this.speaker = scene.add.image(SPEAKER.x, SPEAKER.y, textureOf({ kind: 0, isAnswer: false }))
      .setOrigin(0.5, 1).setScale(SPEAKER.scale).setDepth(REGION.bottom + 100).setVisible(false);
    this.pileMasks = [];
    this.pileLabels = [];
    this.createPanel();
    this.refresh();
  }

  /** The masks along the wall, who have opinions but no part in the puzzle. */
  createAudience(places) {
    places.forEach(({ x, y }, i) => {
      const mask = this.scene.add.image(x, y, textureOf({ kind: i % KIND_COUNT, isAnswer: i % 2 === 1 })).setScale(2).setDepth(4);
      if (this.isSolved) return;
      this.scene.tweens.add({ targets: mask, y: y - 5, duration: 420 + i * 60, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    });
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  wordText({ kind, isAnswer }) {
    return lines.WORDS[kind][isAnswer ? "answer" : "question"];
  }

  /** In the dark only the top is shown, always in the same place. */
  shownPile() {
    const { pile, isDark, phase } = this.state;
    if (!this.isActive) return [];
    return isDark && phase === "arguing" ? pile.slice(-1) : pile;
  }

  describePanel() {
    const { stage, index, phase } = this.state;
    const title = `ARGUMENT ${stage + 1} OF ${STAGE_COUNT}     WORD ${index + 1}`;
    if (phase === "settled") return [title, "It is settled", "Listen"];

    const word = currentWord(this.state);
    if (!word) {
      return [title.replace(/WORD.*/, "SILENCE"), "Was everyone answered?", "[ENTER] Everyone was answered   [X] No, that is wrong   [Q] Leave"];
    }
    return [
      title,
      `${word.isAnswer ? "Answer" : "Question"}: "${this.wordText(word)}"`,
      "[P] Put it on the pile   [T] It answers the top   [X] Stop, that is wrong   [Q] Leave",
    ];
  }

  refresh() {
    const word = currentWord(this.state);
    this.scene.tweens.killTweensOf(this.speaker); // or its last step would move the next mask
    this.speaker.setVisible(this.isActive && word !== null);
    if (word) this.speaker.setTexture(textureOf(word)).setPosition(SPEAKER.x, SPEAKER.y).setScale(SPEAKER.scale).setAlpha(1);

    this.fade(this.shade, this.isActive && this.state.isDark && this.state.phase === "arguing" ? 0.65 : 0);
    this.drawPile();
    this.updatePanel();
  }

  drawPile() {
    [...this.pileMasks, ...this.pileLabels].forEach((item) => item.destroy());
    const pile = this.shownPile();
    this.pileMasks = pile.map((kind, i) => this.scene.add.image(PILE.x, PILE.y - i * PILE.step, textureOf({ kind, isAnswer: false }))
      .setOrigin(0.5, 1).setScale(PILE.scale).setDepth(REGION.bottom + 10 + i));
    this.pileLabels = pile.map((kind, i) => {
      const isTop = i === pile.length - 1;
      return this.addNumber(PILE.x + 32, PILE.y - 22 - i * PILE.step, "15px").setOrigin(0, 0.5)
        .setText(lines.WORDS[kind].question).setColor(isTop ? "#ffffff" : "#8f8aa0");
    });
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle((REGION.left + REGION.right) / 2, (REGION.top + REGION.bottom) / 2 - 30, VIEW_WIDTH);
    audio.sfx("reveal");
    this.startArgument(this.state.stage);
  }

  startArgument(stage) {
    this.state = createArgument(stage);
    this.walkHeroTo(HERO_SPOT.x, HERO_SPOT.y, "up");
  }

  talkToGrandmaster() {
    const { scene } = this;
    if (this.isSolved) {
      scene.startDialogue(lines.AT_REST);
    } else if (this.isSettled) {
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
      scene.startDialogue(withChoice(lines.BRIEFING, "lastWords"), () => {
        this.isBriefed = true;
        scene.triggerAutosave();
        this.begin();
        scene.startDialogue(lines.RULES);
      });
    }
  }

  isBusy() {
    return this.isWalking || this.isMoving || this.state.phase !== "arguing" || this.scene.isDialogueActive;
  }

  handleTyping({ key, repeat }) {
    if (!this.isActive || this.isBusy() || repeat) return;
    const act = KEYS[key.toLowerCase()];
    if (act) this.play(act);
  }

  play(act) {
    const before = this.state;
    const next = act(before);
    if (next === before) return;
    this.state = next;

    if (next.phase === "lost") {
      this.loseArgument();
    } else if (next.phase === "settled") {
      audio.sfx("success");
      this.refresh();
      this.scene.time.delayedCall(REVEAL_MS, () => this.finishArgument());
    } else {
      audio.sfx(act === put ? "mask" : "hush");
      this.moveSpeaker(act === put);
    }
  }

  /** The mask that spoke goes onto the pile, or leaves with the one it answered. */
  moveSpeaker(isPut) {
    const { scene } = this;
    const slot = isPut ? this.pileMasks.length : this.pileMasks.length - 1;
    const isHidden = this.state.isDark;
    const target = { x: PILE.x, y: PILE.y - (isHidden ? 0 : slot) * PILE.step, scale: PILE.scale };

    this.isMoving = true;
    scene.tweens.add({ targets: this.speaker, ...target, duration: MOVE_MS, ease: "Sine.easeIn" });
    if (!isPut) {
      scene.tweens.add({ targets: [this.speaker, this.pileMasks.at(-1)], alpha: 0, delay: MOVE_MS, duration: 160 });
    }
    scene.time.delayedCall(isPut ? MOVE_MS : MOVE_MS + 160, () => {
      this.isMoving = false;
      this.refresh();
      if (currentWord(this.state)) audio.sfx("whisper");
    });
  }

  loseArgument() {
    const { state } = this;
    this.refresh();
    const reason = explainMistake(state);
    this.handleLoss(reason, lines.lost(reason), () => this.startArgument(state.stage));
  }

  finishArgument() {
    const { scene } = this;
    const next = this.state.stage + 1;
    if (next < STAGE_COUNT) {
      this.startArgument(next);
      scene.triggerAutosave();
      scene.startDialogue(lines.NEXT_ARGUMENT[next]);
      return;
    }
    this.isSettled = true;
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.SETTLED);
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();
    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      audio.sfx("fanfare");
      scene.time.delayedCall(700, () => scene.startDialogue(lines.QUIET));
    });
  }

  isInside(feetX, feetY) {
    return feetX < REGION.right && feetY > REGION.top && feetY < REGION.bottom + 20;
  }

  musicAt(feetX, feetY) {
    return this.isInside(feetX, feetY) && !this.isSolved ? "arguing" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    if (this.isActive) {
      this.readPuzzleKeys();
      return true;
    }

    if (this.isInside(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE HALL OF LAST WORDS", "nobody has had theirs yet");
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isSettled) prompt = "[E] Listen to the argument";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  readPuzzleKeys() {
    if (this.isBusy()) return;
    const { enterKey, qKey } = this.scene;
    if (Phaser.Input.Keyboard.JustDown(qKey)) this.closePuzzle();
    else if (Phaser.Input.Keyboard.JustDown(enterKey)) this.play(agree);
  }

  getProgress() {
    return {
      quest8Discovered: this.isBriefed,
      quest8PhysicalSolved: this.isSettled,
      quest8Solved: this.isSolved,
      stackUnlocked: this.isSolved,
      quest8Data: { stage: this.state.stage },
    };
  }
}
