import Phaser from "phaser";
import templeMapJson from "../../../../assets/maps/temple-of-echoes/maps/temple-of-echoes.json";
import tilesetTemple from "../../../../assets/maps/dungeon/tilesets/Tiny Top Down 32x32.png";
import { WhispersQuest } from "../quests/whispersQuest";
import { ARRIVAL, VEILS } from "../quests/whispersDialogue";
import { RegionScene } from "./regionScene";

const FLOOR_TINT = 0x868ca8;
const WALL_TINT = 0xb4b8cc;
const DOOR_Y = 1385; // south of here, the hero is back outside
const PLAINS_ROAD = { x: 1296, y: 130 };

/**
 * Temple of Echoes: a nave with four halls. The Hall of Whispers is open; the
 * other three wait behind veils until their quests are built.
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

    this.createDialogueUI();
    this.createControls();
    this.createQuests(map, [WhispersQuest]);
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
      this.addBlock(x, y, 26, 72);
      return { x, y, lines: VEILS[name.replace("veil_", "")] };
    });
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

    this.promptTextUI.setVisible(false);
    const veil = this.veils.find(({ x, y }) => Phaser.Math.Distance.Between(center.x, bottom, x, y) < 70);
    if (veil) this.offer("[E] Listen", () => this.startDialogue(veil.lines));

    if (this.updateQuests(center.x, bottom)) this.stopPlayer();
    else if (!this.isDialogueActive) this.moveHero();
  }
}
