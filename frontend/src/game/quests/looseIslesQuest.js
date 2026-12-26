import {
  STAGE_COUNT, arrange, ask, createIsles, explainMistake, isLetter, sayOneRaft, sayTwoRafts, tieUnder, windUp,
} from "../puzzles/looseIsles";
import { IslesQuest, rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";
import * as lines from "./looseIslesDialogue";

const FLEET = { width: 780, step: 116, top: 1378, row: 80, shore: 1604 }; // the rafts, with their captains in the top row
const CARDS = { x: 2050, y: 1694, step: 52 };
const DRIFT_MS = 480;

const ROPE = { edge: 0x3a2413, fill: 0xd8b878 };
const ASKED = { edge: 0x7a4a08, fill: 0xffd75a };
const SIDES = [0xffe27a, 0x7ff4ff]; // the first and the second of the two

const PLAN = {
  number: 19,
  unlocks: "graphUnionFindUnlocked",
  challengeId: "graph-union-find",
  choice: "looseIsles",
  layer: "Loose Isles",
  grandmaster: "loose_grandmaster",
  view: { x: 2352, y: 1490 },
  heroSpot: { x: 2200, y: 1766 },
  region: { left: 1850, right: 2816, top: 1300, bottom: 1935 },
  music: "captains",
  panelColor: 0xd8b878,
  title: "THE LOOSE ISLES",
  subtitle: "subject to change",
  prompt: "[E] Take the ropes",
  lines,
  rules: { create: createIsles, stageCount: STAGE_COUNT, explain: explainMistake },
};

/** A captain with a very large hat. */
export const paintCaptain = (coat, light) => (context) => {
  rects(context, [
    ["#1c120a", 9, 40, 5, 6], ["#1c120a", 17, 40, 5, 6],
    ["#1c120a", 5, 22, 21, 20], [coat, 7, 24, 17, 16], [light, 7, 24, 4, 16], ["#f4f0e4", 13, 24, 5, 9],
    ["#e8c65a", 4, 23, 6, 3], ["#e8c65a", 21, 23, 6, 3], ["#e8c65a", 11, 35, 9, 2],
    ["#1c120a", 7, 11, 17, 13], ["#e9b98c", 9, 13, 13, 10], ["#1c120a", 12, 15, 2, 3], ["#1c120a", 18, 15, 2, 3], ["#f2f0ea", 11, 19, 9, 3],
    // The hat
    ["#1c120a", 0, 8, 31, 6], ["#1c120a", 4, 2, 23, 8], ["#1c120a", 10, 0, 11, 4], ["#2a3a5e", 2, 9, 27, 3], ["#2a3a5e", 6, 4, 19, 5], ["#e8c65a", 2, 11, 27, 1], ["#f4f0e4", 13, 4, 5, 4],
  ]);
};

/** The oldest rope of the Isles. One end is round a post, and the other end is in the water. */
function paintPost(context) {
  rects(context, [
    ["rgba(0, 0, 0, 0.25)", 6, 66, 44, 6],
    ["#2b1a0d", 14, 6, 26, 64], ["#7a4e2b", 17, 9, 20, 58], ["#9c6a3c", 17, 9, 6, 58], ["#2b1a0d", 11, 2, 32, 9], ["#b57d49", 13, 4, 28, 5],
    ["#4a463e", 11, 26, 32, 22],
  ]);
  for (let i = 0; i < 4; i++) rects(context, [[i % 2 ? "#a8a294" : "#c4beb0", 13, 28 + i * 5, 28, 4]]);
  // The knot, and what is left of the rope
  rects(context, [
    ["#4a463e", 34, 30, 20, 18], ["#c4beb0", 36, 32, 16, 5], ["#a8a294", 36, 38, 16, 4], ["#c4beb0", 41, 32, 5, 14],
    ["#4a463e", 47, 45, 8, 27], ["#a8a294", 49, 45, 4, 26],
  ]);
}

const paintCard = (isForLetter) => (context) => {
  rects(context, [["#1c120a", 0, 0, 46, 36], ["#e6cf9a", 2, 2, 42, 32]]);
  if (isForLetter) {
    rects(context, [["#3a2a18", 10, 9, 26, 18], ["#f4ead0", 12, 11, 22, 14], ["#b9a981", 12, 11, 22, 2], ["#a23b2e", 20, 15, 6, 6]]);
    return;
  }
  context.lineWidth = 7;
  context.strokeStyle = "#3a2413";
  context.strokeRect(14, 11, 18, 14);
  context.lineWidth = 4;
  context.strokeStyle = "#c79a5a";
  context.strokeRect(14, 11, 18, 14);
  rects(context, [["#3a2413", 27, 23, 11, 6], ["#c79a5a", 27, 24, 9, 4]]);
};

/**
 * The Paper Isles, Quest 19: find out which islands are on one raft by asking up to their
 * captains, and tie rafts together so that nobody ever has far to ask. Rules live in
 * puzzles/looseIsles.js; this draws them and reads the keys.
 */
export class LooseIslesQuest extends IslesQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    const { scene } = this;
    ensureTexture(scene, "captain-one", 31, 46, paintCaptain("#1f7a74", "#3aa39b"));
    ensureTexture(scene, "captain-many", 31, 46, paintCaptain("#a8482c", "#d0704a"));
    ensureTexture(scene, "mooring-post", 58, 74, paintPost);
    ensureTexture(scene, "errand-rope", 46, 36, paintCard(false));
    ensureTexture(scene, "errand-letter", 46, 36, paintCard(true));

    const find = (name) => this.objects.find((o) => o.name === name);
    this.post = find("mooring_post");
    scene.add.image(this.post.x, this.post.y, "mooring-post").setOrigin(0.5, 0.95).setDepth(this.post.y);
    this.addBlock(this.post.x, this.post.y - 4, 40, 18);
    this.captains = [["captain_eleven", "captain-many", 1.75], ["captain_one", "captain-one", 1.2]].map(([name, texture, scale]) => {
      const { x, y } = find(name);
      scene.add.image(x, y, texture).setOrigin(0.5, 0.96).setScale(scale).setDepth(y);
      this.addBlock(x, y, 34, 20);
      return { x, y };
    });

    this.chatLine = 0;
    this.boats = [this.boat, scene.add.image(0, 0, "paper-boat").setDepth(7).setVisible(false)];
    this.boats.forEach((boat, side) => boat.setScale(0.7).setFlipX(side === 1));
    this.spots = this.findSpots();
    this.islandParts = []; // what has to move when an island drifts
  }

  /** The bridge is built when the quest before this one is solved. */
  open(isAlreadyOpen = false) {
    super.open();
    this.scene.buildBridge("loose", isAlreadyOpen);
  }

  // ─── Where the islands are ───────────────────────────────────────────────
  findSpots() {
    const { places, columns } = arrange(this.state);
    const step = Math.min(FLEET.step, FLEET.width / columns);
    // While nobody is asking, the fleet lies close to the quay, where it can be seen
    const lastRow = Math.max(...places.map(({ row }) => row));
    const top = this.isActive ? FLEET.top : FLEET.shore - lastRow * FLEET.row;
    return places.map(({ column, row }, i) => ({
      x: PLAN.view.x + (column - (columns - 1) / 2) * step,
      y: top + row * FLEET.row + ((i * 7) % 3 - 1) * 4,
    }));
  }

  placeOf(i) {
    return this.spots[i];
  }

  refresh() {
    this.drifting?.stop();
    this.drifting = null;
    this.isSailing = false;
    this.marks.setVisible(true);
    const before = this.shownLake === this.state.isles ? this.spots : null; // not the same islands
    this.shownLake = this.state.isles;
    this.spots = this.findSpots();
    this.islandParts = [];
    super.refresh();
    if (before?.some(({ x, y }, i) => Math.hypot(x - this.spots[i].x, y - this.spots[i].y) > 1)) this.drift(before, this.spots);
  }

  /** Everything is drawn where it will be. This moves it there from where it was. */
  drift(before, after) {
    const move = (part) => {
      this.spots = after.map(({ x, y }, i) => ({ x: before[i].x + (x - before[i].x) * part, y: before[i].y + (y - before[i].y) * part }));
      this.islandParts.forEach(({ image, i, x, y }) => image.setPosition(x + this.spots[i].x - after[i].x, y + this.spots[i].y - after[i].y));
      this.planks.clear();
      this.drawBridges(this.isFoggy());
    };
    this.isSailing = true;
    this.marks.setVisible(false);
    move(0);
    this.drifting = this.scene.tweens.addCounter({
      from: 0, to: 1,
      duration: DRIFT_MS,
      ease: "Sine.easeInOut",
      onUpdate: (tween) => move(tween.getValue()),
      onComplete: () => {
        move(1);
        this.drifting = null;
        this.isSailing = false;
        this.marks.setVisible(true);
      },
    });
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, isles, above, sizes, errands, errand, pair, trails, longest, canWind } = this.state;
    const lake = `LAKE ${stage + 1} OF ${STAGE_COUNT}`;
    if (phase === "done") return [`${lake}     ALL ERRANDS DONE`, longest === 1 ? "Everybody is one rope from a captain" : `Nobody is more than ${longest} ropes from a captain`, ""];

    const [from, to] = pair.map((i) => isles[i].name.toUpperCase());
    const title = `${lake}     ERRAND ${errand + 1} OF ${errands.length}     ${isLetter(this.state) ? `A LETTER FROM ${from} TO ${to}` : `A ROPE FOR ${from} AND ${to}`}`;
    if (phase === "lost") return [title, "...", ""];
    const [first, second] = trails.map((trail) => trail.at(-1));
    const describe = (i) => (above[i] === null ? `${isles[i].name} (captain of ${sizes[i]})` : isles[i].name);
    const main = first === second ? `1 and 2: ${describe(first)}` : `1: ${describe(first)}   2: ${describe(second)}`;
    const answers = isLetter(this.state) ? "[S] One raft   [X] Two rafts" : "[1] [2] Goes under   [S] One raft";
    return [title, main, `[A] [D] Ask up   ${canWind ? "[W] Wind up   " : ""}${answers}   [Q] Leave`];
  }

  isInSight(i) {
    return this.state.trails.some((trail) => trail.includes(i));
  }

  drawBridges(isFoggy) {
    const { above, trails } = this.state;
    above.forEach((over, i) => {
      if (over === null || (isFoggy && !this.isInSight(i))) return;
      const [from, to] = [this.spots[i], this.spots[over]];
      const isAsked = this.isActive && trails.some((trail) => trail.some((isle, step) => isle === i && trail[step + 1] === over));
      if (isFoggy && !this.isInSight(over)) {
        // It leads up, and nobody can see to whom
        const reach = 52 / Math.hypot(to.x - from.x, to.y - from.y);
        this.drawRibbon(from, { x: from.x + (to.x - from.x) * reach, y: from.y + (to.y - from.y) * reach }, ROPE, 0);
      } else this.drawRibbon(from, to, isAsked ? ASKED : ROPE, 11);
    });
  }

  drawIsle(i) {
    const { isles, above, sizes, trails } = this.state;
    const { x, y } = this.spots[i];
    const first = this.drawn.length;
    this.addDrawing(x, y, `small-isle-${(i * 2) % 3}`).setDepth(4).setScale(0.75);
    this.drawText(x, y + 24, isles[i].name, "12px");
    if (above[i] === null) {
      this.addDrawing(x + 1, y - 1, sizes[i] === 1 ? "captain-one" : "captain-many").setOrigin(0.5, 1).setScale(0.8);
      this.drawText(x + 24, y - 20, sizes[i], "15px", "#ffe9a8");
    }
    this.drawn.slice(first).forEach((image) => this.islandParts.push({ image, i, x: image.x, y: image.y }));
    if (!this.isActive) return;
    trails.forEach((trail, side) => {
      if (trail.at(-1) !== i) return;
      const isShared = side === 1 && trails[0].at(-1) === i;
      this.marks.lineStyle(3, SIDES[side]).strokeEllipse(x, y, isShared ? 82 : 72, isShared ? 58 : 50);
    });
  }

  /** One boat for each of the two who are asked. */
  placeBoat() {
    const { trails, phase, errand } = this.state;
    const isNew = this.shownErrand !== errand || !this.boat.visible;
    this.shownErrand = errand;
    this.boats.forEach((boat, side) => {
      const isShown = this.isActive && phase !== "done";
      boat.setVisible(isShown);
      this.scene.tweens.killTweensOf(boat);
      if (!isShown) return;
      const spot = this.spots[trails[side].at(-1)];
      const [x, y] = [spot.x + (side === 0 ? -32 : 32), spot.y + 8];
      if (isNew) boat.setPosition(x, y);
      else this.scene.tweens.add({ targets: boat, x, y, duration: DRIFT_MS / 2, ease: "Sine.easeOut" });
      this.drawText(x, y + 17, side + 1, "13px", side === 0 ? "#ffe27a" : "#7ff4ff");
    });
  }

  /** The errands of this lake, one card for each. */
  drawQuay() {
    const { errands, errand, phase } = this.state;
    errands.forEach((kind, i) => {
      const x = CARDS.x + i * CARDS.step;
      const isDone = i < errand || phase === "done";
      this.addDrawing(x, CARDS.y, kind === "letter" ? "errand-letter" : "errand-rope").setAlpha(isDone ? 0.4 : 1);
      if (i === errand && !isDone) this.marks.lineStyle(3, 0xffe27a).strokeRect(x - 24, CARDS.y - 19, 48, 38);
    });
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    switch (key) {
      case "a": case "arrowleft": return { after: ask(state, 0), sound: "horn" };
      case "d": case "arrowright": return { after: ask(state, 1), sound: "horn" };
      case "1": return { after: tieUnder(state, 0), sound: "rope" };
      case "2": return { after: tieUnder(state, 1), sound: "rope" };
      case "s": return { after: sayOneRaft(state) };
      case "x": return { after: sayTwoRafts(state) };
      case "w": return { after: windUp(state), sound: "rope" };
      default: return null;
    }
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    if (this.isNear(feetX, feetY, this.grandmaster)) return false;
    if (this.isNear(feetX, feetY, this.post)) this.offer("[E] Look at the rope", () => this.scene.startDialogue(this.isDelivered ? lines.KNOT : lines.OLD_ROPE));
    else if (this.captains.some((place) => this.isNear(feetX, feetY, place))) {
      this.offer("[E] Talk", () => {
        if (this.isSolved) this.scene.startDialogue(lines.AT_REST);
        else if (!this.isBriefed) this.talkToGrandmaster();
        else this.scene.startDialogue(lines.CAPTAINS[this.chatLine++ % lines.CAPTAINS.length]);
      });
    }
    return false;
  }
}
