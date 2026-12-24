import Phaser from "phaser";
import templeMapJson from "../../../../assets/maps/temple-of-echoes/maps/temple-of-echoes.json";
import tilesetTemple from "../../../../assets/maps/dungeon/tilesets/Tiny Top Down 32x32.png";
import { WhispersQuest } from "../quests/whispersQuest";
import { CirclingQuest } from "../quests/circlingQuest";
import { LastWordsQuest } from "../quests/lastWordsQuest";
import { WaitingQuest } from "../quests/waitingQuest";
import { WellQuest } from "../quests/wellQuest";
import { ensureTexture } from "../quests/regionQuest";
import { ARRIVAL, CUPS, CUPS_DRUNK, CUPS_MOVED, VEILS } from "../quests/whispersDialogue";
import { STAIR } from "../quests/wellDialogue";
import { audio } from "../audio/audioManager";
import { addProp } from "../quests/props";
import { RegionScene } from "./regionScene";

const FLOOR_TINT = 0x868ca8;
const WALL_TINT = 0xb4b8cc;
const DOOR_Y = 1385; // south of here, the hero is back outside
const PLAINS_ROAD = { x: 1296, y: 130 };

// The Well lies east of the halls on the map, and is reached only by the stair
const HALLS = { left: 0, right: 2176, top: 0, bottom: 1408 };
const WELL = { left: 2560, right: 3648, top: 230, bottom: 1056 };
const HALL_COUNT = 4;
const ALTAR_SHIFT = 52; // how far the altar moves aside
const CUP_GAP = 24;     // between the cups once they have moved with it
const FIRST_CUP = -18;  // from the altar, clear of the column beside it
const STAIR_STEP = 70;  // the hero lands this far below a stair, so as not to take it back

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

function paintStair(context, isUp) {
  const row = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  row("#23263a", 0, 0, 64, 48);
  ["#8d93a8", "#737990", "#585e74", "#3d4256", "#222636", "#0c0e16"].forEach((color, i) => {
    row(color, 4, 3 + (isUp ? i : 5 - i) * 7, 56, 6);
  });
}

/**
 * Temple of Echoes: a nave with four halls. Each solved hall fills a cup on the
 * altar and lifts the veil of the next. When all four are full, the altar moves aside
 * and shows the stair down to the Well.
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

    objects.filter((o) => o.name === "prop" && o.type !== "altar").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.createAltar(objects.find((o) => o.type === "altar"));
    this.createVeils(objects.filter((o) => o.name.startsWith("veil_")));
    this.createCups(objects.filter((o) => o.name.startsWith("cup_")));

    this.createDialogueUI();
    this.createControls();
    this.createQuests(map, [WhispersQuest, CirclingQuest, LastWordsQuest, WaitingQuest, WellQuest]);
    this.createStairs(objects.find((o) => o.name === "stair_down"), map.getObjectLayer("Well").objects.find((o) => o.name === "stair_up"));
    this.showSolvedHalls();
    this.startCamera(map);
    this.limitCamera();
    this.scale.on("resize", this.limitCamera, this);
    const stopLimiting = () => this.scale.off("resize", this.limitCamera, this);
    this.events.once("shutdown", stopLimiting);
    this.events.once("destroy", stopLimiting);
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

  // ─── The altar and the stair ───────────────────────────────────────────────
  createAltar({ x, y }) {
    this.altar = addProp(this, "altar", x, y);
    this.altarBlock = this.addBlock(x, y - 14, this.altar.displayWidth * 0.45, 16);
  }

  createStairs(down, up) {
    ensureTexture(this, "stair-down", 64, 48, (context) => paintStair(context, false));
    ensureTexture(this, "stair-up", 64, 48, (context) => paintStair(context, true));
    this.add.image(up.x, up.y, "stair-up").setDepth(1);
    this.stairs = { down, up };
    this.isStairOpen = false;
    this.stairImage = this.add.image(down.x, down.y, "stair-down").setDepth(1).setVisible(false);
    // Anyone who has been down there has seen the altar move
    const { quests } = this;
    if (quests.at(-1).isBriefed || this.isInWell()) this.openStair(0);
  }

  /** Slides the altar and its cups aside. */
  openStair(duration) {
    this.isStairOpen = true;
    this.stairImage.setVisible(true);
    const x = this.altar.x - ALTAR_SHIFT;
    this.altarBlock.setX(x).body.updateFromGameObject();
    this.tweens.add({ targets: this.altar, x, duration, ease: "Sine.easeInOut" });
    this.cups.forEach((cup, i) => {
      this.tweens.add({ targets: cup, x: x + FIRST_CUP + i * CUP_GAP, duration, ease: "Sine.easeInOut" });
    });
  }

  /** The first visit to the altar with every cup full. */
  revealStair() {
    this.stopPlayer();
    this.isTransitioning = true;
    audio.sfx("gate");
    this.cameras.main.shake(1500, 0.003);
    this.openStair(1600);
    this.time.delayedCall(1800, () => {
      this.isTransitioning = false;
      this.startDialogue(STAIR);
    });
  }

  isInWell() {
    return this.player.x > WELL.left;
  }

  /** Keeps the camera on the halls or on the Well, whichever the hero is in. */
  limitCamera() {
    const { left, right, top, bottom } = this.isInWell() ? WELL : HALLS;
    // A large screen shows more than the Well, so it is kept in the middle
    const { zoom } = this.cameras.main;
    const width = Math.max(right - left, this.scale.width / zoom);
    const height = Math.max(bottom - top, this.scale.height / zoom);
    this.cameras.main.setBounds((left + right - width) / 2, (top + bottom - height) / 2, width, height);
  }

  takeStair({ x, y }) {
    this.isTransitioning = true;
    this.promptTextUI.setVisible(false);
    this.stopPlayer();
    audio.sfx("move");
    const camera = this.cameras.main;
    camera.fadeOut(500, 0, 0, 0);
    camera.once("camerafadeoutcomplete", () => {
      const { body } = this.player;
      this.player.setPosition(x, this.player.y + y + STAIR_STEP - body.bottom);
      body.reset(this.player.x, this.player.y);
      this.limitCamera();
      camera.centerOn(this.player.x, this.player.y);
      camera.fadeIn(500, 0, 0, 0);
      this.isTransitioning = false;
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

    // The Grandmaster drinks one of them at the end
    const isDrunk = (i) => solved > HALL_COUNT && i === 0;
    this.cups.forEach((cup, i) => cup.setTexture(i < solved && !isDrunk(i) ? "cup-full" : "cup-empty"));
    this.veils.filter(({ liftsAt }) => liftsAt <= solved).forEach(({ curtain, block }) => {
      block.body.enable = false;
      this.tweens.killTweensOf(curtain);
      this.tweens.add({ targets: curtain, alpha: 0, duration: 1200, onComplete: () => curtain.setVisible(false) });
    });
    this.veils = this.veils.filter(({ liftsAt }) => liftsAt > solved);
  }

  cupLines() {
    if (this.solvedHalls > HALL_COUNT) return CUPS_DRUNK;
    return CUPS[this.solvedHalls] ?? CUPS_MOVED;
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
    const isNear = ({ x, y }, distance) => Phaser.Math.Distance.Between(center.x, bottom, x, y) < distance;
    const isAtAltar = bottom < 330 && Math.abs(center.x - this.altar.x) < 90;
    if (isAtAltar && this.solvedHalls >= HALL_COUNT && !this.isStairOpen) {
      this.revealStair();
      return;
    }
    if (this.isStairOpen && isNear(this.stairs.down, 45)) this.offer("[E] Go down", () => this.takeStair(this.stairs.up));
    else if (isNear(this.stairs.up, 45)) this.offer("[E] Go up", () => this.takeStair(this.stairs.down));
    else if (isAtAltar) this.offer("[E] Look at the cups", () => this.startDialogue(this.cupLines()));
    const veil = this.veils.find((other) => isNear(other, 70));
    if (veil) this.offer("[E] Listen", () => this.startDialogue(veil.lines));

    if (this.updateQuests(center.x, bottom)) this.stopPlayer();
    else if (!this.isDialogueActive) this.moveHero();
  }
}
