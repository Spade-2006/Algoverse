import { audio } from "../audio/audioManager";
import {
  STAGE_COUNT, createRounds, explainMistake, giveUp, goBack, goOn, look, oddTowns, roadsLeft, start, waysOn, wholeRound,
} from "../puzzles/lastRound";
import { rects } from "./islesQuest";
import * as lines from "./lastRoundDialogue";
import { ensureTexture } from "./regionQuest";
import * as water from "./waterDialogue";
import { CHEAPEST_WAY, ROAD, TownsQuest } from "./townsQuest";

const LONG_WATER = { x: 1024, y: 3720 };
const TRAIL = { x: 2580, y: 1424 }; // the foot of the stair up to it
const KNOCK_MS = 1300;
const LIST = { x: 2184, y: 1436, step: 34 };
const STRING = { edge: 0x5c1a14, fill: 0xe0523f, seam: 0xffc2b4 }; // walked, and on the way back
const WALKED = { edge: 0xa08a68, fill: 0xd8c8a4, seam: 0xb9a57e };

const PLAN = {
  number: 24,
  unlocks: "graphHierholzerUnlocked",
  challengeId: "graph-hierholzer",
  choice: "lastRound",
  layer: "Last Round",
  grandmaster: "last_grandmaster",
  view: { x: 2368, y: 1232 },
  heroSpot: { x: 2140, y: 1512 },
  region: { left: 1920, right: 2850, top: 860, bottom: 1640 },
  music: "lastround",
  panelColor: 0xffc86a,
  title: "THE LAST ROUND",
  subtitle: "every road, once",
  prompt: "[E] Take the post",
  lines,
  rules: { create: createRounds, stageCount: STAGE_COUNT, explain: explainMistake },
};

/** A small white house with a blue door. Somebody painted the letterbox twice. */
const paintHome = (isOpen) => (context) => {
  rects(context, [
    ["#3a2210", 6, 34, 128, 78], ["#f3ead6", 9, 37, 122, 72], ["#fffaf0", 9, 37, 122, 6], ["#d3c4a2", 121, 43, 10, 66], ["#d3c4a2", 9, 101, 122, 8],
    ["#3a2210", 0, 14, 140, 26], ["#b5533f", 3, 17, 134, 20], ["#d4745c", 3, 17, 134, 5], ["#8c3a2e", 3, 32, 134, 5],
    ["#3a2210", 98, 0, 18, 20], ["#a86f3a", 101, 3, 12, 15],
    // The window with the light
    ["#3a2210", 18, 52, 38, 32], ["#ffd97a", 21, 55, 32, 26], ["#fff0b8", 24, 58, 10, 9], ["#3a2210", 35, 55, 3, 26], ["#3a2210", 14, 84, 46, 6], ["#7a4e2b", 16, 85, 42, 3],
    ["#4d8527", 18, 77, 8, 7], ["#f2b7d0", 20, 74, 4, 4], ["#4d8527", 46, 77, 8, 7], ["#f2b7d0", 48, 74, 4, 4],
    // The door
    ["#3a2210", 76, 50, 36, 62], [isOpen ? "#ffd97a" : "#2f6f8f", 79, 53, 30, 59],
  ]);
  if (isOpen) rects(context, [["#fff0b8", 84, 60, 12, 40], ["#3a2210", 76, 50, 10, 64], ["#2f6f8f", 78, 53, 6, 60]]);
  else rects(context, [["#5fa8c8", 79, 53, 30, 4], ["#235670", 93, 57, 2, 55], ["#e8c65a", 87, 80, 14, 5], ["#3a2210", 89, 82, 10, 1], ["#e8c65a", 103, 86, 3, 4]]);
};

/** A table that was carried outside: three chairs, two cups, and a note. */
function paintTable(context) {
  const chair = (x) => rects(context, [["#2b1a0d", x, 6, 24, 34], ["#a8713f", x + 3, 9, 18, 5], ["#a8713f", x + 3, 18, 18, 5], ["#c98d52", x + 2, 28, 20, 5], ["#8a5a31", x + 3, 33, 4, 7], ["#8a5a31", x + 17, 33, 4, 7]]);
  [4, 46, 88].forEach(chair);
  rects(context, [
    ["#2b1a0d", 0, 32, 116, 13], ["#c98d52", 2, 34, 112, 8], ["#e2b27a", 2, 34, 112, 2], ["#2b1a0d", 8, 44, 8, 20], ["#8a5a31", 10, 44, 4, 18], ["#2b1a0d", 100, 44, 8, 20], ["#8a5a31", 102, 44, 4, 18],
    ["#2b1a0d", 14, 24, 13, 12], ["#7fb4d9", 16, 26, 9, 8], ["#2b1a0d", 27, 27, 4, 5], ["#2b1a0d", 88, 24, 13, 12], ["#f4ead0", 90, 26, 9, 8], ["#2b1a0d", 101, 27, 4, 5],
    ["#ffffff", 93, 16, 2, 5], ["#ffffff", 96, 12, 2, 6], // the warm one
    ["#2b1a0d", 50, 33, 18, 8], ["#fffaf0", 52, 34, 14, 6], ["#8a7a55", 54, 36, 10, 1],
  ]);
}

/** Somebody walked up here with two buckets, and there was snow on their boots. */
function paintTrail(context) {
  for (let step = 0; step < 4; step++) {
    const [width, y] = [58 - step * 3, 39 - step * 13];
    rects(context, [["#5a6d8c", 32 - width / 2, y, width, 13], ["#c9d6e6", 32 - width / 2 + 2, y, width - 4, 8], ["#ffffff", 32 - width / 2 + 2, y, width - 4, 3]]);
    rects(context, [["#8494b0", step % 2 ? 36 : 23, y + 3, 5, 4], ["#8494b0", 32 - width / 2 + 5, y + 3, 5, 5], ["#8494b0", 32 + width / 2 - 10, y + 3, 5, 5]]);
  }
}

/** Two people who stand very close together to disagree. */
function paintNeighbours(context) {
  const person = (x, coat, shade, hat) => rects(context, [
    ["#2b1a0d", x, 24, 28, 34], [coat, x + 2, 26, 24, 30], [shade, x + 19, 26, 7, 30], ["#2b1a0d", x + 5, 56, 7, 6], ["#2b1a0d", x + 16, 56, 7, 6],
    ["#2b1a0d", x + 3, 7, 22, 19], ["#e8b48a", x + 5, 9, 18, 15], ["#2b1a0d", x + 8, 14, 3, 3], ["#2b1a0d", x + 17, 14, 3, 3], ["#2b1a0d", x + 10, 20, 8, 2],
    ["#2b1a0d", x + 1, 2, 26, 8], [hat, x + 3, 4, 22, 4],
  ]);
  person(2, "#c4574a", "#9a3f34", "#f2c53d");
  person(40, "#5a8a9f", "#3f6a7e", "#7a4e2b");
  rects(context, [["#2b1a0d", 27, 32, 8, 6], ["#e8b48a", 28, 33, 6, 4], ["#2b1a0d", 35, 38, 8, 6], ["#e8b48a", 36, 39, 6, 4]]); // both of them point
}

/**
 * The Salt Roads, Quest 24: walk every road once and none twice. Count the roads at each town to
 * find where the round begins, and go back along the string when stuck. Rules live in
 * puzzles/lastRound.js; this draws them and reads the keys.
 */
export class LastRoundQuest extends TownsQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    super.createOwn();
    const { scene } = this;
    ensureTexture(scene, "last-home", 140, 112, paintHome(false));
    ensureTexture(scene, "last-home-open", 140, 112, paintHome(true));
    ensureTexture(scene, "last-table", 116, 64, paintTable);
    ensureTexture(scene, "neighbours", 70, 62, paintNeighbours);

    const find = (name) => this.objects.find((o) => o.name === name);
    this.home = find("last_door");
    this.homeImage = scene.add.image(this.home.x, this.home.y, "last-home").setOrigin(0.5, 1).setDepth(this.home.y);
    this.door = { x: this.home.x + 24, y: this.home.y + 10 };
    this.addBlock(this.home.x, this.home.y - 20, 132, 40);

    this.neighbours = find("neighbours");
    scene.add.image(this.neighbours.x, this.neighbours.y, "neighbours").setOrigin(0.5, 1).setDepth(this.neighbours.y);
    this.addBlock(this.neighbours.x, this.neighbours.y - 8, 64, 16);
    this.chatLine = 0;
    this.waitLine = 0;
    const { longWaterDiscovered, quest29Solved, chapterEnded } = scene.initSaveData?.progression ?? {};
    this.hasGoneUp = !!longWaterDiscovered;
    this.isBack = !!quest29Solved; // from the last quest there is, for now
    this.isChapterOver = !!chapterEnded;
    if (this.isBack) {
      this.standAtDoor();
      this.showTrail();
    } else if (this.isSolved) this.sitDown();
    else if (this.isDelivered) this.standAtDoor();
  }

  open(isAlreadyOpen) {
    super.open();
    this.scene.openGate("lastround", isAlreadyOpen);
  }

  // ─── The last door ───────────────────────────────────────────────────────
  /** Changes something while nobody can see it. */
  behindCurtain(change) {
    const camera = this.scene.cameras.main;
    camera.fadeOut(500);
    camera.once("camerafadeoutcomplete", () => {
      change();
      camera.fadeIn(900);
    });
  }

  /** After the last road the Grandmaster stands at the door, and does not knock. */
  standAtDoor() {
    const { x, y } = this.door;
    this.grandmasterImage.setPosition(x - 12, y + 14).setDepth(y + 14);
    this.grandmaster = { x: x - 12, y: y + 14 };
  }

  finishRound() {
    if (this.state.stage + 1 < STAGE_COUNT) {
      super.finishRound();
      return;
    }
    this.behindCurtain(() => {
      this.standAtDoor();
      this.scene.player.body.reset(this.door.x - 74, this.door.y);
      super.finishRound();
    });
  }

  /** The door is open, the table is outside, and the Grandmaster sits at it and waits. */
  sitDown() {
    const { scene } = this;
    const { x, y } = this.objects.find((o) => o.name === "table");
    this.homeImage.setTexture("last-home-open");
    this.table = scene.add.image(x, y, "last-table").setOrigin(0.5, 1).setDepth(y);
    this.addBlock(x, y - 16, 112, 28);
    this.grandmasterImage.setPosition(x - 38, y - 12).setDepth(y - 1);
    this.grandmaster = { x: x - 20, y: y + 12 };
    this.showTrail();
    // Once the way up has been taken, only a note lies on the table
    this.grandmasterImage.setVisible(!this.hasGoneUp);
  }

  // ─── The way up, and the way back ────────────────────────────────────────
  wayOn() {
    if (this.isBack) return this.isChapterOver ? null : this.door;
    return TRAIL;
  }

  showTrail() {
    ensureTexture(this.scene, "snow-trail", 64, 52, paintTrail);
    this.scene.add.image(TRAIL.x, TRAIL.y, "snow-trail").setOrigin(0.5, 1).setDepth(2);
  }

  followTrail() {
    const { scene } = this;
    const goUp = () => scene.travelTo("LongWaterScene", LONG_WATER.x, LONG_WATER.y);
    if (this.hasGoneUp) goUp();
    else scene.startDialogue(water.FOOTPRINTS, goUp);
  }

  /** The table is gone, the door is shut, and then it knocks. */
  playFinale() {
    const { scene } = this;
    const knock = water.FINALE.findIndex(({ speaker }) => speaker === "The Door");
    this.hasPlayedFinale = true;
    scene.startDialogue(water.FINALE.slice(0, knock), () => {
      scene.isInterlude = true;
      audio.sfx("knock");
      scene.tweens.add({ targets: this.homeImage, x: this.home.x + 2, duration: 50, yoyo: true, repeat: 5 });
      scene.time.delayedCall(KNOCK_MS, () => {
        scene.startDialogue(water.FINALE.slice(knock), () => scene.showCard(() => {
          this.isChapterOver = true;
          scene.triggerAutosave();
        }));
      });
    });
  }

  getProgress() {
    return { ...super.getProgress(), chapterEnded: this.isChapterOver };
  }

  afterAwake() {
    this.behindCurtain(() => {
      this.sitDown();
      // Nobody may stand where the table is now
      this.scene.player.body.reset(this.table.x - 130, this.door.y);
    });
  }

  talkToGrandmaster() {
    if (this.isBack) this.scene.startDialogue(water.AT_THE_DOOR[this.waitLine++ % water.AT_THE_DOOR.length]);
    else if (this.isSolved && this.hasGoneUp) this.scene.startDialogue(water.OUR_NOTE);
    else if (this.isSolved) this.scene.startDialogue(lines.WAITING[this.waitLine++ % lines.WAITING.length]);
    else super.talkToGrandmaster();
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, isles, at, picked, string, isImpossible } = this.state;
    const left = roadsLeft(this.state);
    const title = `ROUND ${stage + 1} OF ${STAGE_COUNT}     ${phase === "walking" ? `${left} ROAD${left === 1 ? "" : "S"} LEFT` : `${left || this.state.roads.length} ROADS`}`;
    if (phase === "lost") return [title, "...", ""];
    if (phase === "done") {
      if (isImpossible) return [title, "Nobody can walk this round", `${oddTowns(this.state).length} places have an odd number of roads`];
      return [title, "Every road once, and none of them twice", `From ${isles[wholeRound(this.state)[0]].name} to ${isles[wholeRound(this.state).at(-1)].name}`];
    }
    if (phase === "choosing") {
      const main = picked === null ? "Where does the round begin?" : `Begin in ${isles[picked].name}?`;
      return [title, main, "[A] [D] Look   [G] Begin here   [N] Nobody can walk this   [Q] Leave"];
    }
    if (waysOn(this.state, at).length === 0) {
      return [title, `Stuck in ${isles[at].name}. The string leads back to ${isles[string.at(-2)].name}`, "[B] Go back a step   [Q] Leave"];
    }
    const main = picked === null ? `In ${isles[at].name}. Where to next?` : `From ${isles[at].name} to ${isles[picked].name}?`;
    return [title, main, "[A] [D] Look   [W] Walk there   [B] Go back a step   [Q] Leave"];
  }

  /** The town whose roads can be seen in the storm. */
  middle() {
    const { phase, picked, at } = this.state;
    return phase === "choosing" ? picked ?? 0 : at;
  }

  isInSight(i) {
    const middle = this.middle();
    return i === middle || this.state.isles[middle].neighbours.includes(i);
  }

  nameColor(i) {
    return i === this.state.lastDoor ? "#ffe27a" : "#ffffff";
  }

  drawIsle(i) {
    // Nobody is anywhere yet while the hero chooses
    if (this.state.phase !== "choosing" || i !== this.state.at) {
      super.drawIsle(i);
      return;
    }
    const { state } = this;
    this.state = { ...state, at: null };
    super.drawIsle(i);
    this.state = state;
  }

  drawBridges(isFoggy) {
    const { roads, walked, string, phase, isImpossible } = this.state;
    const isDone = phase === "done" && !isImpossible;
    const round = isDone ? wholeRound(this.state) : [];
    const stepOn = (way, [a, b]) => way.findIndex((town, step) => (town === a && way[step + 1] === b) || (town === b && way[step + 1] === a));
    const middle = this.middle();
    roads.forEach((road, i) => {
      if (isFoggy && !road.includes(middle)) return;
      const [from, to] = road.map((town) => this.placeOf(town));
      let style = ROAD;
      if (isDone) style = CHEAPEST_WAY;
      else if (walked[i]) style = stepOn(string, road) >= 0 ? STRING : WALKED;
      this.drawRoad(from, to, style);
      if (isDone) this.drawCoin(from, to, stepOn(round, road) + 1);
    });
  }

  /** The end of the round, as far as it is known. It is written from the right to the left. */
  drawQuay() {
    const { round, isles, roads } = this.state;
    if (round.length === 0) return;
    this.drawText(LIST.x + (roads.length - round.length + 1) * LIST.step - 50, LIST.y, "ROUND", "12px", "#fff0c8");
    round.forEach((town, place) => {
      const x = LIST.x + (roads.length - place) * LIST.step;
      this.marks.fillStyle(0x3a2210).fillRect(x - 17, LIST.y - 13, 34, 26);
      this.marks.fillStyle(0xf7efd8).fillRect(x - 15, LIST.y - 11, 30, 22);
      this.drawn.push(this.addNumber(x, LIST.y, "10px").setText(isles[town].name.slice(0, 4)).setColor("#3a2a18").setStroke("#f4ead0", 0).setDepth(6));
    });
  }

  placeBoat() {
    super.placeBoat();
    const { phase, isImpossible } = this.state;
    if (phase === "choosing" || isImpossible) this.boat.setVisible(false);
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    switch (key) {
      case "a": case "arrowleft": return { after: look(state, -1) };
      case "d": case "arrowright": return { after: look(state, 1) };
      case "g": return { after: start(state) };
      case "n": return { after: giveUp(state) };
      case "w": return { after: goOn(state) };
      case "b": return { after: goBack(state), sound: "string" };
      default: return null;
    }
  }

  /** The goat only trots along roads, so it does not come from anywhere at the start. */
  sail(after) {
    if (this.state.phase === "choosing") this.show(after, "reveal");
    else super.sail(after);
  }

  /** A click chooses a town, and a second one begins there. After that, a click walks. */
  handleClick(x, y) {
    if (this.isBusy()) return;
    const { state } = this;
    const town = this.placeAt(x, y);
    if (town < 0 || (this.isFoggy() && !this.isInSight(town))) return;
    if (state.phase === "choosing") {
      this.take({ after: state.picked === town ? start(state) : { ...state, picked: town } });
    } else if (waysOn(state, state.at).includes(town)) {
      this.take({ after: goOn({ ...state, picked: town }) });
    } else if (waysOn(state, state.at).length === 0 && state.string.at(-2) === town) {
      this.take({ after: goBack(state), sound: "string" });
    } else if (town !== state.at) audio.sfx("wrong");
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    const { scene } = this;
    if (this.isBack) {
      if (!this.hasPlayedFinale && !this.isChapterOver && this.isInside(feetX, feetY)) {
        this.playFinale();
        return false;
      }
      if (this.isNear(feetX, feetY, TRAIL)) this.offer("[E] Up to the Long Water", () => this.followTrail());
    } else if (this.isSolved && this.isNear(feetX, feetY, TRAIL)) {
      this.offer(this.hasGoneUp ? "[E] Up to the Long Water" : "[E] Follow the footprints", () => this.followTrail());
    }
    if (this.isNear(feetX, feetY, this.neighbours)) {
      this.offer("[E] Listen", () => scene.startDialogue(this.isSolved ? lines.NEIGHBOURS_AFTER : lines.NEIGHBOURS[this.chatLine++ % lines.NEIGHBOURS.length]));
    }
    if (!this.isBack && this.isDelivered === this.isSolved && this.isNear(feetX, feetY, this.door)) {
      this.offer(this.isSolved ? "[E] Look inside" : "[E] Look at the door", () => scene.startDialogue(this.isSolved ? lines.DOOR_AFTER : lines.DOOR));
    }
    return false;
  }
}
