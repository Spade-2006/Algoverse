import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import {
  BOTH, BUCKET, LANTERN, NOBODY, STAGE_COUNT, answer, createPaths, explainMistake, point, walk, whoIsHere,
} from "../puzzles/twoPaths";
import { RegionQuest, drawBranch, ensureTexture } from "./regionQuest";
import * as lines from "./pathsDialogue";

const REGION = { left: 1024, right: 1856, top: 64, bottom: 512 };
const CENTER_X = (REGION.left + REGION.right) / 2;
const VIEW = { y: 292, width: 860 };
const TOP_Y = 172;
const PLACE = { stepX: 58, stepY: 66 };
const REVEAL_MS = 1500;
const TRAIL = { edge: 0x6b5a34, fill: 0xb59a62 };
const DARK_TRAIL = { edge: 0x3f3520, fill: 0x7d6a42 };

const ANSWER_KEYS = {
  a: BUCKET, arrowleft: BUCKET, d: LANTERN, arrowright: LANTERN, s: BOTH, arrowdown: BOTH, w: NOBODY, arrowup: NOBODY,
};
const WALK_KEYS = { a: "left", arrowleft: "left", d: "right", arrowright: "right", w: "up", arrowup: "up" };
const NAMES = { [NOBODY]: "nobody", [BUCKET]: "bucket", [LANTERN]: "lantern", [BOTH]: "both" };

const painter = (rows) => (context) => {
  for (const [color, x, y, width, height] of rows) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }
};

const paintBucketSign = painter([
  ["#dfe5f2", 5, 0, 8, 2], ["#dfe5f2", 3, 2, 2, 4], ["#dfe5f2", 13, 2, 2, 4],
  ["#3a2413", 1, 6, 16, 12], ["#b87a40", 3, 7, 12, 10], ["#dfe5f2", 1, 9, 16, 2], ["#dfe5f2", 1, 14, 16, 2],
]);
const paintLanternSign = painter([
  ["#5a2f16", 6, 0, 6, 3], ["#5a2f16", 2, 3, 14, 2], ["#e8953a", 1, 5, 16, 11],
  ["#ffe27a", 3, 6, 12, 9], ["#fffbe0", 7, 8, 4, 5], ["#5a2f16", 2, 16, 14, 2],
]);
const paintNobodySign = painter([["#aab0bd", 4, 8, 10, 3]]);

/** A post with an empty board, for the answer. */
const paintSignpost = painter([
  ["#3a2413", 21, 18, 6, 16], ["#6b4526", 22, 18, 3, 15],
  ["#3a2413", 0, 0, 48, 22], ["#6b4526", 2, 2, 44, 18], ["#7d5430", 2, 2, 44, 3],
]);

/** The flat stone where both sat, with a cup from each. */
const paintStone = painter([
  ["#3d4048", 2, 10, 60, 16], ["#8d929e", 4, 9, 56, 12], ["#b4b9c4", 6, 9, 50, 3],
  ["#dfe5f2", 16, 0, 9, 10], ["#aab0bd", 16, 8, 9, 2], ["#dfe5f2", 25, 2, 3, 5],
  ["#c98a4a", 38, 0, 9, 10], ["#ffe27a", 38, 0, 3, 5], ["#8a5a30", 38, 8, 9, 2], ["#c98a4a", 35, 2, 3, 5],
]);

/** Two worn footprints on the trail. */
const paintPrints = painter([
  ["#3f3520", 0, 4, 5, 8], ["#3f3520", 1, 13, 4, 3], ["#3f3520", 9, 0, 5, 8], ["#3f3520", 9, 9, 4, 3],
]);

/**
 * Verdant Arbor, Quest 14: write what every signpost says to the fork above it, and
 * then find where the two travellers' ways part. Rules live in puzzles/twoPaths.js;
 * this draws them and reads the keys.
 */
export class PathsQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0xe0c080);
    this.rules = lines.RULES;
    this.challengeId = "common-ancestor";
    this.isBriefed = !!saved?.quest14Discovered;
    this.isFound = !!saved?.quest14PhysicalSolved;
    this.isSolved = !!saved?.quest14Solved;
    this.state = createPaths(saved?.quest14Data?.stage ?? 0);

    const { objects } = map.getObjectLayer("Two Paths");
    this.grandmaster = objects.find((o) => o.name === "paths_grandmaster");
    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addGrandmaster(this.grandmaster);

    ensureTexture(scene, "sign-bucket", 18, 18, paintBucketSign);
    ensureTexture(scene, "sign-lantern", 18, 18, paintLanternSign);
    ensureTexture(scene, "sign-nobody", 18, 18, paintNobodySign);
    ensureTexture(scene, "trail-post", 48, 34, paintSignpost);
    ensureTexture(scene, "two-cups", 64, 27, paintStone);
    ensureTexture(scene, "footprints", 14, 16, paintPrints);

    this.shade = scene.add.rectangle(CENTER_X, (REGION.top + REGION.bottom) / 2, REGION.right - REGION.left, REGION.bottom - REGION.top, 0x0a0805)
      .setDepth(1).setAlpha(0);
    this.trails = scene.add.graphics().setDepth(2);
    this.drawn = [];
    this.createPanel();
    this.refresh();
  }

  /** The brambles pull back when the quest before this one is solved. */
  open(isAlreadyOpen = false) {
    super.open();
    this.scene.clearBrambles("paths", isAlreadyOpen);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  isPlaying() {
    return this.state.phase === "asking" || this.state.phase === "pointing";
  }

  isDark() {
    return this.isActive && this.state.isDark && this.isPlaying();
  }

  /** Places are numbered from left to right, so the number gives the column. */
  placeOf(i) {
    const { places } = this.state;
    return { x: CENTER_X + (i - (places.length - 1) / 2) * PLACE.stepX, y: TOP_Y + places[i].depth * PLACE.stepY };
  }

  describePanel() {
    const { stage, phase, places, answers, at } = this.state;
    const given = answers.filter((found) => found !== null).length;
    const title = `TRAIL ${stage + 1} OF ${STAGE_COUNT}     POSTS WRITTEN ${given} OF ${places.length}`;
    if (phase === "done") return [title, "Their ways part here", ""];
    if (phase === "lost") return [title, "...", ""];
    if (phase === "pointing") {
      return [title, "Where do their ways part?", "[A] Left   [D] Right   [W] Back up   [F] It is here   [Q] Leave"];
    }
    const { left, right } = places[at];
    const heard = [["Left", left], ["Right", right]].filter(([, side]) => side !== null).map(([name, side]) => `${name}: ${NAMES[answers[side]]}`);
    const here = whoIsHere(this.state, at);
    if (here !== NOBODY) heard.push(`Here: ${NAMES[here]}`);
    return [title, heard.join("    ") || "Nothing further down", "[A] Bucket   [D] Lantern   [S] Both   [W] Nobody   [Q] Leave"];
  }

  add(x, y, texture, depth) {
    const image = this.scene.add.image(x, y, texture).setDepth(depth);
    this.drawn.push(image);
    return image;
  }

  drawFound(x, y, found, depth) {
    if (found === NOBODY) this.add(x, y, "sign-nobody", depth);
    if (found & BUCKET) this.add(found === BOTH ? x - 11 : x, y, "sign-bucket", depth);
    if (found & LANTERN) this.add(found === BOTH ? x + 11 : x, y, "sign-lantern", depth);
  }

  /** A signpost just below its place, so that the hero does not hide it. */
  drawPost(x, y, found) {
    this.add(x, y + 28, "trail-post", 4);
    if (found !== null) this.drawFound(x, y + 22, found, 5);
  }

  refresh() {
    const { places, at, answers, phase, meet } = this.state;
    const isDark = this.isDark();
    this.fade(this.shade, isDark ? 0.75 : 0);
    this.trails.clear();
    this.drawn.forEach((part) => part.destroy());
    this.drawn = [];

    const top = this.placeOf(places.findIndex(({ parent }) => parent === null));
    if (!isDark) drawBranch(this.trails, { x: top.x - 14, y: TOP_Y - 90 }, top, 1, TRAIL);
    places.forEach(({ left, right }, i) => {
      if (isDark && i !== at) return;
      const from = this.placeOf(i);
      for (const side of [left, right]) {
        if (side === null) continue;
        const to = this.placeOf(side);
        drawBranch(this.trails, from, to, isDark ? 0.7 : 1, isDark ? DARK_TRAIL : TRAIL);
        // In the dark only what the side said can be seen, not the place itself
        if (isDark) this.drawPost(to.x, to.y, answers[side]);
      }
    });

    const isShown = this.isFound || phase === "done";
    places.forEach((_, i) => {
      if (isDark && i !== at) return;
      const { x, y } = this.placeOf(i);
      this.trails.fillStyle(TRAIL.edge).fillEllipse(x, y, 34, 18);
      this.trails.fillStyle(TRAIL.fill).fillEllipse(x, y, 28, 13);
      this.drawPost(x, y, answers[i]);
      const here = whoIsHere(this.state, i);
      if (here !== NOBODY) {
        this.add(x - 9, y - 14, "footprints", 3);
        this.drawFound(x + 25, y - 6, here, y + 200);
      }
      if (isShown && i === meet) this.add(x, y - 16, "two-cups", 3.5);
    });
    this.updatePanel();
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle(CENTER_X, VIEW.y, VIEW.width);
    audio.sfx("reveal");
    this.startTrail(this.state.stage);
  }

  startTrail(stage) {
    this.state = createPaths(stage);
    this.walkToPlace();
  }

  walkToPlace() {
    const { x, y } = this.placeOf(this.state.at);
    this.walkHeroTo(x, y + 4, "down");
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
      scene.startDialogue(lines.BRIEFING, () => {
        this.isBriefed = true;
        scene.triggerAutosave();
        this.begin();
        scene.startDialogue(lines.RULES);
      });
    }
  }

  isBusy() {
    return this.isWalking || !this.isPlaying() || this.scene.isDialogueActive;
  }

  handleTyping({ key, repeat }) {
    if (!this.isActive || this.isBusy() || repeat) return;
    const before = this.state;
    const name = key.toLowerCase();

    if (before.phase === "asking") {
      if (ANSWER_KEYS[name] === undefined) return;
      this.state = answer(before, ANSWER_KEYS[name]);
    } else if (name === "f") {
      this.state = point(before);
    } else if (WALK_KEYS[name]) {
      this.state = walk(before, WALK_KEYS[name]);
    } else {
      return;
    }

    const { phase } = this.state;
    if (this.state === before) {
      audio.sfx("wrong"); // no trail that way
    } else if (phase === "lost") {
      this.loseTrail();
    } else if (phase === "done") {
      this.showDone();
    } else {
      audio.sfx(before.phase !== phase ? "reveal" : "step-wood");
      this.walkToPlace();
    }
  }

  showDone() {
    audio.sfx("success");
    this.refresh();
    this.scene.time.delayedCall(REVEAL_MS, () => this.finishTrail());
  }

  loseTrail() {
    const { state } = this;
    this.walkToPlace(); // to the place where it went wrong
    const reason = explainMistake(state);
    this.handleLoss(reason, lines.lost(reason, state.slip.reason === "misheard"), () => this.startTrail(state.stage));
  }

  /** What was misheard only shows at the end, so everything from there on is asked again. */
  beforeMistake() {
    const { slip, at, order, answers } = this.state;
    if (slip.reason !== "misheard") return super.beforeMistake();
    const isBefore = (i) => order.includes(i) && order.indexOf(i) < order.indexOf(at);
    return { ...this.state, phase: "asking", slip: null, answers: answers.map((said, i) => (isBefore(i) ? said : null)) };
  }

  showAgain() {
    this.walkToPlace();
  }

  finishTrail() {
    const { scene } = this;
    const next = this.state.stage + 1;
    if (next < STAGE_COUNT) {
      this.startTrail(next);
      scene.triggerAutosave();
      scene.startDialogue(lines.NEXT_TRAIL[next]);
      return;
    }
    this.isFound = true;
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.FOUND);
  }

  handleCodePassed() {
    if (this.isSolved) return;
    const { scene } = this;
    this.isSolved = true;
    scene.triggerAutosave();
    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      audio.sfx("fanfare");
      scene.time.delayedCall(700, () => scene.startDialogue(lines.AWAKE));
    });
  }

  isInside(feetX, feetY) {
    return feetX > REGION.left && feetX < REGION.right && feetY > REGION.top && feetY < REGION.bottom + 20;
  }

  musicAt(feetX, feetY) {
    return this.isInside(feetX, feetY) && !this.isSolved ? "paths" : null;
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    if (this.isActive) {
      if (!this.isBusy() && Phaser.Input.Keyboard.JustDown(this.scene.qKey)) this.closePuzzle();
      return true;
    }

    if (this.isInside(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE TWO PATHS", "and a horse");
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isFound) prompt = "[E] Follow the trail";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  getProgress() {
    return {
      quest14Discovered: this.isBriefed,
      quest14PhysicalSolved: this.isFound,
      quest14Solved: this.isSolved,
      commonAncestorUnlocked: this.isSolved,
      quest14Data: { stage: this.state.stage },
    };
  }
}
