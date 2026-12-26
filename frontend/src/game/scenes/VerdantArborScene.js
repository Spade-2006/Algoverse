import Phaser from "phaser";
import { groundFrom } from "../audio/footsteps";
import arborMapJson from "../../../../assets/maps/verdant-arbor/maps/verdant-arbor.json";
import tilesetGrass from "../../../../assets/maps/plains-of-origins/tilesets/Grass/1. Grass and dirt.webp";
import { ARRIVAL, BRAMBLES } from "../quests/arborDialogue";
import { PROPS, addProp } from "../quests/props";
import { ensureTexture } from "../quests/regionQuest";
import { LanternQuest } from "../quests/lanternQuest";
import { LettersQuest } from "../quests/lettersQuest";
import { NestingQuest } from "../quests/nestingQuest";
import { PathsQuest } from "../quests/pathsQuest";
import { RootMazeQuest } from "../quests/rootMazeQuest";
import { growEdges } from "../atmosphere";
import { RegionScene } from "./regionScene";

const FOREST_TINT = 0x6f8f6a; // the ground under the trees, where nobody can walk
const WELL_DOOR = { x: 3104, y: 365 };
const ISLES_LANDING = { x: 1440, y: 1880 };
// Letters that caught in the grass on their way north, from the foot of the signpost
const STRAY_LETTERS = [[36, -14, 0.3], [-34, 10, -0.5], [58, 14, -0.2], [12, 30, 0.7], [-62, -18, 0.2], [84, -20, -0.6], [-14, 58, -0.3], [46, 66, 0.4]];

const GREAT_TREE_SCALE = 2.6;
// Where the five main branches end, from the foot of the tree, before scaling
const BRANCHES = [[-52, -150], [66, -140], [-64, -96], [64, -92], [0, -178]];

/** A tangle of thorns, the same every time. */
function paintBrambles(context, width, height) {
  const strands = 34;
  const edge = 26; // keeps every strand whole, so that the tangle has no straight sides
  const centre = (i) => [
    edge + (width - edge * 2) * ((i * 37) % 100) / 100,
    edge + (height - edge * 2) * ((i * 61) % 100) / 100,
  ];
  context.fillStyle = "#16240f"; // the dark inside, so that it reads as a wall
  for (let i = 0; i < strands; i++) {
    context.beginPath();
    context.arc(...centre(i), 19, 0, Math.PI * 2);
    context.fill();
  }
  for (let i = 0; i < strands; i++) {
    const [x, y] = centre(i);
    context.strokeStyle = ["#6b4a2a", "#4a3a22", "#7d5a34", "#5f7030"][i % 4];
    context.lineWidth = 4;
    context.beginPath();
    context.arc(x, y, 8 + (i % 4) * 5, i, i + 3.6);
    context.stroke();
    context.fillStyle = "#c9b27a";
    for (let k = 0; k < 4; k++) {
      const angle = i + k * 0.9;
      const radius = 11 + (i % 4) * 4;
      context.fillRect(x + Math.cos(angle) * radius - 1, y + Math.sin(angle) * radius - 1, 3, 3);
    }
  }
}

/** The hole among the roots that leads down to the Well. */
function paintHole(context) {
  const oval = (color, rx, ry) => {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(48, 30, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  };
  oval("#3a2413", 46, 28);
  oval("#6b4526", 42, 24);
  oval("#1c140c", 34, 18);
  oval("#07060a", 28, 13);
}

/**
 * Verdant Arbor: a forest around the Great Tree, with five clearings. Each solved
 * quest brings one of its branches into leaf. Brambles close the other
 * clearings until the quest before is solved.
 */
export default class VerdantArborScene extends RegionScene {
  constructor() {
    super("VerdantArborScene", "arbor");
  }

  preload() {
    this.preloadShared();
    this.loadImage("ts-grass", tilesetGrass);
    if (!this.cache.tilemap.exists("verdant-arbor")) {
      this.cache.tilemap.add("verdant-arbor", { format: Phaser.Tilemaps.Formats.TILED_JSON, data: arborMapJson });
    }
  }

  create() {
    this.fadeInScene();
    this.hasArrived = !!this.initSaveData?.progression?.arborDiscovered;
    this.branchesInLeaf = 0;
    this.northRoad = null;
    this.createHeroTextures();

    const map = this.make.tilemap({ key: "verdant-arbor" });
    const tiles = map.addTilesetImage("1. Grass and dirt", "ts-grass");
    const ground = map.createLayer("Ground", tiles, 0, 0);
    const paths = map.createLayer("Paths", tiles, 0, 0);
    this.groundAt = groundFrom("grass", [[paths, "dirt"]]);
    growEdges(this, map, (x, y) => (paths.getTileAt(x, y)?.index ?? 0) > 0, { name: "path-edges", grass: { sheet: "ts-grass", x: 37 * 32, y: 4 * 32 }, bank: "#4a3018" });
    const forest = map.createLayer("Forest", tiles, 0, 0).setCollisionByExclusion([-1, 0]).setVisible(false);
    growEdges(this, map, (x, y) => (forest.getTileAt(x, y)?.index ?? 0) > 0, { name: "forest-edges", grass: { sheet: "ts-grass", x: 37 * 32, y: 4 * 32 }, bank: "#17300f" });
    forest.forEachTile(({ index, x, y }) => {
      if (index > 0) ground.getTileAt(x, y).tint = FOREST_TINT;
    });

    const { objects } = map.getObjectLayer("Arbor");
    const find = (name) => objects.find((o) => o.name === name);
    this.spawnHero(map, find("player_spawn"));
    this.physics.add.collider(this.player, forest);

    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    // The forest itself needs no walls: the Forest layer already keeps the hero out
    objects.filter((o) => o.name === "forest").forEach((o) => addProp(this, o.type, o.x, o.y));
    this.createHole(find("hole"));
    this.roadNorth = find("road_north");
    this.createBrambles(objects.filter((o) => o.name.startsWith("bramble_")));
    this.greatTree = find("great_tree");
    this.createGreatTree(this.greatTree);

    this.createDialogueUI();
    this.createControls();
    this.createQuests(map, [RootMazeQuest, LanternQuest, NestingQuest, PathsQuest, LettersQuest]);
    this.showBranches(false);
    this.startCamera(map);
    this.listenForTrials();
    this.triggerAutosave();

    if (!this.hasArrived) {
      this.showTitleCard("VERDANT ARBOR", "it passes things on");
      this.time.delayedCall(3800, () => this.greet(ARRIVAL));
    }
  }

  createHole({ x, y }) {
    ensureTexture(this, "root-hole", 96, 60, paintHole);
    this.hole = { x, y };
    this.add.image(x, y, "root-hole").setDepth(1);
  }

  /** The way to the Paper Isles. It shows once the letters have flown. */
  createNorthRoad({ x, y }) {
    ensureTexture(this, "stray-letter", 28, 20, (context) => {
      [["#3a2a18", 0, 0, 28, 20], ["#ece0c2", 2, 2, 24, 16], ["#b9a981", 2, 2, 24, 2], ["#a23b2e", 11, 8, 5, 5]].forEach(([color, ...rect]) => {
        context.fillStyle = color;
        context.fillRect(...rect);
      });
    });
    STRAY_LETTERS.forEach(([dx, dy, turn]) => this.add.image(x + dx, y + dy, "stray-letter").setRotation(turn).setDepth(2));
    this.addScenery("signpost", x, y);
    this.northRoad = { x, y };
  }

  createBrambles(objects) {
    this.brambles = objects.map(({ name, type, x, y }) => {
      const [width, height] = type === "across" ? [170, 86] : [86, 150];
      const texture = `brambles-${type}`;
      ensureTexture(this, texture, width, height, (context) => paintBrambles(context, width, height));
      const path = name.replace("bramble_", "");
      const image = this.add.image(x, y, texture).setDepth(y + 20);
      const block = this.addBlock(x, y, width - 36, height - 36);
      return { path, x, y, image, block, lines: BRAMBLES[path] };
    });
  }

  /** Opens one of the paths. A quest calls this when its turn has come. */
  clearBrambles(path, isAlreadyOpen) {
    const bramble = this.brambles.find((other) => other.path === path);
    if (!bramble) return;
    this.brambles = this.brambles.filter((other) => other !== bramble);
    bramble.block.destroy();
    if (isAlreadyOpen) bramble.image.destroy();
    else this.tweens.add({ targets: bramble.image, scale: 0.2, alpha: 0, duration: 1600, delay: 600, onComplete: () => bramble.image.destroy() });
  }

  // ─── The Great Tree ────────────────────────────────────────────────────────
  createGreatTree({ x, y }) {
    this.treeParts = [addProp(this, "dead-tree", x, y).setScale(GREAT_TREE_SCALE)];
    this.addBlock(x, y - 30, 110, 40);
  }

  /** Brings one branch into leaf for each solved quest. */
  showBranches(isGrowing) {
    const solved = this.quests.filter((quest) => quest.isSolved).length;
    const texture = this.textures.get(PROPS["green-tree"].sheet);
    if (!texture.has("canopy")) texture.add("canopy", 0, 420, 104, 268, 236);

    for (; this.branchesInLeaf < solved; this.branchesInLeaf++) {
      const [dx, dy] = BRANCHES[this.branchesInLeaf];
      const { x, y } = this.greatTree;
      const leaves = this.add.image(x + dx * GREAT_TREE_SCALE, y + dy * GREAT_TREE_SCALE, PROPS["green-tree"].sheet, "canopy")
        .setDepth(y).setScale(0.62);
      this.treeParts.push(leaves);
      if (isGrowing) this.tweens.add({ targets: leaves, scale: { from: 0, to: 0.62 }, duration: 1600, ease: "Back.easeOut" });
    }
  }

  /** The tree is big enough to hide the hero, so it fades while they are behind it. */
  fadeTree(feetX, feetY) {
    const { x, y } = this.greatTree;
    const isBehind = Math.abs(feetX - x) < 230 && feetY < y && feetY > y - 500;
    this.treeParts.forEach((part) => part.setAlpha(Phaser.Math.Linear(part.alpha, isBehind ? 0.4 : 1, 0.12)));
  }

  wayOn() {
    return this.roadNorth;
  }

  getProgress() {
    return { ...super.getProgress(), arborDiscovered: this.hasArrived };
  }

  update() {
    if (!this.player || this.updateDialogue()) return;
    const { center, bottom } = this.player.body;
    const isNear = ({ x, y }, distance) => Phaser.Math.Distance.Between(center.x, bottom, x, y) < distance;

    this.showBranches(true);
    this.fadeTree(center.x, bottom);
    this.promptTextUI.setVisible(false);
    if (isNear(this.hole, 60)) this.offer("[E] Climb down", () => this.travelTo("TempleOfEchoesScene", WELL_DOOR.x, WELL_DOOR.y));
    if (this.northRoad) {
      if (isNear(this.northRoad, 75)) this.offer("[E] Follow the letters", () => this.travelTo("PaperIslesScene", ISLES_LANDING.x, ISLES_LANDING.y));
    } else if (this.quests.every((quest) => quest.isSolved)) {
      this.createNorthRoad(this.roadNorth);
    }
    const bramble = this.brambles.find((other) => isNear(other, 95));
    if (bramble) this.offer("[E] Listen", () => this.startDialogue(bramble.lines));

    if (this.updateQuests(center.x, bottom)) this.stopPlayer();
    else if (!this.isDialogueActive && !this.isTransitioning) this.moveHero();
  }
}
