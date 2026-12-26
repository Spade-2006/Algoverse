import Phaser from "phaser";
import islesMapJson from "../../../../assets/maps/paper-isles/maps/paper-isles.json";
import tilesetShore from "../../../../assets/maps/paper-isles/tilesets/shore.png";
import tilesetDesert from "../../../../assets/maps/plains-of-origins/tilesets/Desert/8. Desert.webp";
import tilesetGrass from "../../../../assets/maps/plains-of-origins/tilesets/Grass/1. Grass and dirt.webp";
import tilesetWater from "../../../../assets/maps/plains-of-origins/tilesets/Water/2. Water.webp";
import { audio } from "../audio/audioManager";
import { groundFrom } from "../audio/footsteps";
import { AfterYousQuest } from "../quests/afterYousQuest";
import { ARRIVAL, GAPS } from "../quests/islesDialogue";
import { FirstRoundQuest } from "../quests/firstRoundQuest";
import { LeastRopeQuest } from "../quests/leastRopeQuest";
import { LooseIslesQuest } from "../quests/looseIslesQuest";
import { PostmastersQuest } from "../quests/postmastersQuest";
import { ensureTexture } from "../quests/regionQuest";
import { growEdges } from "../atmosphere";
import { RegionScene } from "./regionScene";

const ARBOR_ROAD = { x: 1250, y: 190 };
const OFFICE = { width: 368, height: 196 };
const HEAP = { width: 150, height: 92 };

const rects = (context, list) => {
  for (const [color, x, y, width, height] of list) {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  }
};

/** One letter, lying at any angle. */
function paintLetterAt(context, x, y, angle, i) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  rects(context, [["#3a2a18", -13, -9, 26, 18], [["#ece0c2", "#d8caa4", "#f4ead0"][i % 3], -11, -7, 22, 14], ["#b9a981", -11, -7, 22, 2], ["#a23b2e", -2, -2, 5, 5]]);
  context.restore();
}

/** Letters nobody could deliver, as high as a person. */
function paintHeap(context) {
  const { width, height } = HEAP;
  context.fillStyle = "#6b5a3c";
  context.beginPath();
  context.ellipse(width / 2, height - 10, width / 2 - 14, height - 28, 0, Math.PI, Math.PI * 2);
  context.fill();
  for (let i = 0; i < 64; i++) {
    const level = ((i * 41) % 64) / 64;
    const half = (width / 2 - 18) * Math.sqrt(1 - level);
    paintLetterAt(context, width / 2 + (((i * 73) % 100) / 50 - 1) * half, height - 13 - level * (height - 30), (((i * 37) % 100) / 100 - 0.5) * 2.4, i);
  }
}

/** A wall of pigeonholes under a striped roof, with a counter in front. */
function paintOffice(context) {
  const { width, height } = OFFICE;
  rects(context, [["#2b1a0d", 8, 40, width - 16, height - 44], ["#7a4e2b", 12, 44, width - 24, height - 52]]);
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 13; column++) {
      const x = 20 + column * 25.4;
      const y = 62 + row * 21;
      rects(context, [["#a06c3e", x - 2, y - 2, 24, 20], ["#26170b", x, y, 20, 16]]);
      const letters = (column * 7 + row * 5) % 4;
      for (let i = 0; i < letters; i++) rects(context, [[["#ece0c2", "#c9ba92", "#dfb0a4"][(i + column) % 3], x + 2, y + 13 - i * 4, 16, 3]]);
    }
  }
  // The counter
  rects(context, [["#2b1a0d", 0, height - 46, width, 46], ["#8a5a31", 4, height - 42, width - 8, 38], ["#b57d49", 4, height - 42, width - 8, 7]]);
  for (let x = 28; x < width - 10; x += 34) rects(context, [["#6b4322", x, height - 32, 3, 26]]);
  rects(context, [["#d9b45a", 60, height - 54, 14, 10], ["#8d7330", 64, height - 58, 6, 4], ["#ece0c2", 250, height - 48, 26, 6], ["#d8caa4", 254, height - 53, 24, 5]]);
  // The roof
  for (let i = 0; i < 12; i++) {
    const x = (i * width) / 12;
    const color = i % 2 ? "#e9dfc6" : "#3f6fa8";
    rects(context, [[color, x, 14, width / 12 + 1, 30], [i % 2 ? "#c9bb98" : "#2d5080", x, 36, width / 12 + 1, 8]]);
    context.fillStyle = i % 2 ? "#c9bb98" : "#2d5080";
    context.beginPath();
    context.arc(x + width / 24, 44, width / 24, 0, Math.PI);
    context.fill();
  }
  rects(context, [["#2b1a0d", 0, 10, width, 4], ["#1d2f4a", 0, 14, width, 3]]);
  // The sign: a letter with a red seal
  const middle = width / 2;
  rects(context, [["#2b1a0d", middle - 34, 0, 68, 44], ["#f4ead0", middle - 30, 4, 60, 36]]);
  context.strokeStyle = "#a8966a";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(middle - 29, 6);
  context.lineTo(middle, 24);
  context.lineTo(middle + 29, 6);
  context.stroke();
  rects(context, [["#a23b2e", middle - 6, 18, 12, 12], ["#c9574a", middle - 4, 20, 5, 5]]);
}

function paintLily(context) {
  const leaf = (color, x, y, radius, turn) => {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(x, y);
    context.ellipse(x, y, radius, radius * 0.7, 0, turn, turn + 5.7);
    context.fill();
  };
  leaf("#1d4d1a", 18, 18, 16, 0.2);
  leaf("#5f9a2b", 18, 16, 15, 0.2);
  leaf("#1d4d1a", 42, 24, 11, 2.2);
  leaf("#74ad38", 42, 22, 10, 2.2);
  rects(context, [["#f2b7d0", 24, 6, 6, 6], ["#fff0f6", 26, 4, 3, 4]]);
}

/**
 * The Paper Isles: a lake where the old kingdom sorted its post. The office in the
 * middle is buried in letters, and each solved quest delivers one of its five heaps.
 * A bridge is missing on the way to every other quest, until the one before is solved. The
 * last one leads to the foot of the Salt Roads, and is built when the story here is over.
 */
export default class PaperIslesScene extends RegionScene {
  constructor() {
    super("PaperIslesScene", "isles");
  }

  preload() {
    this.preloadShared();
    this.loadImage("ts-grass", tilesetGrass);
    this.loadImage("ts-water", tilesetWater);
    this.loadImage("ts-shore", tilesetShore);
    this.loadImage("ts-desert", tilesetDesert);
    if (!this.cache.tilemap.exists("paper-isles")) {
      this.cache.tilemap.add("paper-isles", { format: Phaser.Tilemaps.Formats.TILED_JSON, data: islesMapJson });
    }
  }

  create() {
    this.fadeInScene();
    this.hasArrived = !!this.initSaveData?.progression?.islesDiscovered;
    this.createHeroTextures();

    const map = this.make.tilemap({ key: "paper-isles" });
    const tiles = [["1. Grass and dirt", "ts-grass"], ["2. Water", "ts-water"], ["shore", "ts-shore"]].map(([name, key]) => map.addTilesetImage(name, key));
    const [, paths] = ["Ground", "Paths", "Shore"].map((name) => map.createLayer(name, tiles, 0, 0));
    this.bridges = map.createLayer("Bridges", tiles, 0, 0);
    this.groundAt = groundFrom("grass", [[this.bridges, "wood"], [paths, "dirt"]]);
    const deep = map.createLayer("Deep", tiles, 0, 0).setCollisionByExclusion([-1, 0]).setVisible(false);
    growEdges(this, map, (x, y) => (paths.getTileAt(x, y)?.index ?? 0) > 0, { name: "path-edges", grass: { sheet: "ts-grass", x: 37 * 32, y: 4 * 32 }, bank: "#4a3018" });
    this.atmosphere.addWater((x, y) => (deep.getTileAt(x, y)?.index ?? 0) > 0);

    const { objects } = map.getObjectLayer("Isles");
    const find = (name) => objects.find((o) => o.name === name);
    this.spawnHero(map, find("player_spawn"));
    this.physics.add.collider(this.player, deep);

    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.createFloating(objects.filter((o) => o.name === "float"));
    this.createOffice(find("office"));
    this.createHeaps(objects.filter((o) => o.name === "heap"));
    this.createGaps(objects.filter((o) => o.name.startsWith("gap_")));
    this.roadHome = find("road_home");

    this.createDialogueUI();
    this.createControls();
    this.createQuests(map, [FirstRoundQuest, PostmastersQuest, AfterYousQuest, LooseIslesQuest, LeastRopeQuest]);
    this.clearHeaps(false);
    this.startCamera(map);
    this.listenForTrials();
    this.triggerAutosave();

    if (!this.hasArrived) {
      this.showTitleCard("THE PAPER ISLES", "ask next door");
      this.time.delayedCall(3800, () => this.greet(ARRIVAL));
    }
  }

  /** Lilies, and letters that came down in the water. All of them bob a little. */
  createFloating(objects) {
    ensureTexture(this, "lily", 56, 34, paintLily);
    ensureTexture(this, "wet-letter", 34, 28, (context) => paintLetterAt(context, 17, 14, 0.25, 0));
    objects.forEach(({ type, x, y }, i) => {
      const image = this.add.image(x, y, type === "lily" ? "lily" : "wet-letter").setDepth(1);
      this.tweens.add({ targets: image, y: y + 4, angle: i % 2 ? 4 : -4, duration: 1800 + (i % 5) * 260, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    });
  }

  // ─── The office ────────────────────────────────────────────────────────────
  createOffice({ x, y }) {
    ensureTexture(this, "sorting-office", OFFICE.width, OFFICE.height, paintOffice);
    this.office = this.add.image(x, y, "sorting-office").setOrigin(0.5, 1).setDepth(y - 6);
    this.addBlock(x, y - 34, OFFICE.width - 10, 60);
  }

  createHeaps(objects) {
    ensureTexture(this, "mail-heap", HEAP.width, HEAP.height, paintHeap);
    this.heaps = objects.map(({ x, y }) => ({
      image: this.add.image(x, y, "mail-heap").setOrigin(0.5, 1).setDepth(y - 6),
      block: this.addBlock(x, y - 20, HEAP.width - 40, 30),
    }));
    this.heapCount = objects.length;
  }

  /** One heap of letters is delivered for each solved quest. */
  clearHeaps(isWatched) {
    const left = this.heapCount - this.quests.filter((quest) => quest.isSolved).length;
    while (this.heaps.length > left) {
      const { image, block } = this.heaps.shift();
      block.destroy();
      if (isWatched) this.tweens.add({ targets: image, y: image.y - 60, alpha: 0, duration: 1400, onComplete: () => image.destroy() });
      else image.destroy();
    }
  }

  /** The office is tall enough to hide the hero, so it fades while they are behind it. */
  fadeOffice(feetX, feetY) {
    const { x, y, alpha } = this.office;
    const isBehind = Math.abs(feetX - x) < OFFICE.width / 2 + 10 && feetY < y - 40 && feetY > y - OFFICE.height - 10;
    this.office.setAlpha(Phaser.Math.Linear(alpha, isBehind ? 0.4 : 1, 0.12));
  }

  // ─── Missing bridges ───────────────────────────────────────────────────────
  createGaps(objects) {
    this.gaps = objects.map(({ name, type, x, y }) => {
      const [width, height] = type === "across" ? [96, 64] : [64, 96];
      return { path: name.replace("gap_", ""), type, x, y, width, height, block: this.addBlock(x, y, width, height) };
    });
  }

  /** Builds a missing bridge. A quest calls this when its turn has come. */
  buildBridge(path, isAlreadyBuilt) {
    const gap = this.gaps.find((other) => other.path === path);
    if (!gap) return;
    this.gaps = this.gaps.filter((other) => other !== gap);
    gap.block.destroy();
    const { type, x, y, width, height } = gap;
    const left = (x - width / 2) / 32;
    const top = (y - height / 2) / 32;
    // Every plank is the same as the one before the gap
    for (let row = top; row < top + height / 32; row++) {
      for (let column = left; column < left + width / 32; column++) {
        const model = type === "across" ? this.bridges.getTileAt(left - 1, row) : this.bridges.getTileAt(column, top - 1);
        if (model) this.bridges.putTileAt(model.index, column, row);
      }
    }
    if (!isAlreadyBuilt) audio.sfx("build");
  }

  wayOn() {
    return this.quests.at(-1).gate;
  }

  getProgress() {
    return { ...super.getProgress(), islesDiscovered: this.hasArrived };
  }

  update() {
    if (!this.player || this.updateDialogue()) return;
    const { center, bottom } = this.player.body;
    const isNear = ({ x, y }, distance) => Phaser.Math.Distance.Between(center.x, bottom, x, y) < distance;

    this.clearHeaps(true);
    this.fadeOffice(center.x, bottom);
    this.promptTextUI.setVisible(false);
    if (isNear(this.roadHome, 50)) this.offer("[E] Back to the Arbor", () => this.travelTo("VerdantArborScene", ARBOR_ROAD.x, ARBOR_ROAD.y));
    const gap = this.gaps.find((other) => isNear(other, 110));
    if (gap) this.offer("[E] Ask the Signpost", () => this.startDialogue(GAPS[gap.path]));

    if (this.updateQuests(center.x, bottom)) this.stopPlayer();
    else if (!this.isDialogueActive && !this.isTransitioning) this.moveHero();
  }
}
