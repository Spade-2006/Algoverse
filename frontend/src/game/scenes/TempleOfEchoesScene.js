import Phaser from "phaser";
import templeMapJson from "../../../../assets/maps/temple-of-echoes/maps/temple-of-echoes.json";
import tilesetTemple from "../../../../assets/maps/dungeon/tilesets/Tiny Top Down 32x32.png";
import { WhispersQuest } from "../quests/whispersQuest";
import { CirclingQuest } from "../quests/circlingQuest";
import { LastWordsQuest } from "../quests/lastWordsQuest";
import { WaitingQuest } from "../quests/waitingQuest";
import { ensureTexture } from "../quests/regionQuest";
import { ARRIVAL, CUPS, VEILS } from "../quests/whispersDialogue";
import { RegionScene } from "./regionScene";

const FLOOR_TINT = 0x868ca8;
const WALL_TINT = 0xb4b8cc;
const DOOR_Y = 1385; // south of here, the hero is back outside
const PLAINS_ROAD = { x: 1296, y: 130 };

// Each veil lifts once this many quests are solved
const VEIL_LIFTS_AT = { circle: 1, stack: 2, queue: 3 };

function paintCup(context, isFull) {
  const row = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  row("#2b2e3a", 0, 0, 14, 7);
  row("#9aa0b4", 1, 1, 12, 5);
  row(isFull ? "#4fc3ff" : "#3a3e4e", 2, 1, 10, 3);
  if (isFull) row("#c8f0ff", 3, 1, 4, 1);
  row("#2b2e3a", 3, 7, 8, 1);
  row("#6d7286", 5, 7, 4, 3);
  row("#2b2e3a", 3, 10, 8, 2);
}

/**
 * Temple of Echoes: a nave with four halls. Each solved hall fills a cup on the
 * altar and lifts the veil of the next. Below the altar will be the Well, which is not
 * built yet.
 */
export default class TempleOfEchoesScene extends RegionScene {
  constructor() {
    super("TempleOfEchoesScene", "temple");
  }

  preload() {
    this.preloadShared();
    this.loadImage("ts-temple", tilesetTemple);
    if (!this.cache.tilemap.exists("temple-of-echoes")) {
      this.cache.tilemap.add("temple-of-echoes", { format: Phaser.Tilemaps.Formats.TILED_JSON, data: templeMapJson });
    }
  }

  create() {
    this.solvedHalls = null;
    this.fadeInScene();
    this.hasArrived = !!this.initSaveData?.progression?.templeDiscovered;
    this.createHeroTextures();

    const map = this.make.tilemap({ key: "temple-of-echoes" });
    const tiles = map.addTilesetImage("Tiny Top Down Tiles", "ts-temple");
    const floor = map.createLayer("Floor", tiles, 0, 0);
    const walls = map.createLayer("Walls", tiles, 0, 0).setCollisionByExclusion([-1, 0]);
    // The tiles are drawn for daylight, and the Temple has no windows
    floor.forEachTile((tile) => { tile.tint = FLOOR_TINT; });
    walls.forEachTile((tile) => { tile.tint = WALL_TINT; });

    const { objects } = map.getObjectLayer("Temple");
    this.spawnHero(map, objects.find((o) => o.name === "player_spawn"));
    this.physics.add.collider(this.player, walls);

    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.createVeils(objects.filter((o) => o.name.startsWith("veil_")));
    this.createCups(objects.filter((o) => o.name.startsWith("cup_")));

    this.createDialogueUI();
    this.createControls();
    this.createQuests(map, [WhispersQuest, CirclingQuest, LastWordsQuest, WaitingQuest]);
    this.showSolvedHalls();
    this.startCamera(map);
    this.listenForTrials();
    this.triggerAutosave();

    if (!this.hasArrived) {
      this.showTitleCard("TEMPLE OF ECHOES", "it repeats things");
      this.time.delayedCall(3800, () => this.greet());
    }
  }

  /** The first echo. Waits its turn if the hero has already found someone to talk to. */
  greet() {
    if (this.hasArrived || this.isTransitioning) return;
    if (this.isDialogueActive || this.isPuzzleOpen()) {
      this.time.delayedCall(1000, () => this.greet());
      return;
    }
    this.startDialogue(ARRIVAL, () => {
      this.hasArrived = true;
      this.triggerAutosave();
    });
  }

  createVeils(objects) {
    this.veils = objects.map(({ name, x, y }) => {
      const curtain = this.add.rectangle(x, y, 26, 66, 0xc9a3ff, 0.5).setDepth(y);
      this.tweens.add({ targets: curtain, alpha: { from: 0.55, to: 1 }, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      const hall = name.replace("veil_", "");
      return { x, y, curtain, block: this.addBlock(x, y, 26, 72), lines: VEILS[hall], liftsAt: VEIL_LIFTS_AT[hall] };
    });
  }

  createCups(objects) {
    ensureTexture(this, "cup-empty", 14, 12, (context) => paintCup(context, false));
    ensureTexture(this, "cup-full", 14, 12, (context) => paintCup(context, true));
    this.cups = objects.map(({ x, y }) => this.add.image(x, y, "cup-empty").setOrigin(0.5, 1).setScale(2).setDepth(y - 20));
  }

  /** Fills the cups and lifts the veils that the solved quests have earned. */
  showSolvedHalls() {
    const solved = this.quests.filter((quest) => quest.isSolved).length;
    if (solved === this.solvedHalls) return;
    this.solvedHalls = solved;

    this.cups.forEach((cup, i) => cup.setTexture(i < solved ? "cup-full" : "cup-empty"));
    this.veils.filter(({ liftsAt }) => liftsAt <= solved).forEach(({ curtain, block }) => {
      block.body.enable = false;
      this.tweens.killTweensOf(curtain);
      this.tweens.add({ targets: curtain, alpha: 0, duration: 1200, onComplete: () => curtain.setVisible(false) });
    });
    this.veils = this.veils.filter(({ liftsAt }) => liftsAt > solved);
  }

  getProgress() {
    return { ...super.getProgress(), templeDiscovered: this.hasArrived };
  }

  update() {
    if (!this.player || this.updateDialogue()) return;
    const { center, bottom } = this.player.body;

    if (bottom > DOOR_Y) {
      this.travelTo("PlainsOfOriginsScene", PLAINS_ROAD.x, PLAINS_ROAD.y);
      return;
    }

    this.showSolvedHalls();
    this.promptTextUI.setVisible(false);
    const isAtAltar = bottom < 330 && Math.abs(center.x - this.cups[1].x) < 90;
    if (isAtAltar) this.offer("[E] Look at the cups", () => this.startDialogue(CUPS[this.solvedHalls]));
    const veil = this.veils.find(({ x, y }) => Phaser.Math.Distance.Between(center.x, bottom, x, y) < 70);
    if (veil) this.offer("[E] Listen", () => this.startDialogue(veil.lines));

    if (this.updateQuests(center.x, bottom)) this.stopPlayer();
    else if (!this.isDialogueActive) this.moveHero();
  }
}
