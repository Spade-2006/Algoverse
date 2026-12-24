import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import { BIRD_COUNT, STAGE_COUNT, accuse, createNests, explainMistake, goDown, goUp, limitsAt } from "../puzzles/nestingTree";
import { RegionQuest, drawBranch, ensureTexture } from "./regionQuest";
import * as lines from "./nestingDialogue";

const REGION = { left: 128, right: 896, top: 640, bottom: 1152 };
const CENTER = { x: 494, viewX: 512, y: 906 };
const VIEW_WIDTH = 860;
const TOP_Y = 784;
const NEST = { stepX: 56, stepY: 72 };
const BIRD_OFFSET = { x: 20, y: -34 };
const REVEAL_MS = 1500;

const KEYS = { a: "left", arrowleft: "left", d: "right", arrowright: "right", w: "up", arrowup: "up", f: "accuse" };

const painter = (rows) => (context) => {
  for (const [color, x, y, width, height] of rows) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }
};

/** A round bowl of twigs. */
function paintNest(context) {
  const bowl = (color, y, rx, ry, from = 0, to = Math.PI) => {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(22, y, rx, ry, 0, from, to);
    context.fill();
  };
  bowl("#3a2413", 9, 22, 19);
  bowl("#8a5a30", 9, 19, 16);
  bowl("#3a2413", 9, 22, 8, 0, Math.PI * 2);
  bowl("#a87440", 9, 20, 6, 0, Math.PI * 2);
  bowl("#2b1a0d", 9, 15, 4, 0, Math.PI * 2);
  context.lineWidth = 2;
  [["#c9a15a", 5, 17, 18, 22], ["#5b3a1c", 14, 17, 30, 20], ["#c9a15a", 26, 23, 38, 16], ["#5b3a1c", 12, 23, 26, 25],
    ["#c9a15a", -1, 6, 8, 11], ["#c9a15a", 36, 11, 45, 5]].forEach(([color, x1, y1, x2, y2]) => {
    context.strokeStyle = color;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
  });
}

const paintBird = painter([
  ["#1d3a5c", 4, 6, 14, 12], ["#1d3a5c", 12, 1, 10, 10], ["#1d3a5c", 0, 8, 6, 5],
  ["#5aa9e6", 5, 7, 12, 9], ["#5aa9e6", 13, 2, 8, 8], ["#5aa9e6", 1, 9, 5, 3],
  ["#dff1ff", 9, 12, 8, 4], ["#0d1420", 17, 4, 2, 2], ["#f2a33a", 22, 5, 4, 3], ["#2f74ad", 5, 8, 7, 4],
  ["#f2a33a", 9, 18, 2, 3], ["#f2a33a", 13, 18, 2, 3],
]);

const paintDuck = painter([
  ["#33363f", 2, 18, 40, 16], ["#33363f", 6, 14, 14, 6], ["#33363f", 26, 2, 16, 20], ["#33363f", 40, 9, 9, 6], ["#33363f", 8, 32, 30, 5],
  ["#8d929e", 4, 20, 36, 12], ["#8d929e", 28, 4, 12, 18], ["#8d929e", 40, 10, 7, 3], ["#8d929e", 8, 16, 10, 5],
  ["#b4b9c4", 28, 4, 12, 3], ["#b4b9c4", 8, 20, 20, 3], ["#6b707c", 10, 25, 18, 4], ["#6b707c", 4, 30, 36, 2],
  ["#1b1d23", 35, 8, 3, 3], ["#6f8f4a", 6, 18, 8, 2], ["#6f8f4a", 28, 14, 4, 5],
]);

/** A ring of stones around cold ash. */
const paintCampfire = painter([
  ["#2a2622", 10, 8, 36, 16], ["#4a4540", 16, 12, 20, 6], ["#6d665e", 22, 13, 8, 3],
  ...[[2, 10], [8, 2], [20, 0], [34, 2], [44, 9], [38, 20], [24, 24], [10, 20]].flatMap(([x, y]) => [
    ["#3d4048", x, y, 11, 8], ["#8d929e", x + 1, y + 1, 9, 5],
  ]),
]);

/**
 * Verdant Arbor, Quest 13: lead birds to their nests, and then find the nest that is
 * not a bird's. Rules live in puzzles/nestingTree.js; this draws them and reads the keys.
 */
export class NestingQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0x8fd0ff);
    this.rules = lines.RULES;
    this.challengeId = "search-tree";
    this.isBriefed = !!saved?.quest13Discovered;
    this.isFound = !!saved?.quest13PhysicalSolved;
    this.isSolved = !!saved?.quest13Solved;
    this.state = createNests(saved?.quest13Data?.stage ?? 0);

    const { objects } = map.getObjectLayer("Nesting Tree");
    const find = (name) => objects.find((o) => o.name === name);
    this.grandmaster = find("nests_grandmaster");
    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.addGrandmaster(this.grandmaster);

    ensureTexture(scene, "bird-nest", 44, 30, paintNest);
    ensureTexture(scene, "lost-bird", 26, 21, paintBird);
    ensureTexture(scene, "stone-duck", 50, 38, paintDuck);
    ensureTexture(scene, "old-campfire", 56, 34, paintCampfire);
    const campfire = find("campfire");
    scene.add.image(campfire.x, campfire.y, "old-campfire").setDepth(1);

    this.shade = scene.add.rectangle(CENTER.viewX, (REGION.top + REGION.bottom) / 2, REGION.right - REGION.left, REGION.bottom - REGION.top, 0x050a0f)
      .setDepth(1).setAlpha(0);
    this.branches = scene.add.graphics().setDepth(2);
    this.drawn = [];
    this.follower = scene.add.image(0, 0, "lost-bird").setVisible(false);
    this.createPanel();
    this.refresh();
  }

  /** The brambles pull back when the quest before this one is solved. */
  open(isAlreadyOpen = false) {
    super.open();
    this.scene.clearBrambles("nest", isAlreadyOpen);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  isDark() {
    return this.isActive && this.state.isDark && this.state.phase === "walking";
  }

  /** Nests are numbered from left to right, so the number gives the column. */
  placeOf(i) {
    const { nests } = this.state;
    return { x: CENTER.x + (i - (nests.length - 1) / 2) * NEST.stepX, y: TOP_Y + nests[i].depth * NEST.stepY };
  }

  describePanel() {
    const { stage, kind, phase, nests, at, birds, homeCount } = this.state;
    const { number } = nests[at];
    if (kind === "lead") {
      const title = `TREE ${stage + 1} OF ${STAGE_COUNT}     BIRDS HOME ${homeCount} OF ${BIRD_COUNT}`;
      if (phase === "done") return [title, "Everyone is home", ""];
      if (phase === "lost") return [title, "...", ""];
      return [title, `Bird ${nests[birds[homeCount]].number} is at nest ${number}`, "[A] Go left   [D] Go right   [Q] Leave"];
    }
    const title = `TREE ${stage + 1} OF ${STAGE_COUNT}     ONE OF THEM IS NOT A BIRD`;
    if (phase === "done") return [title, "That is not a bird", ""];
    if (phase === "lost") return [title, "...", ""];
    return [title, `Nest ${number}${this.describeLimits()}`, "[A] Left   [D] Right   [W] Back up   [F] This is not a bird   [Q] Leave"];
  }

  /** The first of the two trees does the remembering. The dark one does not. */
  describeLimits() {
    const { nests, at, isDark } = this.state;
    if (isDark) return "";
    const { above, below } = limitsAt(nests, at);
    if (above === null && below === null) return ".  Anyone may live here";
    if (above === null) return `.  Must be below ${below}`;
    if (below === null) return `.  Must be above ${above}`;
    return `.  Must be between ${above} and ${below}`;
  }

  refresh() {
    const { nests, at, seen, kind, phase, stranger, birds, homeCount } = this.state;
    const isDark = this.isDark();
    this.fade(this.shade, isDark ? 0.75 : 0);
    this.branches.clear();
    this.drawn.forEach((part) => part.destroy());
    this.drawn = [];

    const top = this.placeOf(nests.findIndex(({ parent }) => parent === null));
    if (!isDark) drawBranch(this.branches, { x: top.x + 12, y: TOP_Y - 84 }, top);
    nests.forEach(({ left, right }, i) => {
      if (isDark && i !== at) return;
      for (const side of [left, right]) if (side !== null) drawBranch(this.branches, this.placeOf(i), this.placeOf(side), isDark ? 0.45 : 1);
    });

    const isDuckFound = this.isFound || (kind === "accuse" && phase === "done");
    nests.forEach(({ number }, i) => {
      if (isDark && i !== at) return;
      const { x, y } = this.placeOf(i);
      this.drawn.push(this.scene.add.image(x, y, "bird-nest").setDepth(3));
      if (isDuckFound && i === stranger) this.drawn.push(this.scene.add.image(x, y - 16, "stone-duck").setDepth(y + 30));
      if (kind === "lead" && birds.indexOf(i) >= 0 && birds.indexOf(i) < homeCount) {
        this.drawn.push(this.scene.add.image(x, y - 9, "lost-bird").setDepth(3.5));
      }
      // Below the nest, where the hero does not stand in front of it
      this.drawn.push(this.addNumber(x, y + 23, "16px").setText(seen[i] ? number : "?").setDepth(4).setStroke("#1a0508", 5));
    });
    this.updatePanel();
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle(CENTER.viewX, CENTER.y, VIEW_WIDTH);
    audio.sfx("reveal");
    this.startTree(this.state.stage);
  }

  startTree(stage) {
    this.state = createNests(stage);
    this.walkToNest();
  }

  walkToNest() {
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
    return this.isWalking || this.state.phase !== "walking" || this.scene.isDialogueActive;
  }

  handleTyping({ key, repeat }) {
    const move = KEYS[key.toLowerCase()];
    if (!this.isActive || this.isBusy() || repeat || !move) return;

    const before = this.state;
    if (move === "accuse") this.state = accuse(before);
    else if (move === "up") this.state = goUp(before);
    else this.state = goDown(before, move);

    const { phase, homeCount } = this.state;
    if (this.state === before) {
      audio.sfx("wrong"); // no way there
    } else if (phase === "lost") {
      this.loseTree();
    } else if (phase === "done") {
      this.showDone();
    } else {
      audio.sfx(homeCount > before.homeCount ? "chirp" : "flutter");
      this.walkToNest(); // back at the top, with the next bird, once one is home
    }
  }

  showDone() {
    audio.sfx("success");
    if (this.state.kind === "accuse") { // four tons
      audio.sfx("thud");
      this.scene.cameras.main.shake(400, 0.006);
    }
    this.walkToNest();
    this.scene.time.delayedCall(REVEAL_MS, () => this.finishTree());
  }

  loseTree() {
    const { state } = this;
    this.walkToNest();
    const reason = explainMistake(state);
    this.handleLoss(reason, lines.lost(reason, state.kind === "accuse"), () => this.startTree(state.stage));
  }

  /** A bird can't be led back up, so it is met at the top again. */
  beforeMistake() {
    const before = super.beforeMistake();
    return before.kind === "accuse" ? before : { ...before, at: before.nests.findIndex(({ parent }) => parent === null) };
  }

  showAgain() {
    this.walkToNest();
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
    return this.isInside(feetX, feetY) && !this.isSolved ? "nests" : null;
  }

  /** The lost bird flutters beside the hero. */
  updateFollower() {
    const { kind, phase } = this.state;
    const isFollowing = this.isActive && kind === "lead" && phase === "walking";
    this.follower.setVisible(isFollowing);
    if (!isFollowing) return;
    const { player, time } = this.scene;
    this.follower.setPosition(player.x + BIRD_OFFSET.x, player.y + BIRD_OFFSET.y + Math.sin(time.now / 160) * 4).setDepth(player.depth + 1);
  }

  /** Runs every frame. Returns true while the puzzle holds the hero still. */
  update(feetX, feetY) {
    this.updateFollower();
    if (this.isActive) {
      if (!this.isBusy() && Phaser.Input.Keyboard.JustDown(this.scene.qKey)) {
        this.closePuzzle();
        this.updateFollower();
      }
      return true;
    }

    if (this.isInside(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE NESTING TREE", "one of them is not a bird");
    }

    if (this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isFound) prompt = "[E] Help the birds";
      else if (this.hasHeardLesson && !this.isSolved) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  getProgress() {
    return {
      quest13Discovered: this.isBriefed,
      quest13PhysicalSolved: this.isFound,
      quest13Solved: this.isSolved,
      searchTreeUnlocked: this.isSolved,
      quest13Data: { stage: this.state.stage },
    };
  }
}
