import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import { HALL_COUNT, createChain, follow, move, speak, explainMistake } from "../puzzles/whisperChain";
import { addProp } from "./props";
import { RegionQuest } from "./regionQuest";
import * as lines from "./whispersDialogue";

const REGION = { left: 160, right: 832, top: 704, bottom: 1088 };
const VIEW_WIDTH = 800; // world width that shows the whole hall
const HERO_SIDE = 42; // how far to the side of a statue the hero stands
const CHEST = 34; // how high up a statue its thread is tied
const WORD_MS = 520;

const OLD_THREAD = 0x7f8fa6;
const TURNED_THREAD = 0xffcf8a;
const KEYS = { l: "left", r: "right", s: "step", t: "turn" };

const Keys = Phaser.Input.Keyboard;

/**
 * Temple of Echoes, Quest 6: statues that whisper down a thread, strung
 * backwards. Rules live in puzzles/whisperChain.js; this draws them and reads
 * the keys.
 */
export class WhispersQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0x7ff4ff);
    this.rules = lines.RULES;
    this.challengeId = "linked-list";
    this.isBriefed = !!saved?.quest6Discovered;
    this.isSpoken = !!saved?.quest6PhysicalSolved;
    this.isSolved = !!saved?.quest6Solved;
    this.isSpeaking = false;
    this.state = createChain(saved?.quest6Data?.hall ?? 0);

    const { objects } = map.getObjectLayer("Hall of Whispers");
    const find = (name) => objects.find((o) => o.name === name);
    const count = objects.filter((o) => o.name.startsWith("whisper_statue_")).length;
    this.places = Array.from({ length: count }, (_, i) => find(`whisper_statue_${i + 1}`));
    this.grandmaster = find("whisper_grandmaster");
    this.end = find("whisper_end");

    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.grandmasterImage = this.addGrandmaster(this.grandmaster);

    this.threads = scene.add.graphics().setDepth(REGION.bottom + 200);
    this.shade = scene.add.rectangle(
      (REGION.left + REGION.right) / 2, (REGION.top + REGION.bottom) / 2,
      REGION.right - REGION.left, REGION.bottom - REGION.top, 0x05060c,
    ).setDepth(3).setAlpha(0);
    this.statues = this.places.map(({ x, y }) => addProp(scene, "statue", x, y));
    this.statues.forEach((_, i) => this.addBlock(this.places[i].x, this.places[i].y - 14, 30, 16));
    this.handLabels = this.places.map(({ x, y }) => this.addNumber(x, y - 92, "14px"));
    this.nameLabels = this.places.map(({ x, y }) => this.addNumber(x, y + 12, "16px"));
    this.createPanel();
    this.refresh();
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  placeOf(statue) {
    return this.places[this.state.spots[statue]];
  }

  isHeld(statue) {
    const { left, here, right } = this.state;
    return [left, here, right].includes(statue);
  }

  isLit(statue) {
    return !this.isActive || !this.state.isDark || this.isSpeaking || this.isHeld(statue);
  }

  describePanel() {
    const { hall, words, left, here, right, stepsLeft } = this.state;
    const title = `ROW ${hall + 1} OF ${HALL_COUNT}     ${words.length} STATUES${stepsLeft === null ? "" : `     STEPS LEFT ${stepsLeft}`}`;
    if (this.isSpeaking) return [title, "...", "Listen"];

    const name = (statue) => (statue === null ? "no one" : statue + 1);
    return [
      title,
      `Left: ${name(left)}    You: ${name(here)}    Right: ${name(right)}`,
      "[L] Left hand   [R] Right hand   [S] Step   [T] Turn   [ENTER] Speak   [Q] Leave",
    ];
  }

  refresh() {
    const { words, left, here, right } = this.state;
    const isTurning = this.isActive && !this.isSpeaking;

    this.places.forEach((_, place) => {
      const statue = this.state.spots.indexOf(place);
      const isInRow = statue !== -1;
      this.fade(this.statues[place], this.isActive && !isInRow ? 0.25 : this.isLit(statue) ? 1 : 0.12);

      const hands = [[left, "LEFT"], [here, "YOU"], [right, "RIGHT"]].filter(([held]) => isInRow && held === statue);
      this.handLabels[place].setVisible(isTurning && hands.length > 0)
        .setText(hands.map(([, hand]) => hand).join("\n")).setColor("#7ff4ff");
      this.nameLabels[place].setVisible(isTurning && isInRow && this.isLit(statue))
        .setText(isInRow ? `${statue + 1}${this.state.isDark ? "" : ` ${words[statue]}`}` : "").setColor("#ffffff");
    });
    this.fade(this.shade, this.isActive && this.state.isDark && !this.isSpeaking ? 0.72 : 0);
    this.drawThreads();
    this.updatePanel();
  }

  drawThreads() {
    this.threads.clear();
    // Once the hall is solved, the threads stay turned for anyone passing by
    const next = this.isSpoken && !this.isActive ? this.turnedThreads() : this.state.next;
    next.forEach((to, from) => {
      if (to === null || !this.isLit(from) || !this.isLit(to)) return;
      this.drawThread(this.placeOf(from), this.placeOf(to), to < from ? TURNED_THREAD : OLD_THREAD);
    });
  }

  turnedThreads() {
    return this.state.next.map((_, i) => (i === 0 ? null : i - 1));
  }

  drawThread(from, to, color) {
    const angle = Phaser.Math.Angle.Between(from.x, from.y, to.x, to.y);
    const x1 = from.x + Math.cos(angle) * 24;
    const y1 = from.y - CHEST + Math.sin(angle) * 24;
    const x2 = to.x - Math.cos(angle) * 30;
    const y2 = to.y - CHEST - Math.sin(angle) * 30;
    const wing = (turn) => [x2 - Math.cos(angle + turn) * 15, y2 - Math.sin(angle + turn) * 15];

    this.threads.lineStyle(7, 0x0a0c14, 0.8).lineBetween(x1, y1, x2, y2);
    this.threads.lineStyle(3, color, 1).lineBetween(x1, y1, x2, y2);
    this.threads.fillStyle(color, 1).fillTriangle(x2, y2, ...wing(0.5), ...wing(-0.5));
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle((REGION.left + REGION.right) / 2, (REGION.top + REGION.bottom) / 2 - 30, VIEW_WIDTH);
    audio.sfx("reveal");
    this.walkToStatue();
  }

  /** With no statue to stand at, the hero waits at the end of the hall. */
  walkToStatue() {
    const { here } = this.state;
    const { x, y } = here === null ? this.end : this.placeOf(here);
    this.walkHeroTo(here === null ? x : x + HERO_SIDE, y, "up");
  }

  startHall(hall) {
    this.state = createChain(hall);
    this.walkToStatue();
  }

  talkToGrandmaster() {
    const { scene } = this;
    if (this.isSolved) {
      scene.startDialogue(lines.AT_REST);
    } else if (this.isSpoken) {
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

  handleTyping({ key, repeat }) {
    if (!this.isActive || this.isWalking || this.isSpeaking || this.scene.isDialogueActive || repeat) return;
    const name = KEYS[key.toLowerCase()];
    if (name) this.makeMove(name);
  }

  makeMove(name) {
    const before = this.state;
    const next = move(before, name);
    if (next === before) return;
    this.state = next;
    if (next.phase === "lost") {
      this.loseHall();
      return;
    }
    audio.sfx({ turn: "grind", step: "step-stone" }[name] ?? "select");
    if (next.here !== before.here) this.walkToStatue();
    else this.refresh();
  }

  loseHall() {
    const { state } = this;
    this.refresh();
    const reason = explainMistake(state);
    this.handleLoss(reason, lines.lost(reason), () => this.startHall(state.hall));
  }

  beforeMistake() {
    return this.state.slip.kind === "dark" ? null : super.beforeMistake(); // a candle can't be unburnt
  }

  showAgain() {
    this.walkToStatue();
  }

  isBusy() {
    return super.isBusy() || this.isSpeaking;
  }

  letThemSpeak() {
    const next = speak(this.state);
    if (next === this.state) return;
    const { path } = follow(this.state.next, this.state.left);
    this.state = next;
    this.playWords(path, () => (next.phase === "spoken" ? this.finishHall() : this.loseHall()));
  }

  /** Each statue says its word in turn. */
  playWords(path, onDone) {
    const { scene } = this;
    this.isSpeaking = true;
    this.refresh();
    path.forEach((statue, i) => {
      scene.time.delayedCall(300 + i * WORD_MS, () => {
        const place = this.state.spots[statue];
        audio.sfx("whisper");
        this.nameLabels[place].setVisible(true).setText(this.state.words[statue]).setColor("#ffcf8a");
        scene.tweens.add({ targets: this.statues[place], y: "-=8", duration: 110, yoyo: true });
      });
    });
    scene.time.delayedCall(900 + path.length * WORD_MS, () => {
      this.isSpeaking = false;
      onDone();
    });
  }

  finishHall() {
    const { scene } = this;
    const { hall } = this.state;
    audio.sfx("success");
    if (hall < HALL_COUNT - 1) {
      this.startHall(hall + 1);
      scene.triggerAutosave();
      scene.startDialogue(lines.SECOND_HALL);
      return;
    }
    this.isSpoken = true;
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.SPOKEN);
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();
    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      audio.sfx("fanfare");
      scene.time.delayedCall(700, () => scene.startDialogue(lines.TURNED));
    });
  }

  musicAt(feetX, feetY) {
    const isHere = feetX < REGION.right && feetY > REGION.top && feetY < REGION.bottom + 20;
    return isHere && !this.isSolved ? "whispers" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    if (this.isActive) {
      this.readPuzzleKeys();
      return true;
    }

    if (this.musicAt(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE HALL OF WHISPERS", "please pass it on");
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isSpoken) prompt = "[E] Take hold of the threads";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  readPuzzleKeys() {
    if (this.isWalking || this.isSpeaking) return;
    const { enterKey, qKey } = this.scene;
    if (Keys.JustDown(qKey)) this.leave();
    else if (Keys.JustDown(enterKey)) this.letThemSpeak();
  }

  /** Letting go of everything means starting the row again. */
  leave() {
    this.state = createChain(this.state.hall);
    this.closePuzzle();
  }

  getProgress() {
    return {
      quest6Discovered: this.isBriefed,
      quest6PhysicalSolved: this.isSpoken,
      quest6Solved: this.isSolved,
      linkedListUnlocked: this.isSolved,
      quest6Data: { hall: this.state.hall },
    };
  }
}
