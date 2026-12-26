import Phaser from "phaser";
import waterMapJson from "../../../../assets/maps/long-water/maps/long-water.json";
import tilesetSnow from "../../../../assets/maps/long-water/tilesets/snow.png";
import { audio } from "../audio/audioManager";
import { groundFrom } from "../audio/footsteps";
import { ExactJarQuest, paintBucket } from "../quests/exactJarQuest";
import { GooseStairQuest, paintGoose } from "../quests/gooseStairQuest";
import { rects } from "../quests/islesQuest";
import { OneWordQuest } from "../quests/oneWordQuest";
import { ensurePuff, ensureTexture } from "../quests/regionQuest";
import { MULE, MULE_AFTER } from "../quests/rucksackDialogue";
import { RucksackQuest } from "../quests/rucksackQuest";
import { TwoDiariesQuest } from "../quests/twoDiariesQuest";
import { ARRIVAL, GATES } from "../quests/waterDialogue";
import { TERRACES } from "../quests/waterQuest";
import { RegionScene } from "./regionScene";

/** Where the road from here comes out in the Salt Roads, beside the last door. */
const LAST_DOOR = { x: 2600, y: 1440 };
const MULE_PLACES = [null, null, null, { x: 1600, y: TERRACES[3] + 110 }, { x: 1690, y: TERRACES[4] + 150 }];
const SNOWFALL = { light: { frequency: 90 }, heavy: { frequency: 14 } };

/** Copies of one drawing, close together. */
const paintCrowd = (paint, size, places) => (context) => places.forEach(([x, y]) => {
  context.save();
  context.translate(x, y);
  context.scale(size, size);
  paint(context);
  context.restore();
});

function paintMule(context) {
  rects(context, [
    ["#22324c", 14, 24, 56, 28], ["#8a7460", 16, 26, 52, 24], ["#a68d76", 16, 26, 52, 6], ["#6d5a49", 16, 44, 52, 6],
    ["#22324c", 17, 50, 9, 16], ["#8a7460", 19, 50, 5, 13], ["#22324c", 58, 50, 9, 16], ["#8a7460", 60, 50, 5, 13], ["#22324c", 28, 50, 8, 15], ["#6d5a49", 30, 50, 4, 12], ["#22324c", 48, 50, 8, 15], ["#6d5a49", 50, 50, 4, 12],
    ["#22324c", 60, 8, 26, 26], ["#8a7460", 62, 10, 22, 22], ["#22324c", 72, 20, 18, 16], ["#d5c4b0", 74, 22, 14, 12], ["#22324c", 82, 25, 3, 3],
    ["#22324c", 62, 0, 7, 14], ["#8a7460", 64, 2, 3, 11], ["#22324c", 72, 0, 7, 14], ["#8a7460", 74, 2, 3, 11],
    ["#22324c", 74, 16, 6, 2], // asleep, or not interested
    ["#22324c", 7, 28, 9, 4], ["#22324c", 6, 30, 4, 16], ["#b03a2e", 58, 30, 12, 4], ["#e8c65a", 62, 33, 5, 5],
  ]);
}

function paintSnowHeap(context) {
  const oval = (color, x, y, rx, ry) => {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  };
  oval("#a8bcd6", 70, 56, 70, 26);
  oval("#a8bcd6", 44, 40, 36, 28);
  oval("#a8bcd6", 96, 34, 38, 32);
  oval("#ffffff", 70, 52, 66, 22);
  oval("#ffffff", 44, 36, 32, 24);
  oval("#ffffff", 96, 30, 34, 28);
  oval("#dbe6f2", 104, 46, 24, 12);
}

/** Water in a ring of stones, too warm to freeze. */
function paintSpring(context) {
  const oval = (color, rx, ry, y = 32) => {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(64, y, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  };
  oval("#22324c", 62, 30, 34);
  oval("#8494b0", 59, 27, 33);
  oval("#c9d6e6", 59, 26, 30);
  oval("#22324c", 46, 18, 31);
  oval("#3f9fd4", 43, 16, 32);
  oval("#7fd0f2", 34, 11, 30);
  rects(context, [["#ffffff", 48, 25, 14, 2], ["#ffffff", 72, 33, 10, 2], ["#8494b0", 10, 26, 3, 10], ["#8494b0", 34, 52, 3, 6], ["#8494b0", 90, 52, 3, 6], ["#8494b0", 114, 26, 3, 10]]);
}

// What lies across a stair, and whether it only moves out of the way
const OBSTACLES = {
  jar: { texture: "stair-geese", width: 132, height: 72, paint: paintCrowd(paintGoose(true), 1.5, [[0, 4], [46, 0], [92, 6], [22, 30], [68, 32]]), stays: true },
  sack: { texture: "stair-buckets", width: 136, height: 104, paint: paintCrowd(paintBucket, 0.8, [[26, 0], [64, 2], [4, 52], [46, 54], [88, 52]]), stays: true },
  word: { texture: "stair-snow", width: 140, height: 84, paint: paintSnowHeap },
};
const ASIDE = 150;

/**
 * The Long Water: a frozen stream that comes down a mountain, with five terraces of snow beside it.
 * A stair leads from each terrace to the next one. Something lies across it until the quest below is
 * solved. Whoever went to fetch water has always just left.
 */
export default class LongWaterScene extends RegionScene {
  constructor() {
    super("LongWaterScene", "longwater");
  }

  preload() {
    this.preloadShared();
    this.loadImage("ts-snow", tilesetSnow);
    if (!this.cache.tilemap.exists("long-water")) {
      this.cache.tilemap.add("long-water", { format: Phaser.Tilemaps.Formats.TILED_JSON, data: waterMapJson });
    }
  }

  create() {
    this.fadeInScene();
    this.hasArrived = !!this.initSaveData?.progression?.longWaterDiscovered;
    this.createHeroTextures();

    const map = this.make.tilemap({ key: "long-water" });
    const tiles = map.addTilesetImage("snow", "ts-snow");
    for (const name of ["Ground", "Roads", "Rim"]) map.createLayer(name, tiles, 0, 0);
    this.groundAt = groundFrom("snow", []);
    const deep = map.createLayer("Deep", tiles, 0, 0).setCollisionByExclusion([-1, 0]).setVisible(false);

    const { objects } = map.getObjectLayer("Snow");
    const find = (name) => objects.find((o) => o.name === name);
    this.spawnHero(map, find("player_spawn"));
    this.physics.add.collider(this.player, deep);
    objects.filter((o) => o.name === "prop").forEach((o) => this.addScenery(o.type, o.x, o.y));
    this.roadDown = find("road_down");
    this.createSpring(find("spring"));
    this.createSnowfall();
    this.createStairs(objects.filter((o) => o.name.startsWith("gate_")));

    this.createDialogueUI();
    this.createControls();
    this.createQuests(map, [GooseStairQuest, ExactJarQuest, RucksackQuest, TwoDiariesQuest, OneWordQuest]);
    this.placeMule(false);
    this.startCamera(map);
    this.listenForTrials();
    this.triggerAutosave();

    if (!this.hasArrived) {
      this.showTitleCard("THE LONG WATER", "back soon");
      this.time.delayedCall(3800, () => this.greet(ARRIVAL));
    }
  }

  // ─── The mountain ──────────────────────────────────────────────────────────
  createSpring({ x, y }) {
    ensureTexture(this, "spring", 128, 66, paintSpring);
    this.add.image(x + 60, y + 20, "spring").setOrigin(0.5, 1).setDepth(y - 10);
    this.addBlock(x + 60, y - 6, 116, 40);
    ensurePuff(this, "spring-steam", "rgba(255, 255, 255, 0.55)", "rgba(255, 255, 255, 0)");
    for (const [i, dx] of [30, 62, 90].entries()) {
      const steam = this.add.image(x + dx, y - 24, "spring-steam").setDepth(y).setScale(0.35).setAlpha(0);
      this.tweens.add({ targets: steam, y: y - 84, alpha: { from: 0.8, to: 0 }, scale: 0.7, duration: 2600, delay: i * 800, repeat: -1 });
    }
  }

  /** Snow falls on the screen, not on the map, so it is always all around the hero. */
  createSnowfall() {
    ensurePuff(this, "snowflake", "rgba(255, 255, 255, 1)", "rgba(255, 255, 255, 0)");
    this.snowfall = this.add.particles(0, 0, "snowflake", {
      x: { onEmit: () => Phaser.Math.Between(-100, this.scale.width + 100) },
      y: { onEmit: () => Phaser.Math.Between(-60, this.scale.height / 2) },
      speedX: { min: -26, max: 12 },
      speedY: { min: 40, max: 90 },
      scale: { min: 0.04, max: 0.11 },
      alpha: { start: 0.95, end: 0 },
      lifespan: 6000,
      ...SNOWFALL.light,
    }).setScrollFactor(0).setDepth(1800);
  }

  letItSnow(isHeavy) {
    if (isHeavy === this.isSnowingHard) return;
    this.isSnowingHard = isHeavy;
    this.snowfall.setFrequency((isHeavy ? SNOWFALL.heavy : SNOWFALL.light).frequency);
  }

  // ─── Stairs ────────────────────────────────────────────────────────────────
  createStairs(objects) {
    this.stairs = objects.map(({ name, x, y }) => {
      const path = name.replace("gate_", "");
      const obstacle = OBSTACLES[path];
      let image = null;
      if (obstacle) {
        ensureTexture(this, obstacle.texture, obstacle.width, obstacle.height, obstacle.paint);
        image = this.add.image(x, y + 4, obstacle.texture).setOrigin(0.5, 1).setDepth(y);
      }
      return { path, x, y, image, block: this.addBlock(x, y - 12, 136, 24) };
    });
    ensureTexture(this, "mule", 92, 68, paintMule);
    this.mule = this.add.image(0, 0, "mule").setOrigin(0.5, 1);
    this.muleBlock = this.addBlock(0, 0, 70, 16);
    this.muleLine = 0;
  }

  /** Opens a stair. A quest calls this when its turn has come. */
  openStair(path, isAlreadyOpen) {
    const stair = this.stairs.find((other) => other.path === path);
    if (!stair) return;
    this.stairs = this.stairs.filter((other) => other !== stair);
    stair.block.destroy();
    if (!isAlreadyOpen) audio.sfx("gate");
    const { image } = stair;
    if (!image) return; // the mule goes by itself
    const { stays } = OBSTACLES[path];
    const isLeft = stair.x < 1024;
    const x = stair.x + (isLeft ? ASIDE : -ASIDE);
    if (isAlreadyOpen) {
      if (stays) image.setPosition(x, stair.y + 26).setDepth(stair.y + 26);
      else image.destroy();
    } else if (stays) {
      image.setDepth(stair.y + 26);
      this.tweens.add({ targets: image, x, y: stair.y + 26, duration: 1300, ease: "Sine.easeInOut" });
    } else {
      this.tweens.add({ targets: image, alpha: 0, scaleY: 0.1, duration: 1200, onComplete: () => image.destroy() });
    }
  }

  /** The mule lies on the stair, and then it always waits one terrace further up. */
  placeMule(isWatched) {
    const solved = this.quests.filter((quest) => quest.isSolved).length;
    const place = MULE_PLACES[Math.min(solved, MULE_PLACES.length - 1)] ?? this.stairs.find(({ path }) => path === "diaries") ?? MULE_PLACES[3];
    const stand = () => {
      this.mule.setPosition(place.x, place.y + 4).setDepth(place.y).setAlpha(1);
      this.muleBlock.setPosition(place.x, place.y - 6);
      this.muleBlock.body.updateFromGameObject();
      this.mulePlace = place;
    };
    if (isWatched) this.tweens.add({ targets: this.mule, y: this.mule.y - 90, alpha: 0, duration: 1100, onComplete: stand });
    else stand();
  }

  // ─── Leaving ───────────────────────────────────────────────────────────────
  wayOn() {
    return this.roadDown;
  }

  goDown() {
    this.travelTo("SaltRoadsScene", LAST_DOOR.x, LAST_DOOR.y);
  }

  getProgress() {
    return { ...super.getProgress(), longWaterDiscovered: this.hasArrived };
  }

  update() {
    if (!this.player || this.updateDialogue()) return;
    const { center, bottom } = this.player.body;
    const isNear = ({ x, y }, distance) => Phaser.Math.Distance.Between(center.x, bottom, x, y) < distance;

    this.promptTextUI.setVisible(false);
    if (isNear(this.roadDown, 56)) this.offer("[E] Down to the last door", () => this.goDown());
    const isMuleOnStair = this.stairs.some(({ path }) => path === "diaries");
    const stair = this.stairs.find((other) => isNear(other, 92));
    if (stair) this.offer("[E] Look", () => this.startDialogue(GATES[stair.path]));
    else if (!isMuleOnStair && isNear(this.mulePlace, 80)) {
      this.offer("[E] Talk to Maybe", () => this.startDialogue(this.muleLine++ % 2 ? MULE_AFTER : MULE[(this.muleLine >> 1) % MULE.length]));
    }

    if (this.updateQuests(center.x, bottom)) this.stopPlayer();
    else if (!this.isDialogueActive && !this.isTransitioning) this.moveHero();
  }
}
