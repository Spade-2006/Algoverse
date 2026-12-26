import {
  STAGE_COUNT, callCircle, createRoads, explainMistake, finish, goRound, leave, offerOf, sumOf, write,
} from "../puzzles/generousRoad";
import * as lines from "./generousRoadDialogue";
import { rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";
import { CHEAPEST_WAY, GIFT, ROAD, TownsQuest } from "./townsQuest";

const TICKETS = { x: 368, y: 698, step: 64 };
const TROT_MS = 240;

const PLAN = {
  number: 22,
  unlocks: "graphBellmanFordUnlocked",
  challengeId: "graph-bellman-ford",
  choice: "generousRoad",
  layer: "Generous Road",
  grandmaster: "generous_grandmaster",
  view: { x: 544, y: 496 },
  heroSpot: { x: 316, y: 776 },
  region: { left: 64, right: 960, top: 124, bottom: 904 },
  music: "gifts",
  panelColor: 0x9ed86a,
  title: "THE GENEROUS ROAD",
  subtitle: "take two",
  prompt: "[E] Fill in the board",
  lines,
  rules: { create: createRoads, stageCount: STAGE_COUNT, explain: explainMistake },
};

/** A ticket for one road: where it begins, an arrow, and where it ends. */
const paintTicket = (isGift) => (context) => {
  rects(context, [
    ["#3a2210", 0, 0, 58, 50], ["#f7efd8", 2, 2, 54, 46], [isGift ? "#5fa83c" : "#b98a4a", 2, 2, 54, 3],
    ["#8a6a3a", 27, 20, 4, 6], ["#8a6a3a", 23, 26, 12, 2], ["#8a6a3a", 25, 28, 8, 2], ["#8a6a3a", 27, 30, 4, 2],
  ]);
};

/** On a ticket whose road made something cheaper in this round. */
function paintFell(context) {
  rects(context, [["#12331d", 0, 0, 16, 16], ["#2f9d55", 2, 2, 12, 12], ["#ffffff", 7, 4, 2, 5], ["#ffffff", 5, 8, 6, 2], ["#ffffff", 6, 10, 4, 1], ["#ffffff", 7, 11, 2, 1]]);
}

function paintBarrow(context) {
  rects(context, [
    ["#2b1a0d", 30, 8, 18, 4], ["#8a5a31", 31, 9, 16, 2],
    ["#2b1a0d", 6, 6, 30, 15], ["#a23b2e", 8, 8, 26, 11], ["#c4574a", 8, 8, 26, 3],
    ["#2b1a0d", 28, 20, 4, 11], ["#2b1a0d", 0, 17, 14, 14], ["#c9b48a", 3, 20, 8, 8], ["#2b1a0d", 5, 22, 4, 4],
    // What is in it already: a cushion, a cake, something with a bow
    ["#2b1a0d", 9, 0, 11, 8], ["#7fb4d9", 11, 2, 7, 6], ["#2b1a0d", 20, 1, 12, 7], ["#f4ead0", 22, 3, 8, 5], ["#d85a7a", 24, 1, 4, 3],
  ]);
}

/** The Host: a round face, both arms open, and a table with far too much on it. */
function paintHost(context) {
  rects(context, [
    // Arms wide open, body, apron
    ["#2b1a0d", 12, 26, 78, 12], ["#7aa348", 14, 28, 74, 8], ["#2b1a0d", 8, 24, 10, 13], ["#e8b48a", 10, 26, 6, 9], ["#2b1a0d", 84, 24, 10, 13], ["#e8b48a", 86, 26, 6, 9],
    ["#2b1a0d", 30, 25, 42, 36], ["#7aa348", 32, 27, 38, 34], ["#fbf4e2", 39, 30, 24, 30], ["#d8cba8", 39, 30, 24, 2],
    // Face, cheeks, a smile, a cook's hat
    ["#2b1a0d", 37, 9, 28, 20], ["#e8b48a", 39, 11, 24, 16], ["#2b1a0d", 44, 16, 3, 3], ["#2b1a0d", 55, 16, 3, 3], ["#e0806a", 41, 20, 4, 3], ["#e0806a", 57, 20, 4, 3], ["#2b1a0d", 47, 22, 8, 2], ["#ffffff", 48, 22, 6, 1],
    ["#2b1a0d", 38, 0, 26, 12], ["#fbf4e2", 40, 2, 22, 8], ["#d8cba8", 40, 8, 22, 2],
    // The table and its cloth
    ["#2b1a0d", 0, 50, 102, 34], ["#fbf4e2", 3, 53, 96, 12], ["#e6dabb", 3, 63, 96, 2], ["#8a5a31", 3, 66, 96, 15],
    // A cake, a pie, a teapot, buns
    ["#2b1a0d", 8, 38, 20, 14], ["#f3c0d0", 10, 40, 16, 5], ["#c98a4a", 10, 45, 16, 6], ["#d43f4f", 16, 36, 4, 4],
    ["#2b1a0d", 34, 44, 18, 8], ["#dba14e", 36, 46, 14, 5], ["#f2cf87", 38, 46, 10, 2],
    ["#2b1a0d", 60, 40, 15, 12], ["#7fb4d9", 62, 42, 11, 9], ["#2b1a0d", 75, 42, 5, 4], ["#2b1a0d", 65, 38, 5, 3],
    ["#2b1a0d", 84, 44, 13, 8], ["#e2a65a", 86, 46, 4, 5], ["#e2a65a", 91, 46, 4, 5],
  ]);
  for (let x = 10; x < 98; x += 16) rects(context, [["#d43f4f", x, 57, 6, 3]]);
}

/** Two chairs, one upside down on the other. There are always more of them. */
function paintChairs(context) {
  rects(context, [
    ["#2b1a0d", 4, 26, 5, 34], ["#a8713f", 5, 28, 3, 30], ["#2b1a0d", 4, 40, 34, 7], ["#c98d52", 6, 42, 30, 3], ["#2b1a0d", 33, 44, 5, 16], ["#a8713f", 34, 46, 3, 12], ["#2b1a0d", 4, 28, 5, 4],
    ["#2b1a0d", 6, 33, 34, 7], ["#c98d52", 8, 35, 30, 3], ["#2b1a0d", 8, 12, 5, 23], ["#a8713f", 9, 14, 3, 20], ["#2b1a0d", 34, 4, 5, 31], ["#a8713f", 35, 6, 3, 28], ["#2b1a0d", 24, 6, 13, 5], ["#c98d52", 26, 7, 10, 3], ["#2b1a0d", 24, 16, 13, 5], ["#c98d52", 26, 17, 10, 3],
  ]);
}

/**
 * The Salt Roads, Quest 22: some roads pay, so go through all of them again and again until
 * nothing falls any more, or until it is certain that it never will stop. Rules live in
 * puzzles/generousRoad.js; this draws them and reads the keys.
 */
export class GenerousRoadQuest extends TownsQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    super.createOwn();
    const { scene } = this;
    ensureTexture(scene, "road-ticket", 58, 50, paintTicket(false));
    ensureTexture(scene, "gift-ticket", 58, 50, paintTicket(true));
    ensureTexture(scene, "price-fell", 16, 16, paintFell);
    ensureTexture(scene, "wheelbarrow", 48, 32, paintBarrow);
    ensureTexture(scene, "generous-host", 102, 84, paintHost);
    ensureTexture(scene, "spare-chairs", 44, 62, paintChairs);
    this.boat.setTexture("wheelbarrow").setScale(0.9);

    const { x, y } = this.objects.find((o) => o.name === "host");
    this.host = { x: x + 10, y: y + 14 };
    scene.add.image(x, y, "generous-host").setOrigin(0.5, 1).setDepth(y);
    this.addBlock(x, y - 16, 98, 26);
    for (const chairs of this.objects.filter((o) => o.name === "chairs")) {
      scene.add.image(chairs.x, chairs.y, "spare-chairs").setOrigin(0.5, 1).setDepth(chairs.y);
      this.addBlock(chairs.x, chairs.y - 8, 36, 14);
    }
    this.chatLine = 0;
  }

  open(isAlreadyOpen) {
    super.open();
    this.scene.openGate("generous", isAlreadyOpen);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, round, isles, roads, turn, prices, circle } = this.state;
    const title = `BOARD ${stage + 1} OF ${STAGE_COUNT}     ${isles.length} TOWNS     ROUND ${round}`;
    if (phase === "lost") return [title, "...", ""];
    if (phase === "done") {
      if (!circle) return [title, "Every price is right", "Nothing fell in a whole round"];
      return [title, "A circle that pays for ever", [...circle, circle[0]].map((town) => isles[town].name).join(" - ")];
    }
    if (phase === "between") return [title, `Round ${round} is over`, "[R] Go round again   [F] The board is finished   [C] It pays for ever   [Q] Leave"];

    const { from, to } = roads[turn];
    const way = offerOf(this.state) === null ? `Nobody has got to ${isles[from].name} yet` : `From ${isles[from].name} it is ${sumOf(this.state)}`;
    const known = prices[to] === null ? "has no price" : `stands at ${prices[to]}`;
    return [title, `${way}. ${isles[to].name} ${known}`, "[W] It is cheaper this way   [S] It is not   [Q] Leave"];
  }

  /** In the storm: the two ends of the road. */
  isInSight(i) {
    return i === this.state.at || i === this.state.picked;
  }

  drawBridges(isFoggy) {
    const { roads, turn, way, phase } = this.state;
    roads.forEach((road, i) => {
      if (isFoggy && i !== turn) return;
      const [from, to] = [this.placeOf(road.from), this.placeOf(road.to)];
      const isOnWay = phase === "done" && way.some(([a, b]) => a === road.from && b === road.to);
      let style = road.price < 0 ? GIFT : ROAD;
      if (isOnWay) style = CHEAPEST_WAY;
      if (this.isActive && i === turn) this.planks.lineStyle(21, 0x7ff4ff).lineBetween(from.x, from.y, to.x, to.y);
      this.drawRoad(from, to, style);
      this.drawOneWayCoin(from, to, road.price);
    });
  }

  drawOnIsle(i, x, y) {
    const { prices, phase, circle } = this.state;
    // Once a circle pays for ever, no price means anything
    if (this.isActive && prices[i] !== null && !circle) this.drawPrice(x + 34, y - 20, prices[i], phase === "done");
  }

  /** A ticket for each road, in the order they are asked. */
  drawQuay() {
    const { roads, isles, turn, fell, phase } = this.state;
    if (phase === "done") return;
    roads.forEach(({ from, to, price }, i) => {
      const x = TICKETS.x + i * TICKETS.step;
      const ticket = this.addDrawing(x, TICKETS.y, price < 0 ? "gift-ticket" : "road-ticket");
      if (i < turn) ticket.setTint(0xcdc3ae);
      this.drawLabel(x, TICKETS.y - 13, isles[from].name);
      this.drawLabel(x, TICKETS.y + 15, isles[to].name);
      if (fell.includes(i)) this.addDrawing(x + 25, TICKETS.y - 22, "price-fell").setDepth(7);
      if (i === turn) this.marks.lineStyle(3, 0x1f9bb0).strokeRect(x - 31, TICKETS.y - 27, 62, 54);
    });
  }

  /** The wheelbarrow rolls along behind the hero's questions and never holds them up. */
  placeBoat() {
    const { boat, scene } = this;
    const { x, y } = this.placeOf(this.state.at);
    const spot = { x: x - 38, y: y + 14 };
    scene.tweens.killTweensOf(boat);
    if (boat.visible && this.isActive) {
      boat.setFlipX(spot.x > boat.x);
      scene.tweens.add({ targets: boat, ...spot, duration: TROT_MS, ease: "Sine.easeOut" });
    } else boat.setPosition(spot.x, spot.y);
    boat.setVisible(this.isActive);
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    switch (key) {
      case "w": return { after: write(state), sound: "coin" };
      case "s": return { after: leave(state), sound: "wheel" };
      case "r": return { after: goRound(state) };
      case "f": return { after: finish(state) };
      case "c": return { after: callCircle(state) };
      default: return null;
    }
  }

  sail(after) {
    this.show(after, after.fell.length > this.state.fell.length ? "coin" : "wheel");
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    if (this.isNear(feetX, feetY, this.host)) {
      this.offer("[E] Talk to the Host", () => this.scene.startDialogue(this.isSolved ? lines.HOST_AFTER : lines.HOST[this.chatLine++ % lines.HOST.length]));
    }
    return false;
  }
}
