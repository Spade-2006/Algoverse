import Phaser from "phaser";
import saltMapJson from "../../../../assets/maps/salt-roads/maps/salt-roads.json";
import tilesetSalt from "../../../../assets/maps/salt-roads/tilesets/salt.png";
import tilesetDesert from "../../../../assets/maps/plains-of-origins/tilesets/Desert/8. Desert.webp";
import { audio } from "../audio/audioManager";
import { groundFrom } from "../audio/footsteps";
import { rects } from "../quests/islesQuest";
import { ensurePuff, ensureTexture } from "../quests/regionQuest";
import { ARRIVAL, GATES, HOUSE } from "../quests/saltDialogue";
import { CARD } from "../quests/waterDialogue";
import { TollGatesQuest } from "../quests/tollGatesQuest";
import { GenerousRoadQuest } from "../quests/generousRoadQuest";
import { TableOfTownsQuest } from "../quests/tableOfTownsQuest";
import { LastRoundQuest } from "../quests/lastRoundQuest";
import { RegionScene } from "./regionScene";

const ISLES_GATE = { x: 2432, y: 130 };
const HOUSE_SIZE = { width: 336, height: 212 };
const POLE = 104;

/** An inn of dried mud, with blue doors and one window where somebody forgot the light. */
function paintHouse(context) {
  const { width, height } = HOUSE_SIZE;
  const wall = (x, y, w, h) => rects(context, [
    ["#3a2210", x - 3, y - 3, w + 6, h + 3], ["#dba765", x, y, w, h], ["#eec48a", x, y, w, 7], ["#c48d4e", x + w - 12, y + 7, 12, h - 7], ["#b67f43", x, y + h - 9, w, 9],
  ]);
  wall(92, 14, 152, 76);
  wall(18, 76, width - 36, height - 80);
  // Bricks where the mud came off
  for (const [x, y] of [[40, 128], [54, 134], [262, 104], [276, 110], [118, 48], [214, 60], [292, 168], [34, 176]]) rects(context, [["#a86f3a", x, y, 12, 5], ["#b9804a", x + 1, y, 10, 2]]);
  // The ends of the beams that carry the roofs
  for (let x = 104; x < 236; x += 18) rects(context, [["#3a2210", x, 27, 8, 8], ["#7a4e2b", x + 1, 28, 6, 6]]);
  for (let x = 32; x < width - 34; x += 21) rects(context, [["#3a2210", x, 90, 9, 9], ["#7a4e2b", x + 1, 91, 7, 7]]);
  const windowAt = (x, y, isLit) => rects(context, [
    ["#3a2210", x - 3, y - 3, 34, 32], [isLit ? "#ffd97a" : "#3b2f38", x, y, 28, 26], [isLit ? "#fff0b8" : "#54454f", x + 3, y + 3, 9, 8],
    ["#3a2210", x + 13, y, 3, 26], ["#2f6f8f", x - 12, y - 3, 10, 32], ["#5fa8c8", x - 11, y - 1, 3, 28], ["#2f6f8f", x + 30, y - 3, 10, 32], ["#5fa8c8", x + 31, y - 1, 3, 28],
  ]);
  windowAt(126, 46, false);
  windowAt(182, 46, true);
  windowAt(58, 120, false);
  windowAt(250, 120, false);
  // The door
  rects(context, [
    ["#3a2210", 144, 122, 48, 86], ["#2f6f8f", 148, 126, 40, 82], ["#5fa8c8", 148, 126, 40, 4], ["#235670", 166, 130, 3, 78], ["#235670", 148, 164, 40, 3],
    ["#e8c65a", 180, 170, 4, 5], ["#b67f43", 138, 204, 60, 8],
  ]);
  // The sign: a bed
  rects(context, [
    ["#3a2210", 204, 112, 40, 4], ["#3a2210", 210, 116, 2, 6], ["#3a2210", 236, 116, 2, 6], ["#3a2210", 204, 122, 40, 24], ["#f4ead0", 206, 124, 36, 20],
    ["#7a4e2b", 210, 129, 3, 12], ["#7a4e2b", 213, 136, 25, 3], ["#7a4e2b", 235, 134, 3, 7], ["#b03a2e", 220, 132, 17, 4], ["#d8caa4", 213, 131, 7, 5],
  ]);
}

/** A lamp on a post, one for each town whose road is open again. */
const paintLamp = (isLit) => (context) => rects(context, [
  ["#2b1a0d", 11, 26, 6, 42], ["#7a4e2b", 12, 26, 4, 40], ["#2b1a0d", 6, 64, 16, 6], ["#8b8f98", 8, 64, 12, 4],
  ["#2b1a0d", 4, 4, 20, 24], [isLit ? "#ffd35a" : "#4a4550", 7, 8, 14, 16], [isLit ? "#fff6cf" : "#615a68", 10, 11, 7, 9], ["#2b1a0d", 9, 0, 10, 5], ["#5b616e", 5, 4, 18, 3],
]);

function paintPole(context) {
  rects(context, [["#1c120a", 0, 0, 14, POLE]]);
  for (let y = 0, i = 0; y < POLE - 4; y += 13, i++) rects(context, [[i % 2 ? "#f4ead0" : "#b03a2e", 2, y + 2, 10, 13]]);
  rects(context, [["#1c120a", 0, POLE - 3, 14, 3]]);
}

function paintPost(context) {
  rects(context, [["#1c120a", 0, 6, 22, 40], ["#6b4322", 3, 9, 16, 34], ["#8d5b30", 3, 9, 5, 34], ["#1c120a", 4, 0, 14, 10], ["#e8c65a", 6, 2, 10, 6]]);
}

function paintGateSign(context) {
  rects(context, [["#1c120a", 0, 0, 50, 34], ["#b57d49", 3, 3, 44, 28], ["#d39c62", 3, 3, 44, 3], ["#3a2210", 9, 10, 32, 3], ["#3a2210", 9, 16, 26, 3], ["#3a2210", 9, 22, 30, 3]]);
}

/** Salt, raked together by somebody who went home. */
function paintSaltHeap(context) {
  const cone = (color, x, y, w, h) => {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + w / 2, y + h);
    context.lineTo(x - w / 2, y + h);
    context.fill();
  };
  context.fillStyle = "rgba(90, 80, 60, 0.25)";
  context.beginPath();
  context.ellipse(38, 46, 36, 8, 0, 0, Math.PI * 2);
  context.fill();
  cone("#b9b2a0", 36, 2, 64, 44);
  cone("#ffffff", 34, 4, 56, 41);
  cone("#d9d4c6", 46, 14, 30, 31);
}

/** A boat that waited for the sea to come back. */
function paintOldBoat(context) {
  const shape = (color, points) => {
    context.fillStyle = color;
    context.beginPath();
    points.forEach(([x, y], i) => context[i ? "lineTo" : "moveTo"](x, y));
    context.closePath();
    context.fill();
  };
  shape("rgba(90, 80, 60, 0.25)", [[4, 58], [120, 58], [108, 68], [18, 68]]);
  shape("#2b1a0d", [[0, 26], [128, 18], [108, 62], [24, 62]]);
  shape("#7a5a3c", [[6, 30], [121, 23], [104, 58], [27, 58]]);
  shape("#2b1a0d", [[10, 30], [118, 23], [106, 34], [22, 38]]);
  rects(context, [["#5c4028", 26, 46, 78, 3], ["#2b1a0d", 58, 0, 5, 32], ["#8a6a48", 59, 0, 3, 32], ["#2b1a0d", 78, 44, 14, 12]]);
}

function paintAnchor(context) {
  context.strokeStyle = "#3b3f48";
  context.lineWidth = 6;
  context.beginPath();
  context.arc(24, 28, 17, 0.2, Math.PI - 0.2);
  context.moveTo(24, 10);
  context.lineTo(24, 46);
  context.moveTo(13, 18);
  context.lineTo(35, 18);
  context.stroke();
  context.lineWidth = 3;
  context.beginPath();
  context.arc(24, 6, 4, 0, Math.PI * 2);
  context.stroke();
  rects(context, [["#a0643a", 22, 24, 4, 6], ["#a0643a", 12, 40, 5, 3]]);
}

const PAN_THINGS = { heap: ["salt-heap", 76, 56, paintSaltHeap], boat: ["old-boat", 128, 70, paintOldBoat], anchor: ["old-anchor", 48, 52, paintAnchor] };

/**
 * The Salt Roads: the floor of a sea that has gone, and four towns above it. The crust in the
 * pans is too thin to walk on, so there is one road to each town, with a toll gate across it. A
 * gate opens when the quest before it is solved, and a lamp is lit at the Resting House.
 */
export default class SaltRoadsScene extends RegionScene {
  constructor() {
    super("SaltRoadsScene", "salt");
  }

  preload() {
    this.preloadShared();
    this.loadImage("ts-desert", tilesetDesert);
    this.loadImage("ts-salt", tilesetSalt);
    if (!this.cache.tilemap.exists("salt-roads")) {
      this.cache.tilemap.add("salt-roads", { format: Phaser.Tilemaps.Formats.TILED_JSON, data: saltMapJson });
    }
  }

  create() {
    this.fadeInScene();
    this.hasArrived = !!this.initSaveData?.progression?.saltDiscovered;
    this.createHeroTextures();

    const map = this.make.tilemap({ key: "salt-roads" });
    const tiles = [["8. Desert", "ts-desert"], ["salt", "ts-salt"]].map(([name, key]) => map.addTilesetImage(name, key));
    const [, roads] = ["Ground", "Roads", "Rim"].map((name) => map.createLayer(name, tiles, 0, 0));
    this.groundAt = groundFrom("sand", [[roads, "dirt"]]);
    const deep = map.createLayer("Deep", tiles, 0, 0).setCollisionByExclusion([-1, 0]).setVisible(false);

    const { objects } = map.getObjectLayer("Salt");
    const find = (name) => objects.find((o) => o.name === name);
    this.spawnHero(map, find("player_spawn"));
    this.physics.add.collider(this.player, deep);

    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    objects.filter((o) => o.name === "pan").forEach(({ type, x, y }) => {
      const [texture, width, height, paint] = PAN_THINGS[type];
      ensureTexture(this, texture, width, height, paint);
      this.add.image(x, y, texture).setDepth(1);
    });
    this.createHouse(find("resting_house"));
    this.createLamps(objects.filter((o) => o.name === "lamp"));
    this.createGates(objects.filter((o) => o.name.startsWith("gate_")));
    this.roadHome = find("road_home");

    this.createDialogueUI();
    this.createControls();
    this.createQuests(map, [TollGatesQuest, GenerousRoadQuest, TableOfTownsQuest, LastRoundQuest]);
    this.lightLamps(false);
    this.startCamera(map);
    this.listenForTrials();
    this.triggerAutosave();

    if (!this.hasArrived) {
      this.showTitleCard("THE SALT ROADS", "one coin each");
      this.time.delayedCall(3800, () => this.greet(ARRIVAL));
    }
  }

  init(data) {
    super.init(data);
    this.closeCard = null;
    this.isInterlude = false; // while the end of the chapter is on the screen
  }

  /** Up the mountain, and in the end back to the door. */
  wayOn() {
    return this.isInterlude ? null : this.quests.at(-1).wayOn();
  }

  // ─── The Resting House ─────────────────────────────────────────────────────
  createHouse({ x, y }) {
    const { width, height } = HOUSE_SIZE;
    ensureTexture(this, "resting-house", width, height, paintHouse);
    this.house = this.add.image(x, y, "resting-house").setOrigin(0.5, 1).setDepth(y - 6);
    this.addBlock(x, y - 40, width - 30, 70);
    this.knocks = 0;
  }

  createLamps(objects) {
    ensureTexture(this, "salt-lamp-off", 28, 70, paintLamp(false));
    ensureTexture(this, "salt-lamp-on", 28, 70, paintLamp(true));
    this.lamps = objects.map(({ x, y }) => {
      this.addBlock(x, y - 6, 16, 12);
      return this.add.image(x, y, "salt-lamp-off").setOrigin(0.5, 1).setDepth(y);
    });
    this.lampsLit = 0;
  }

  /** One lamp for each solved quest. */
  lightLamps(isWatched) {
    const solved = this.quests.filter((quest) => quest.isSolved).length;
    for (; this.lampsLit < solved; this.lampsLit++) {
      const lamp = this.lamps[this.lampsLit].setTexture("salt-lamp-on");
      ensurePuff(this, "lamp-glow", "rgba(255, 214, 110, 0.75)", "rgba(255, 190, 80, 0)");
      const glow = this.add.image(lamp.x, lamp.y - 54, "lamp-glow").setDepth(lamp.y + 1).setScale(1.5).setAlpha(0.7);
      this.tweens.add({ targets: glow, alpha: 0.45, duration: 1300 + this.lampsLit * 170, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      if (isWatched) this.tweens.add({ targets: glow, scale: { from: 0.1, to: 1.5 }, duration: 900 });
    }
  }

  /** The house is tall enough to hide the hero, so it fades while they are behind it. */
  fadeHouse(feetX, feetY) {
    const { x, y, alpha } = this.house;
    const isBehind = Math.abs(feetX - x) < HOUSE_SIZE.width / 2 + 10 && feetY < y - 70 && feetY > y - HOUSE_SIZE.height - 10;
    this.house.setAlpha(Phaser.Math.Linear(alpha, isBehind ? 0.4 : 1, 0.12));
  }

  // ─── Toll gates ────────────────────────────────────────────────────────────
  createGates(objects) {
    ensureTexture(this, "toll-pole", 14, POLE, paintPole);
    ensureTexture(this, "toll-post", 22, 46, paintPost);
    ensureTexture(this, "toll-sign", 50, 34, paintGateSign);
    this.gates = objects.map(({ name, x, y }) => {
      const [top, bottom] = [y - 44, y + 60];
      for (const end of [top, bottom]) {
        this.add.image(x, end, "toll-post").setOrigin(0.5, 0.9).setDepth(end);
        this.addBlock(x, end - 6, 20, 12);
      }
      return {
        path: name.replace("gate_", ""), x, y,
        pole: this.add.image(x, top - 14, "toll-pole").setOrigin(0.5, 0).setDepth(bottom - 1),
        sign: this.add.image(x, y - 6, "toll-sign").setDepth(bottom),
        block: this.addBlock(x, y, 26, 128),
      };
    });
  }

  // ─── The end of the chapter ────────────────────────────────────────────────
  /** A black screen with a promise on it. It stays until [E] is pressed. */
  showCard(onClose) {
    const { width, height } = this.scale;
    const black = this.add.rectangle(width / 2, height / 2, width * 3, height * 3, 0x05060a).setScrollFactor(0).setDepth(2900).setAlpha(0);
    const write = (y, text, size, color) => this.add.text(width / 2, height / 2 + y, text, { fontFamily: '"Pixelify Sans", monospace', fontSize: size, color, align: "center" })
      .setOrigin(0.5).setScrollFactor(0).setDepth(2901).setAlpha(0);
    const parts = [write(-70, CARD.title, "48px", "#ffd97a"), write(0, CARD.lines[0], "20px", "#f0e6cc"), write(34, CARD.lines[1], "17px", "#8f97a8")];
    this.isInterlude = true;
    this.tweens.add({ targets: black, alpha: 1, duration: 1400 });
    parts.forEach((part, i) => this.tweens.add({ targets: part, alpha: 1, duration: 900, delay: 1700 + i * 1100 }));
    this.time.delayedCall(4600, () => {
      this.closeCard = () => {
        this.closeCard = null;
        this.tweens.add({ targets: [black, ...parts], alpha: 0, duration: 900, onComplete: () => {
          [black, ...parts].forEach((part) => part.destroy());
          this.isInterlude = false;
          onClose();
        } });
      };
    });
  }

  /** Lifts a gate. A quest calls this when its turn has come. */
  openGate(path, isAlreadyOpen) {
    const gate = this.gates.find((other) => other.path === path);
    if (!gate) return;
    this.gates = this.gates.filter((other) => other !== gate);
    gate.block.destroy();
    gate.sign.destroy();
    if (isAlreadyOpen) gate.pole.setAngle(-90);
    else {
      this.tweens.add({ targets: gate.pole, angle: -90, duration: 1200, ease: "Bounce.easeOut" });
      audio.sfx("gate");
    }
  }

  getProgress() {
    return { ...super.getProgress(), saltDiscovered: this.hasArrived };
  }

  update() {
    if (!this.player || this.updateDialogue()) return;
    if (this.isInterlude) {
      this.stopPlayer();
      if (this.closeCard) this.offer(CARD.prompt, this.closeCard);
      return;
    }
    const { center, bottom } = this.player.body;
    const isNear = ({ x, y }, distance) => Phaser.Math.Distance.Between(center.x, bottom, x, y) < distance;

    this.lightLamps(true);
    this.fadeHouse(center.x, bottom);
    this.promptTextUI.setVisible(false);
    if (isNear(this.roadHome, 50)) this.offer("[E] Down to the Paper Isles", () => this.travelTo("PaperIslesScene", ISLES_GATE.x, ISLES_GATE.y));
    if (isNear(this.house, 84)) this.offer("[E] Knock", () => this.startDialogue(HOUSE[this.knocks++ % HOUSE.length]));
    const gate = this.gates.find((other) => isNear(other, 90));
    if (gate) this.offer("[E] Read the sign", () => this.startDialogue(GATES[gate.path]));

    if (this.updateQuests(center.x, bottom)) this.stopPlayer();
    else if (!this.isDialogueActive && !this.isTransitioning) this.moveHero();
  }
}
