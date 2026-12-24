import Phaser from "phaser";
import { audio } from "../audio/audioManager";
import { RANK_COUNT, createRank, chooseLine, marchOn, explainMistake } from "../puzzles/fallenArmy";
import { addProp } from "./props";
import { RegionQuest, ensurePuff, ensureTexture } from "./regionQuest";
import * as lines from "./armyDialogue";

const REGION = { left: 736, right: 1856, bottom: 896 };
const CROSSING = { x: 1888, y: 480, columns: [58, 59], rows: [14, 15] };
const ROAD_X = 1296;
const ROAD_END_Y = 46; // north of here, the hero is on the way to the Temple
const TEMPLE_DOOR = { x: 1088, y: 1290 };
const VIEW_WIDTH = 940; // world width that shows a whole rank
const HERO_FEET = 52; // how far in front of a soldier the hero stands
const MIST_BANKS = [330, 230, 120]; // the nearest one lifts with each rank
const TOUR = [[2432, 640], [1960, 1640], [688, 1440], [420, 420]];
const TOUR_STOP_MS = 2100;

// One letter is one pixel: see SOLDIER_COLORS
const SOLDIER = [
  "......rr......",
  ".....rrr......",
  "....hHHh....t.",
  "...hHHHHh...t.",
  "...hHHHHh..ttt",
  "...hddddh...w.",
  "...hdedeh...w.",
  "...hddddh...w.",
  "....hhhh....w.",
  "..aAAAAAAa..w.",
  ".aaAAAAAAaa.w.",
  "bbbbbAAAAaaaw.",
  "bBBBbAAAAa.gg.",
  "bBYBbAAAA...w.",
  "bYYYbggggg..w.",
  "bBYBbcccc...w.",
  "bBBBbcccc...w.",
  ".bbb.cccc...w.",
  "..b.aa.aa...w.",
  "....aa.aa...w.",
  "...kkk.kkk..w.",
];
const SOLDIER_COLORS = {
  r: "#a8394a", h: "#4a5568", H: "#8a97ad", d: "#141a26", e: "#7ff4ff", t: "#dfe7f2", w: "#7a5230",
  a: "#4a5568", A: "#75829a", b: "#1d2f5c", B: "#33539c", Y: "#e0b84c", g: "#5b3f26", c: "#3a4560", k: "#2a2118",
};
const PIXEL = 3;

const Keys = Phaser.Input.Keyboard;

/**
 * Plains of Origins, Quest 5: an army that was never told to stop, and the end
 * of the region. Rules live in puzzles/fallenArmy.js; this draws them and reads
 * the keys.
 */
export class ArmyQuest extends RegionQuest {
  constructor(scene, map, saved) {
    super(scene, 0xd2b978);
    this.rules = lines.RULES;
    this.challengeId = "kadane";
    this.isBriefed = !!saved?.quest5Discovered;
    this.isHeld = !!saved?.quest5PhysicalSolved;
    this.isSolved = !!saved?.quest5Solved;
    this.hasSeenEnding = !!saved?.quest5Data?.hasSeenEnding;
    this.isTouring = false;
    this.state = createRank(saved?.quest5Data?.rank ?? 0);

    const objects = map.getObjectLayer("Fallen Army").objects;
    const find = (name) => objects.find((o) => o.name === name);
    const count = objects.filter((o) => o.name.startsWith("army_soldier_")).length;
    this.places = Array.from({ length: count }, (_, i) => find(`army_soldier_${i + 1}`));
    this.grandmaster = find("army_grandmaster");
    this.roadGrandmaster = find("army_road_grandmaster");

    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.grandmasterImage = this.addGrandmaster(this.grandmaster);
    this.roadImage = this.addGrandmaster(this.roadGrandmaster).setVisible(false);

    this.createCrossing();
    this.createSoldiers();
    this.createMist();
    this.createPanel();
    this.refresh();
  }

  // ─── World ───────────────────────────────────────────────────────────────
  createCrossing() {
    CROSSING.rows.forEach((row) => CROSSING.columns.forEach((column) => {
      this.scene.waterLayer.getTileAt(column, row).setCollision(false, false, false, false);
    }));
    addProp(this.scene, "slab", CROSSING.x, CROSSING.y + 47).setDepth(1);
  }

  createSoldiers() {
    const { scene } = this;
    ensureTexture(scene, "fallen-soldier", SOLDIER[0].length * PIXEL, SOLDIER.length * PIXEL, (context) => {
      SOLDIER.forEach((row, y) => [...row].forEach((letter, x) => {
        if (letter === ".") return;
        context.fillStyle = SOLDIER_COLORS[letter];
        context.fillRect(x * PIXEL, y * PIXEL, PIXEL, PIXEL);
      }));
    });
    this.lineMarks = scene.add.graphics().setDepth(2);
    this.soldiers = this.places.map(({ x, y }) => scene.add.image(x, y, "fallen-soldier").setOrigin(0.5, 1).setDepth(y));
    this.labels = this.places.map(({ x, y }) => this.addNumber(x, y - 82, "26px"));
    this.flowers = this.places.map(({ x, y }) => addProp(scene, "flowers", x, y).setAlpha(0));
    this.banner = addProp(scene, "blue-banner", 0, 0).setVisible(false);
    // The rank and the mist behind it. Both are gone once the quest is solved.
    this.rankBlock = this.addBlock((REGION.left + REGION.right) / 2, this.places[0].y - 20, REGION.right - REGION.left, 36);
  }

  createMist() {
    const { scene } = this;
    ensurePuff(scene, "army-mist", "rgba(150, 24, 48, 0.75)", "rgba(110, 10, 34, 0)");
    this.mistBanks = MIST_BANKS.map((y) => Array.from({ length: 16 }, (_, i) => {
      const x = REGION.left + 40 + i * 70;
      const puff = scene.add.image(x, y + (i % 3) * 18 - 18, "army-mist").setScale(2.6, 2).setDepth(y + 40);
      scene.tweens.add({
        targets: puff, x: x + 26, scaleY: 2.3,
        duration: 2600 + (i % 5) * 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut",
      });
      return puff;
    }));
    this.mistBanks.forEach((bank, i) => bank.forEach((puff) => puff.setAlpha(this.isMistAt(i) ? 1 : 0)));
  }

  isMistAt(bank) {
    return !this.isSolved && bank >= this.state.rank;
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  /** Where a soldier of this rank stands: short ranks stand in the middle. */
  placeOf(soldier) {
    return this.places[soldier + Math.floor((this.places.length - this.state.strengths.length) / 2)];
  }

  describePanel() {
    const { rank, strengths, isHidden, index, line, banner, phase } = this.state;
    if (this.isTouring) return ["", "", ""];

    const show = (strength) => (isHidden ? "?" : strength);
    const title = `RANK ${rank + 1} OF ${RANK_COUNT}     SOLDIER ${index + 1} OF ${strengths.length}     `
      + `LINE ${show(line)}     BANNER ${banner ? show(banner.strength) : "NONE"}`;
    if (phase === "choose") {
      return [title, `This soldier: ${strengths[index]}`, "[K] Keep the line     [N] New line     [Q] Leave"];
    }
    const isLast = index === strengths.length - 1;
    return [
      title,
      isHidden ? `This soldier: ${strengths[index]}` : `Your line: ${line}`,
      `[B] Plant the banner here     [ENTER] ${isLast ? "Give the order" : "March on"}     [Q] Leave`,
    ];
  }

  refresh() {
    const { strengths, index, isHidden } = this.state;
    const isPlaying = this.isActive && !this.isTouring;
    const first = this.places.indexOf(this.placeOf(0));

    this.places.forEach((_, i) => {
      const soldier = i - first;
      const isInRank = soldier >= 0 && soldier < strengths.length;
      const isSeen = !isHidden || soldier === index;
      this.fade(this.soldiers[i], this.isSolved || (this.isActive && !isInRank) ? 0 : isPlaying && !isSeen ? 0.45 : 1);
      this.labels[i].setVisible(isPlaying && isInRank && isSeen);
      if (isInRank) this.labels[i].setText(`${strengths[soldier]}`).setColor(strengths[soldier] < 0 ? "#ff9aa6" : "#9dffa0");
      this.fade(this.flowers[i], this.isSolved ? 1 : 0);
    });
    this.drawLines(isPlaying);

    this.mistBanks?.forEach((bank, i) => {
      bank.forEach((puff) => this.scene.tweens.add({ targets: puff, alpha: this.isMistAt(i) ? 1 : 0, duration: 1400 }));
    });
    this.rankBlock.body.enable = !this.isSolved;
    this.updatePanel();
  }

  /** Gold is the player's line. Blue is the line that holds the banner. */
  drawLines(isPlaying) {
    const { lineStart, index, phase, banner } = this.state;
    const mark = (start, end, color, offset) => {
      const left = this.placeOf(start).x - 34;
      this.lineMarks.fillStyle(0x14060a, 0.8).fillRect(left - 2, this.places[0].y + offset - 2, this.placeOf(end).x + 34 - left + 4, 11);
      this.lineMarks.fillStyle(color, 1).fillRect(left, this.places[0].y + offset, this.placeOf(end).x + 34 - left, 7);
    };

    this.lineMarks.clear();
    this.banner.setVisible(isPlaying && !!banner);
    if (!isPlaying) return;
    // While choosing, the line has not reached this soldier yet
    mark(lineStart, phase === "choose" ? index - 1 : index, 0xe0b84c, 6);
    if (!banner) return;
    mark(banner.start, banner.end, 0x4f7fe0, 18);
    const { x, y } = this.placeOf(banner.end);
    this.banner.setPosition(x - 34, y + 4).setDepth(y + 1);
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  begin() {
    this.openPuzzle(ROAD_X, this.places[0].y, VIEW_WIDTH);
    audio.sfx("reveal");
    this.walkToSoldier();
  }

  walkToSoldier() {
    const { x, y } = this.placeOf(this.state.index);
    this.walkHeroTo(x, y + HERO_FEET, "up");
  }

  talkToGrandmaster() {
    const { scene } = this;
    if (this.isHeld) {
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
    if (!this.isActive || this.isWalking || this.isTouring || this.scene.isDialogueActive || repeat) return;
    const letter = key.toLowerCase();
    if (letter === "k") this.choose(true);
    else if (letter === "n") this.choose(false);
    else if (letter === "b") this.march(true);
  }

  choose(isKept) {
    const next = chooseLine(this.state, isKept);
    if (next === this.state) return;
    this.state = next;
    audio.sfx(isKept ? "march" : "flag");
    this.refresh();
  }

  march(isPlanting) {
    const next = marchOn(this.state, isPlanting);
    if (next === this.state) return;
    this.state = next;
    audio.sfx(isPlanting ? "plant" : "march");
    if (next.phase === "held") {
      this.finishRank();
    } else if (next.phase === "lost") {
      this.refresh();
      const reason = explainMistake(next);
      this.handleLoss(reason, lines.lost(reason), () => this.startRank(next.rank));
    } else {
      this.walkToSoldier();
    }
  }

  /** The rank is only judged at the end, so this goes back to the soldier where it went wrong. */
  beforeMistake() {
    const { slip } = this.state;
    if (!slip) return null;
    const phase = ["dragged", "dropped"].includes(slip.kind) ? "choose" : "banner";
    return this.past.findLast((state) => state.index === slip.index && state.phase === phase);
  }

  showAgain() {
    this.walkToSoldier();
  }

  startRank(rank) {
    this.state = createRank(rank);
    this.walkToSoldier();
  }

  finishRank() {
    const { scene } = this;
    const { rank } = this.state;
    audio.sfx("success");
    if (rank < RANK_COUNT - 1) {
      this.startRank(rank + 1);
      scene.triggerAutosave();
      scene.startDialogue(rank === 0 ? lines.SECOND_RANK : lines.LAST_RANK);
      return;
    }
    this.isHeld = true;
    this.closePuzzle();
    scene.triggerAutosave();
    scene.startDialogue(lines.HELD);
  }

  handleCodePassed() {
    if (this.isSolved || this.isRelieving) return;
    const { scene } = this;
    this.isRelieving = true;
    scene.time.delayedCall(800, () => {
      scene.closeCodeTerminal();
      scene.startDialogue(lines.RELIEVED, () => {
        this.isSolved = true;
        audio.sfx("fanfare");
        this.refresh();
        scene.triggerAutosave();
        scene.time.delayedCall(1500, () => scene.startDialogue(lines.GONE));
      });
    });
  }

  // ─── The end of the Plains ───────────────────────────────────────────────
  talkOnTheRoad() {
    const { scene } = this;
    if (this.hasSeenEnding) {
      scene.startDialogue(lines.ROAD_OPEN);
      return;
    }
    scene.startDialogue(lines.ENDING, () => this.playTour(() => {
      scene.startDialogue(lines.FAREWELL, () => {
        this.hasSeenEnding = true;
        scene.triggerAutosave();
        audio.sfx("fanfare");
        scene.showTitleCard("THE PLAINS REMEMBER", "the road north leads to the Temple of Echoes");
      });
    }));
  }

  /** Shows every place the player has healed, then comes back to the hero. */
  playTour(onDone) {
    const { scene } = this;
    const camera = scene.cameras.main;
    this.isTouring = true;
    camera.stopFollow();

    const { x, y } = scene.player;
    [...TOUR, [x, y]].forEach(([stopX, stopY], i) => {
      scene.time.delayedCall(i * TOUR_STOP_MS, () => camera.pan(stopX, stopY, TOUR_STOP_MS - 500, "Sine.easeInOut", true));
    });
    scene.time.delayedCall((TOUR.length + 1) * TOUR_STOP_MS, () => {
      this.isTouring = false;
      camera.startFollow(scene.player, true, 0.12, 0.12);
      onDone();
    });
  }

  musicAt(feetX, feetY) {
    const isHere = feetX > REGION.left && feetX < REGION.right && feetY < REGION.bottom;
    return isHere && !this.isSolved ? "army" : null;
  }

  /** Runs every frame. Returns true while the quest holds the hero still. */
  update(feetX, feetY) {
    if (this.isTouring) return true;
    if (this.isActive) {
      this.readPuzzleKeys();
      return true;
    }

    if (this.musicAt(feetX, feetY) && !this.isBriefed && !this.hasShownTitle) {
      this.hasShownTitle = true;
      this.scene.showTitleCard("THE FALLEN ARMY", "still waiting for the next shift");
    }

    // Once the road is open, he is already on it
    this.grandmasterImage.setVisible(!this.isSolved);
    this.roadImage.setVisible(this.isSolved);

    if (this.isSolved && feetY < ROAD_END_Y && Math.abs(feetX - ROAD_X) < 60) {
      // No one leaves the Plains without the ending
      if (this.hasSeenEnding) this.scene.travelTo("TempleOfEchoesScene", TEMPLE_DOOR.x, TEMPLE_DOOR.y);
      else this.talkOnTheRoad();
      return true;
    }
    if (this.isSolved && this.isNear(feetX, feetY, this.roadGrandmaster)) {
      this.offer("[E] Talk", () => this.talkOnTheRoad());
    } else if (!this.isSolved && !this.isRelieving && this.isNear(feetX, feetY, this.grandmaster)) {
      let prompt = "[E] Talk";
      if (this.isBriefed && !this.isHeld) prompt = "[E] Command the rank";
      else if (this.hasHeardLesson) prompt = "[E] Write it down";
      this.offer(prompt, () => this.talkToGrandmaster());
    }
    return false;
  }

  readPuzzleKeys() {
    if (this.isWalking) return;
    const { enterKey, qKey } = this.scene;
    if (Keys.JustDown(qKey)) this.leave();
    else if (Keys.JustDown(enterKey)) this.march(false);
  }

  /** The numbers seen so far would be lost on the way out, so the rank starts over. */
  leave() {
    this.state = createRank(this.state.rank);
    this.closePuzzle();
  }

  getProgress() {
    return {
      quest5Discovered: this.isBriefed,
      quest5PhysicalSolved: this.isHeld,
      quest5Solved: this.isSolved,
      kadaneUnlocked: this.isSolved,
      quest5Data: { rank: this.state.rank, hasSeenEnding: this.hasSeenEnding },
    };
  }
}
