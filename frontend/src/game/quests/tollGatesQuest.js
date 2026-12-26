import {
  STAGE_COUNT, closeTown, createRoads, explainMistake, goTo, look, priceOf, write,
} from "../puzzles/tollGates";
import { rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";
import * as lines from "./tollGatesDialogue";
import { CHEAPEST_WAY, ROAD, TownsQuest } from "./townsQuest";

const LIST = { x: 352, y: 1436, step: 66 };

const PLAN = {
  number: 21,
  unlocks: "graphDijkstraUnlocked",
  challengeId: "graph-dijkstra",
  choice: "tollGates",
  layer: "Toll Gates",
  grandmaster: "toll_grandmaster",
  view: { x: 544, y: 1232 },
  heroSpot: { x: 316, y: 1512 },
  region: { left: 64, right: 1000, top: 860, bottom: 1640 },
  music: "tolls",
  panelColor: 0xf2a65a,
  title: "THE TOLL GATES",
  subtitle: "no refunds",
  prompt: "[E] Take a parcel",
  lines,
  rules: { create: createRoads, stageCount: STAGE_COUNT, explain: explainMistake },
};

function paintTicket(context) {
  rects(context, [["#3a2210", 0, 0, 60, 42], ["#f7efd8", 2, 2, 56, 38], ["#e3cfa0", 2, 20, 56, 20], ["#b03a2e", 2, 2, 56, 3]]);
  for (let y = 6; y < 40; y += 8) rects(context, [["#3a2210", 0, y, 2, 4], ["#3a2210", 58, y, 2, 4]]);
}

function paintParcel(context) {
  rects(context, [["#2b1a0d", 0, 2, 30, 24], ["#c79a5a", 2, 4, 26, 20], ["#e2bb7c", 2, 4, 26, 4], ["#b03a2e", 13, 4, 4, 20], ["#b03a2e", 2, 13, 26, 3], ["#b03a2e", 9, 0, 5, 5], ["#b03a2e", 16, 0, 5, 5]]);
}

/** The Tollkeeper: a wide hat, a long coat, and a counter with a bell and a very large book. */
function paintTollkeeper(context) {
  rects(context, [
    // Coat and arms
    ["#2b1a0d", 34, 26, 32, 34], ["#4b5a78", 36, 28, 28, 32], ["#36425a", 57, 30, 7, 30], ["#e8c65a", 49, 33, 3, 3], ["#e8c65a", 49, 40, 3, 3],
    // Face, moustache, hat
    ["#2b1a0d", 39, 12, 22, 17], ["#d9a070", 41, 14, 18, 13], ["#2b1a0d", 44, 18, 3, 3], ["#2b1a0d", 53, 18, 3, 3], ["#e9e2d0", 43, 23, 14, 4],
    ["#2b1a0d", 26, 8, 48, 7], ["#c9a35a", 28, 9, 44, 4], ["#2b1a0d", 38, 0, 24, 10], ["#dcb96c", 40, 2, 20, 7], ["#a23b2e", 40, 7, 20, 2],
    // The counter
    ["#2b1a0d", 0, 46, 100, 36], ["#8a5a31", 3, 49, 94, 30], ["#b57d49", 3, 49, 94, 6],
    // Book and bell
    ["#2b1a0d", 38, 38, 36, 13], ["#f4ead0", 40, 40, 15, 9], ["#e2d3ac", 57, 40, 15, 9], ["#8a7a55", 42, 43, 10, 1], ["#8a7a55", 59, 43, 10, 1], ["#8a7a55", 42, 46, 8, 1],
    ["#2b1a0d", 12, 38, 14, 11], ["#e8c65a", 14, 40, 10, 7], ["#fff0b8", 15, 41, 3, 3], ["#2b1a0d", 17, 36, 4, 3],
  ]);
  for (let x = 16; x < 96; x += 18) rects(context, [["#6b4322", x, 58, 3, 20]]);
}

/**
 * The Salt Roads, Quest 21: find the cheapest way through the toll gates, by always settling the
 * cheapest town on the list and looking along its roads. Rules live in puzzles/tollGates.js;
 * this draws them and reads the keys.
 */
export class TollGatesQuest extends TownsQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    super.createOwn();
    const { scene } = this;
    ensureTexture(scene, "toll-ticket", 60, 42, paintTicket);
    ensureTexture(scene, "parcel", 30, 28, paintParcel);
    ensureTexture(scene, "tollkeeper", 100, 82, paintTollkeeper);

    const { x, y } = this.objects.find((o) => o.name === "tollkeeper");
    this.tollkeeper = { x: x + 10, y: y + 14 };
    scene.add.image(x, y, "tollkeeper").setOrigin(0.5, 1).setDepth(y);
    this.addBlock(x, y - 16, 96, 26);
    this.goat = scene.add.image(x + 92, y + 14, "goat").setOrigin(0.5, 1).setDepth(y + 14);
    this.chatLine = 0;
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, isles, goal, at, picked, prices, cameFrom, settled } = this.state;
    const title = `PARCEL ${stage + 1} OF ${STAGE_COUNT}     FOR ${isles[goal].name.toUpperCase()}`;
    if (phase === "lost") return [title, "...", ""];
    if (phase === "done") return [title, `${prices[goal]} coins to ${isles[goal].name}`, "There is no cheaper way"];
    if (phase === "choosing") {
      const main = picked === null ? "Where does the goat go next?" : `${isles[picked].name}, for ${prices[picked]}`;
      return [title, main, "[A] [D] Look at the list   [G] Go there   [Q] Leave"];
    }

    const help = "[A] [D] Look   [W] It is cheaper from here   [S] All written down   [Q] Leave";
    const here = at === 0 ? "The toll house" : isles[at].name;
    if (picked === null) return [title, `${here}, settled at ${prices[at]}`, help];
    const { name } = isles[picked];
    if (cameFrom[picked] === at) return [title, `${name} is on the list for ${prices[picked]}`, help];
    let known = "not on the list";
    if (settled[picked]) known = `settled at ${prices[picked]}`;
    else if (prices[picked] !== null) known = `${prices[picked]} on the list`;
    return [title, `From here ${prices[at]} + ${priceOf(this.state, at, picked)}. ${name}: ${known}`, help];
  }

  /** In the storm: this town and its neighbours, and whichever town on the list the hero is looking at. */
  isInSight(i) {
    return super.isInSight(i) || i === this.state.picked;
  }

  nameColor(i) {
    return i === this.state.goal ? "#ffe27a" : "#ffffff";
  }

  drawBridges(isFoggy) {
    const { roads, at, way, phase } = this.state;
    const isOnWay = ({ a, b }) => way.some((town, step) => (town === a && way[step + 1] === b) || (town === b && way[step + 1] === a));
    for (const road of roads) {
      if (isFoggy && road.a !== at && road.b !== at) continue;
      const [from, to] = [this.placeOf(road.a), this.placeOf(road.b)];
      this.drawRoad(from, to, phase === "done" && isOnWay(road) ? CHEAPEST_WAY : ROAD);
      this.drawCoin(from, to, road.price);
    }
  }

  drawOnIsle(i, x, y) {
    const { goal, prices, settled } = this.state;
    if (i === goal) this.addDrawing(x - 28, y - 24, "parcel");
    if (this.isActive && prices[i] !== null) this.drawPrice(x + 34, y - 20, prices[i], settled[i]);
  }

  /** The list: a ticket for each town with a price, in the order they were found. */
  drawQuay() {
    const { list, isles, prices, picked, phase } = this.state;
    if (phase === "done") return;
    if (list.length > 0) this.drawText(LIST.x - 52, LIST.y, "LIST", "12px", "#fff0c8");
    list.forEach((town, place) => {
      const x = LIST.x + place * LIST.step;
      this.addDrawing(x, LIST.y, "toll-ticket");
      this.drawLabel(x, LIST.y - 9, isles[town].name);
      this.drawLabel(x, LIST.y + 10, `${prices[town]}`);
      if (phase === "choosing" && town === picked) this.marks.lineStyle(3, 0x1f9bb0).strokeRect(x - 31, LIST.y - 22, 62, 44);
    });
  }

  placeBoat() {
    super.placeBoat();
    this.goat?.setVisible(!this.isActive);
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    switch (key) {
      case "a": case "arrowleft": return { after: look(state, -1) };
      case "d": case "arrowright": return { after: look(state, 1) };
      case "w": return { after: write(state), sound: "coin" };
      case "s": return { after: closeTown(state), sound: "stamp" };
      case "g": return { after: goTo(state) };
      default: return null;
    }
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    if (this.isNear(feetX, feetY, this.tollkeeper)) {
      this.offer("[E] Ask the Tollkeeper", () => this.scene.startDialogue(this.isSolved ? lines.TOLLKEEPER_AFTER : lines.TOLLKEEPER[this.chatLine++ % lines.TOLLKEEPER.length]));
    }
    return false;
  }
}
