import Phaser from "phaser";
import playerSpritesheet from "../../../../assets/sprites/player/player-spritesheet.png";
import plainsMapJson     from "../../../../assets/maps/plains-of-origins/maps/plains-of-origin.json";
import tilesetGrass      from "../../../../assets/maps/plains-of-origins/tilesets/Grass/1. Grass and dirt.png";
import tilesetWater      from "../../../../assets/maps/plains-of-origins/tilesets/Water/2. Water.png";
import tilesetPaths      from "../../../../assets/maps/plains-of-origins/tilesets/Paths/6. Dirt paths.png";
import tilesetTrees      from "../../../../assets/maps/plains-of-origins/tilesets/Trees/4. Trees.png";
import tilesetRocks      from "../../../../assets/maps/plains-of-origins/tilesets/Rocks/3. Rocks and cliffs.png";
import tilesetDesert     from "../../../../assets/maps/plains-of-origins/tilesets/Desert/8. Desert.png";
import obeliskImg        from "../../../../assets/maps/plains-of-origins/quest-1/Soul-Bind Obelisk,.png";
import runeStoneImg      from "../../../../assets/maps/plains-of-origins/quest-1/Rune Stone.png";
import tilesetDecor      from "../../../../assets/maps/plains-of-origins/tilesets/Decor/10. Extras and decor.png";
import grandmasterImage  from "../../../../assets/characters/grandmaster/grandmaster-idle.png";
import { gameEvents }    from "../events/gameEvents";
import { audio }         from "../audio/audioManager";
import {
  PILLAR_COUNT, createResonancePuzzle, currentSum, canMove, movePointer, explainFailure,
} from "../puzzles/resonancePuzzle";
import { MistCorridorQuest } from "../quests/mistCorridorQuest";
import { ArtilleryQuest } from "../quests/artilleryQuest";
import { SiegeQuest } from "../quests/siegeQuest";
import { ArmyQuest } from "../quests/armyQuest";

// ─── Directional row mapping ──────────────────────────────────────────────────
const DIRECTIONS = {
  down:  { frameSeq: [1, 0, 1, 2] },
  up:    { frameSeq: [4, 3, 4, 5] },
  right: { frameSeq: [7, 6, 7, 8] },
  left:  { frameSeq: [10, 9, 10, 11] },
};

const ANIM_KEYS = {
  down:  "plains-walk-down",
  up:    "plains-walk-up",
  right: "plains-walk-right",
  left:  "plains-walk-left",
};

const MOVE_SPEED = 160;
const WALK_FPS   = 6;

// Sprite-sheet cell dimensions
const FRAME_W = 341;
const FRAME_H = 384;

// Normalised canvas geometry
const NORM_W          = 200;
const NORM_H          = 400;
const ALPHA_THRESHOLD = 10;

// Solid physics body in normalized space
const BODY_W = 110;
const BODY_H = 180;

// Typewriter text animation speed (ms per character)
const TYPEWRITER_SPEED = 24;

// ─── Original Barrier Inspection Story Dialogue ──────────────────────────────
const BARRIER_INSPECTION_DIALOGUE = [
  { speaker: "Hero", text: "Whoa—!" },
  { speaker: "Hero", text: "That's not a wall..." },
  { speaker: "Hero", text: "Something is holding the path shut." },
  { speaker: "Hero", text: "And whatever is powering it is somewhere nearby." },
  { speaker: "Grandmaster", text: "Not nearby." },
  { speaker: "Grandmaster", text: "Behind you." },
  { speaker: "Hero", text: "...You can do that?" },
  { speaker: "Grandmaster", text: "I can do many things you have yet to understand." },
  { speaker: "Hero", text: "Could've mentioned that before I walked face-first into it." },
  { speaker: "Grandmaster", text: "Experience is a remarkably effective teacher." },
  { speaker: "Hero", text: "Of course you'd say that." },
];

// ─── Quest 1 Story Dialogue ───────────────────────────────────────────────────
const DISCOVERY_DIALOGUE = [
  { speaker: "Grandmaster", text: "So... you found them." },
  { speaker: "Hero", text: "These pillars... they're feeding the barrier?" },
  { speaker: "Grandmaster", text: "Not feeding it. Binding it." },
  { speaker: "Grandmaster", text: "Each stone carries a harmonic frequency." },
  { speaker: "Grandmaster", text: "Two frequencies, chosen correctly, can force the pillars into resonance." },
  { speaker: "Hero", text: "And if I choose wrong?" },
  { speaker: "Grandmaster", text: "...Then I suggest you learn quickly." },
];

const TRIAL_RULES_DIALOGUE = [
  { speaker: "Grandmaster", text: "Seven runes, their frequencies rising from left to right. You may hear only two at a time." },
  { speaker: "Grandmaster", text: "You begin holding the lowest and the highest. Let go of one, and you take the next rune inward." },
  { speaker: "Grandmaster", text: "What you release is gone. Two pillars. One resonance for each." },
];

const FIRST_PILLAR_DIALOGUE = [
  { speaker: "Hero", text: "One pillar down!" },
  { speaker: "Grandmaster", text: "The second will not tell you the sum. That part, you must carry yourself." },
];

const PHYSICAL_SUCCESS_DIALOGUE = [
  { speaker: "Grandmaster", text: "They have gone quiet." },
  { speaker: "Hero", text: "I never even tried most of the pairs." },
  { speaker: "Grandmaster", text: "No. You did not." },
  { speaker: "Hero", text: "Every time, one of the two couldn't be part of the answer. So I let it go." },
  { speaker: "Grandmaster", text: "Others once called it Two Pointers." },
  { speaker: "Grandmaster", text: "Your hands know it now. Teach it to the stone." },
];

const CODE_SUCCESS_DIALOGUE = [
  { speaker: "Hero", text: "The barrier's gone." },
  { speaker: "Grandmaster", text: "It was never there to keep you in." },
  { speaker: "Hero", text: "Then what was it for?" },
  { speaker: "Grandmaster", text: "To keep something else out." },
  { speaker: "Hero", text: "...You could have led with that." },
  { speaker: "Grandmaster", text: "The bridge is open. Do not stand in the red." },
];

function createQuest1State(pillar = 0) {
  return { discovered: false, solved: false, ...createResonancePuzzle(pillar) };
}

// ─── Safe Bounding Box Helper ─────────────────────────────────────────────────
function getFrameBounds(scene, frameIndex) {
  const textureKey = scene.textures.exists("player-plains") ? "player-plains" : "player";
  const texture = scene.textures.get(textureKey);
  if (!texture) return { minX: 0, maxX: FRAME_W - 1, minY: 0, maxY: FRAME_H - 1 };

  const frame = texture.frames[frameIndex];
  if (!frame) return { minX: 0, maxX: FRAME_W - 1, minY: 0, maxY: FRAME_H - 1 };

  const src = texture.getSourceImage();
  if (!src) return { minX: 0, maxX: FRAME_W - 1, minY: 0, maxY: FRAME_H - 1 };

  try {
    const tmp = document.createElement("canvas");
    tmp.width  = FRAME_W;
    tmp.height = FRAME_H;
    const ctx  = tmp.getContext("2d");

    ctx.drawImage(
      src,
      frame.cutX, frame.cutY,
      FRAME_W, FRAME_H,
      0, 0,
      FRAME_W, FRAME_H
    );

    const data = ctx.getImageData(0, 0, FRAME_W, FRAME_H).data;
    let minX = FRAME_W, maxX = -1, minY = FRAME_H, maxY = -1;

    for (let y = 0; y < FRAME_H; y++) {
      for (let x = 0; x < FRAME_W; x++) {
        if (data[(y * FRAME_W + x) * 4 + 3] > ALPHA_THRESHOLD) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      return { minX: 0, maxX: FRAME_W - 1, minY: 0, maxY: FRAME_H - 1 };
    }

    return { minX, maxX, minY, maxY };
  } catch {
    return { minX: 0, maxX: FRAME_W - 1, minY: 0, maxY: FRAME_H - 1 };
  }
}

// ─── Normalised Canvas Helper ─────────────────────────────────────────────────
function makeNormalisedCanvas(scene, frameIndex) {
  const textureKey = scene.textures.exists("player-plains") ? "player-plains" : "player";
  const texture = scene.textures.get(textureKey);
  if (!texture) return document.createElement("canvas");

  const frame = texture.frames[frameIndex];
  if (!frame) return document.createElement("canvas");

  const src = texture.getSourceImage();
  if (!src) return document.createElement("canvas");

  const canvas = document.createElement("canvas");
  canvas.width  = NORM_W;
  canvas.height = NORM_H;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  try {
    const { minX, maxX, minY, maxY } = getFrameBounds(scene, frameIndex);
    const visW = maxX - minX + 1;
    const visH = maxY - minY + 1;

    const destX = Math.floor((NORM_W - visW) / 2);
    const destY = NORM_H - visH;

    ctx.drawImage(
      src,
      frame.cutX + minX,
      frame.cutY + minY,
      visW, visH,
      destX, destY,
      visW, visH
    );
  } catch {
    console.warn("Canvas normalization fallback for frame", frameIndex);
  }

  return canvas;
}

export default class PlainsOfOriginsScene extends Phaser.Scene {
  constructor() {
    super({ key: "PlainsOfOriginsScene" });
    this.isContinueLoad      = false;
    this.isFromDungeonGate   = false;
    this.initSaveData        = null;
    this.hasSeenPlainsIntro  = false;
    this.hasInspectedBarrier = false;
    this.quest1PuzzleActive  = false;
    this.quest1State         = null;
    this.isEncounterActive   = false;
    this.isCodeTrialOpen     = false;
    this.isDialogueActive    = false;
    this.currentDialogue     = [];
    this.currentDialogueIdx  = 0;
    this.onDialogueEnd       = null;

    // Typewriter state
    this.typewriterTimer     = null;
    this.typewriterFullText  = "";
    this.isTypewriterDone    = false;
  }

  init(data) {
    if (data) {
      if (data.isContinueLoad) {
        this.isContinueLoad = true;
      }
      if (data.fromDungeon || data.isFromDungeonGate) {
        this.isFromDungeonGate = true;
      }
      if (data.initialSaveData) {
        this.initSaveData = data.initialSaveData;
      }
    }
  }

  preload() {
    if (!this.textures.exists("player-plains")) {
      this.load.spritesheet("player-plains", playerSpritesheet, {
        frameWidth:  FRAME_W,
        frameHeight: FRAME_H,
      });
    }

    if (!this.cache.tilemap.exists("plains-of-origin")) {
      this.cache.tilemap.add("plains-of-origin", {
        format: Phaser.Tilemaps.Formats.TILED_JSON,
        data:   plainsMapJson,
      });
    }

    this.load.image("ts-grass",  tilesetGrass);
    this.load.image("ts-water",  tilesetWater);
    this.load.image("ts-paths",  tilesetPaths);
    this.load.image("ts-trees",  tilesetTrees);
    this.load.image("ts-rocks",  tilesetRocks);
    this.load.image("ts-desert", tilesetDesert);

    this.load.image("ts-decor",  tilesetDecor);

    this.load.image("grandmaster-idle", grandmasterImage);
    this.load.image("obelisk",    obeliskImg);
    this.load.image("rune-stone", runeStoneImg);
  }

  create() {
    // Clear camera fade state and fade in smoothly
    this.cameras.main.resetFX();
    this.cameras.main.setVisible(true);
    this.cameras.main.setAlpha(1);
    this.cameras.main.fadeIn(800, 0, 0, 0);

    this.input.keyboard.enabled = true;

    try {
      // ── Restore or Generate State ──────────────────────────────────────────
      this.hasSeenPlainsIntro  = !!this.initSaveData?.progression?.hasSeenPlainsIntro;
      this.hasInspectedBarrier = !!this.initSaveData?.progression?.hasInspectedBarrier;

      if (this.initSaveData?.progression?.quest1Data) {
        this.quest1State = { ...this.initSaveData.progression.quest1Data };
      } else {
        this.quest1State = createQuest1State();
      }

      const savedProgress = this.initSaveData?.progression;
      // quest1Data.solved also covers saves made before quest1Solved was persisted
      if (savedProgress?.quest1Solved || savedProgress?.twoPointersUnlocked || savedProgress?.quest1Data?.solved) {
        // Quest complete — restore solved state fully
        this.quest1State.solved     = true;
        this.quest1State.discovered = true;
        this.hasInspectedBarrier    = true;
        this.quest1PuzzleActive     = false;
        this.physicalPuzzleSolved   = true;
      } else if (savedProgress?.quest1PhysicalSolved) {
        // Runes aligned, code trial still to do — go straight to the terminal
        this.quest1State.discovered = true;
        this.quest1PuzzleActive     = false;
        this.physicalPuzzleSolved   = true;
      } else {
        // Mid-quest: keep the story and any broken pillar, with fresh runes
        this.quest1State = {
          ...createQuest1State(this.quest1State.pillar || 0),
          discovered: !!savedProgress?.quest1Discovered,
        };
        this.quest1PuzzleActive   = false;
        this.physicalPuzzleSolved = false;
      }

      // ── Normalised bottom-centred frame textures ────────────────────────────
      this.normTextures = {};
      this.idleTexture  = {};

      Object.entries(DIRECTIONS).forEach(([dir, { frameSeq }]) => {
        frameSeq.forEach((phFrame) => {
          const key = `plains-norm-${dir}-${phFrame}`;
          if (!this.textures.exists(key)) {
            const cvs = makeNormalisedCanvas(this, phFrame);
            this.textures.addCanvas(key, cvs);
          }
        });

        this.normTextures[dir] = frameSeq.map((f) => `plains-norm-${dir}-${f}`);
        this.idleTexture[dir]  = `plains-norm-${dir}-${frameSeq[0]}`;
      });

      // ── Walk animations ─────────────────────────────────────────────────────
      Object.entries(DIRECTIONS).forEach(([dir, { frameSeq }]) => {
        if (!this.anims.exists(ANIM_KEYS[dir])) {
          this.anims.create({
            key:       ANIM_KEYS[dir],
            frames:    frameSeq.map((f) => ({ key: `plains-norm-${dir}-${f}`, frame: 0 })),
            frameRate: WALK_FPS,
            repeat:    -1,
          });
        }
      });

      // ── Tilemap ─────────────────────────────────────────────────────────────
      const map = this.make.tilemap({ key: "plains-of-origin" });

      const tsGrass  = map.addTilesetImage("1. Grass and dirt",  "ts-grass");
      const tsWater  = map.addTilesetImage("2. Water",           "ts-water");
      const tsPaths  = map.addTilesetImage("6. Dirt paths",       "ts-paths");
      const tsTrees  = map.addTilesetImage("4. Trees",            "ts-trees");
      const tsRocks  = map.addTilesetImage("3. Rocks and cliffs", "ts-rocks");
      const tsDesert = map.addTilesetImage("8. Desert",           "ts-desert");
      const allTilesets = [tsGrass, tsWater, tsPaths, tsTrees, tsRocks, tsDesert];

      const grassWaterLayer    = map.createLayer("Grasss and Water", allTilesets, 0, 0);
      const pathsLayer         = map.createLayer("Paths", allTilesets, 0, 0);
      const rocksAndTreesLayer = map.createLayer("Rocks and trees", allTilesets, 0, 0);
      const templeLayer        = map.createLayer("Temple", allTilesets, 0, 0);
      this.waterLayer = grassWaterLayer;

      // ── Precise Path-Priority Collisions ────────────────────────────────────
      const mapW = map.width;
      const mapH = map.height;

      for (let y = 0; y < mapH; y++) {
        for (let x = 0; x < mapW; x++) {
          const pathTile = pathsLayer ? pathsLayer.getTileAt(x, y) : null;
          const hasPath  = pathTile && pathTile.index > 0;

          if (pathsLayer) {
            const pTile = pathsLayer.getTileAt(x, y);
            if (pTile) pTile.setCollision(false, false, false, false);
          }

          if (hasPath) {
            if (rocksAndTreesLayer) {
              const rTile = rocksAndTreesLayer.getTileAt(x, y);
              if (rTile) rTile.setCollision(false, false, false, false);
            }
            if (grassWaterLayer) {
              const wTile = grassWaterLayer.getTileAt(x, y);
              if (wTile) wTile.setCollision(false, false, false, false);
            }
          } else {
            if (rocksAndTreesLayer) {
              const rTile = rocksAndTreesLayer.getTileAt(x, y);
              if (rTile) {
                const gid = rTile.index;
                const isRock = gid >= 6021 && gid <= 7524;
                const isTreeTrunk = gid >= 5900 && gid <= 6020;

                if (isRock || isTreeTrunk) {
                  rTile.setCollision(true, true, true, true);
                } else {
                  rTile.setCollision(false, false, false, false);
                }
              }
            }

            if (grassWaterLayer) {
              const wTile = grassWaterLayer.getTileAt(x, y);
              if (wTile) {
                const gid = wTile.index;
                if (gid >= 1509 && gid <= 3012) {
                  wTile.setCollision(true, true, true, true);
                } else {
                  wTile.setCollision(false, false, false, false);
                }
              }
            }
          }

          if (templeLayer) {
            const tTile = templeLayer.getTileAt(x, y);
            if (tTile) {
              if (tTile.index > 0) {
                tTile.setCollision(true, true, true, true);
              } else {
                tTile.setCollision(false, false, false, false);
              }
            }
          }
        }
      }

      // ── Object Layer: Spawn Points & Quest Objects ───────────────────────────
      const objLayer = map.getObjectLayer("Spaw Points");
      const objects  = objLayer ? objLayer.objects : [];

      const spawnObj = objects.find((o) => o.name === "player_spawn");
      let spawnX = spawnObj ? spawnObj.x : 20;
      let spawnY = spawnObj ? spawnObj.y : 84;

      if (
        this.initSaveData?.world?.player?.x &&
        typeof this.initSaveData.world.player.x === "number" &&
        !isNaN(this.initSaveData.world.player.x) &&
        this.initSaveData.world.player.x >= 16 &&
        this.initSaveData.world.player.x <= map.widthInPixels - 16
      ) {
        spawnX = this.initSaveData.world.player.x;
      }

      if (
        this.initSaveData?.world?.player?.y &&
        typeof this.initSaveData.world.player.y === "number" &&
        !isNaN(this.initSaveData.world.player.y) &&
        this.initSaveData.world.player.y >= 16 &&
        this.initSaveData.world.player.y <= map.heightInPixels - 16
      ) {
        spawnY = this.initSaveData.world.player.y;
      }

      // Read Quest 1 Tiled Map Objects
      this.area1ExitObj     = objects.find((o) => o.name === "area1_exit" || o.name === "barrior" || o.name === "barrier");
      this.quest1TriggerObj = objects.find((o) => o.name === "quest1_trigger");
      this.quest1CenterObj  = objects.find((o) => o.name === "quest1_center");
      this.obeliskLeftObj   = objects.find((o) => o.name === "obelisk_left");
      this.obeliskRightObj  = objects.find((o) => o.name === "obelisk_right");

      this.runeObjects = [];
      for (let i = 1; i <= 7; i++) {
        const rObj = objects.find((o) => o.name === `rune_${i}` || (i === 2 && o.name === "rune_"));
        if (rObj) this.runeObjects.push(rObj);
      }

      // ── Create Scaled Player Sprite ─────────────────────────────────────────
      this.player = this.physics.add.sprite(spawnX, spawnY, this.idleTexture.down);
      this.player.setScale(0.17);
      this.player.setCollideWorldBounds(true);
      this.player.body.setSize(BODY_W, BODY_H);
      this.player.body.setOffset(
        (NORM_W - BODY_W) / 2,
        NORM_H - BODY_H
      );

      if (templeLayer)        this.physics.add.collider(this.player, templeLayer);
      if (rocksAndTreesLayer) this.physics.add.collider(this.player, rocksAndTreesLayer);
      if (grassWaterLayer)    this.physics.add.collider(this.player, grassWaterLayer);

      // ── Spawn Soul-Bind Obelisks (Physical map objects, always visible) ───────
      this.obelisks = [];
      if (this.obeliskLeftObj) {
        const obLX = this.obeliskLeftObj.x - 50;
        const obLY = this.obeliskLeftObj.y - 20;
        const obL  = this.add.image(obLX, obLY, "obelisk").setScale(0.12);
        obL.setDepth(obLY);
        obL.setVisible(true);
        this.obelisks.push(obL);
      }
      if (this.obeliskRightObj) {
        const obRX = this.obeliskRightObj.x + 50;
        const obRY = this.obeliskRightObj.y - 20;
        const obR  = this.add.image(obRX, obRY, "obelisk").setScale(0.12);
        obR.setDepth(obRY);
        obR.setVisible(true);
        this.obelisks.push(obR);
      }

      // ── Spawn 7 Rune Stones & Floating Labels ────────────────────────────────
      this.runeSprites = [];
      this.runeLabels  = [];

      this.runeObjects.forEach((rObj, idx) => {
        const dx = (idx - 3) * 14;
        const dy = -Math.sin((idx / 6) * Math.PI) * 22;

        const runeX = rObj.x + dx;
        const runeY = rObj.y + dy;

        const stone = this.add.image(runeX, runeY, "rune-stone").setScale(0.088);
        stone.setDepth(runeY);
        stone.setVisible(true);
        this.runeSprites.push(stone);

        // Dynamic Frequency Value Floating Text
        const label = this.add.text(runeX, runeY - 14, "?", {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: "11px",
          color: "#7090a0",
          backgroundColor: "#0d0f17cc",
          padding: { x: 3, y: 3 },
          align: "center",
          lineSpacing: 3,
        });
        label.setOrigin(0.5, 1);
        label.setDepth(runeY + 500);
        label.setVisible(false); // Hidden until puzzle is activated
        this.runeLabels.push(label);
      });

      // ── Full-Width Area 1 Exit Magical Barrier Coverage ─────────────────────
      const barX = 400;
      const barY = 855;

      audio.playMusic("plains");

      this.barrierVisual = this.add.rectangle(barX, barY, 340, 48, 0x00e5ff, 0.45);
      this.barrierVisual.setDepth(barY);

      this.barrierTween = this.tweens.add({
        targets:  this.barrierVisual,
        alpha:    { from: 0.35, to: 0.70 },
        duration: 1200,
        yoyo:     true,
        repeat:   -1,
        ease:     "Sine.easeInOut",
      });

      // Solid physics body blocking 100% of Area 1 exit corridor
      this.barrierBody = this.add.rectangle(barX, barY, 340, 48, 0x000000, 0);
      this.physics.add.existing(this.barrierBody, true);
      this.barrierCollider = this.physics.add.collider(this.player, this.barrierBody);

      // If already solved, remove barrier immediately
      if (this.quest1State.solved) {
        if (this.barrierVisual) this.barrierVisual.setVisible(false);
        if (this.barrierCollider) this.physics.world.removeCollider(this.barrierCollider);
        if (this.barrierBody) this.barrierBody.destroy();
      }

      // ── Dialogue UI & Interactive Overlay System ───────────────────────────
      this.createDialogueUI();

      // ── Input Controls ──────────────────────────────────────────────────────
      this.cursors  = this.input.keyboard.createCursorKeys();
      this.wasd     = this.input.keyboard.addKeys({
        up:    Phaser.Input.Keyboard.KeyCodes.W,
        down:  Phaser.Input.Keyboard.KeyCodes.S,
        left:  Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
      });
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.eKey     = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.qKey     = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
      this.fKey     = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);

      // In story order: each one opens when the one before it is solved
      this.quests = [MistCorridorQuest, ArtilleryQuest, SiegeQuest, ArmyQuest]
        .map((Quest) => new Quest(this, map, savedProgress));
      this.quests.forEach((quest, i) => {
        if (i === 0 || this.quests[i - 1].isSolved) quest.open(true);
      });

      this.lastFacing  = "down";
      this.currentAnim = null;

      // ── Physics World Bounds & Camera Setup ─────────────────────────────────
      this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
      this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
      this.cameras.main.setZoom(1.23);
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

      this.layoutUI();
      this.scale.on("resize", this.layoutUI, this);

      // ── Trigger Original Plains Introductory Title Card Event ───────────────
      if (!this.hasSeenPlainsIntro) {
        this.hasSeenPlainsIntro = true;
        this.showTitleCard("PLAINS OF ORIGINS", "an ancient expanse beyond the Gate");
      }

      // Sync labels & HUD card state
      this.updateRuneLabels();
      this.refreshObelisks();

      // Listen for code-trial-passed event from React overlay
      const handleCodeTrialPassed = ({ challengeId } = {}) => {
        if (challengeId === "two-pointers" && !this.quest1State?.solved) {
          this.handleCodeTrialSuccess();
        } else {
          this.quests.find((quest) => quest.challengeId === challengeId)?.handleCodePassed();
        }
      };
      gameEvents.on("code-trial-passed", handleCodeTrialPassed);

      const handleReactCloseCodeTrial = () => {
        this.isCodeTrialOpen = false;
      };
      gameEvents.on("close-code-trial", handleReactCloseCodeTrial);

      // Runs on "destroy" too: quitting destroys the game without a "shutdown"
      const cleanup = () => {
        this.events.off("shutdown", cleanup);
        this.events.off("destroy", cleanup);
        gameEvents.off("code-trial-passed", handleCodeTrialPassed);
        gameEvents.off("close-code-trial", handleReactCloseCodeTrial);
        this.scale.off("resize", this.layoutUI, this);
        this.quests.forEach((quest) => quest.destroy());
      };
      this.events.once("shutdown", cleanup);
      this.events.once("destroy", cleanup);

      window.dispatchEvent(new CustomEvent("algoverse:plains-arrived"));
      this.triggerAutosave();
    } catch (error) {
      console.error("[PLAINS FATAL ERROR]", error, error?.stack);
    }
  }

  // ─── Location Title Card ───────────────────────────────────────────────────
  showTitleCard(title, subtitle) {
    const { width, height } = this.scale;

    const titleText = this.add.text(width / 2, height / 2 - 20, title, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "18px",
      color: "#d2b978",
      stroke: "#3a2e14",
      strokeThickness: 4,
      shadow: { offsetX: 0, offsetY: 0, color: "#ffcc6640", blur: 18, fill: true },
    });
    titleText.setOrigin(0.5, 0.5);
    titleText.setScrollFactor(0);
    titleText.setDepth(4000);
    titleText.setAlpha(0);

    const subtitleText = this.add.text(width / 2, height / 2 + 16, subtitle, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "10px",
      color: "#e6d9ae",
      stroke: "#2a210e",
      strokeThickness: 4,
    });
    subtitleText.setOrigin(0.5, 0.5);
    subtitleText.setScrollFactor(0);
    subtitleText.setDepth(4000);
    subtitleText.setAlpha(0);

    this.tweens.add({
      targets: [titleText, subtitleText],
      alpha: 1,
      duration: 800,
      ease: "Power2",
      onComplete: () => {
        this.time.delayedCall(2200, () => {
          this.tweens.add({
            targets: [titleText, subtitleText],
            alpha: 0,
            duration: 800,
            ease: "Power2",
            onComplete: () => {
              titleText.destroy();
              subtitleText.destroy();
            },
          });
        });
      },
    });
  }

  createDialogueUI() {
    // Screen positions are set in layoutUI()
    this.dialogueBoxGraphics = this.add.graphics();
    this.dialogueBoxGraphics.setScrollFactor(0);
    this.dialogueBoxGraphics.setDepth(2000);
    this.dialogueBoxGraphics.setVisible(false);

    this.dialogueSpeakerUI = this.add.text(0, 0, "", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "11px",
      color: "#f0e0a0",
    });
    this.dialogueSpeakerUI.setScrollFactor(0);
    this.dialogueSpeakerUI.setDepth(2001);
    this.dialogueSpeakerUI.setVisible(false);

    this.dialogueTextUI = this.add.text(0, 0, "", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "9px",
      color: "#e8dfc4",
      lineSpacing: 4,
    });
    this.dialogueTextUI.setScrollFactor(0);
    this.dialogueTextUI.setDepth(2001);
    this.dialogueTextUI.setVisible(false);

    this.dialogueIndicatorUI = this.add.text(0, 0, "ENTER  Continue        SPACE  Skip", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "8px",
      color: "#00e5ff",
    });
    this.dialogueIndicatorUI.setOrigin(1, 0);
    this.dialogueIndicatorUI.setScrollFactor(0);
    this.dialogueIndicatorUI.setDepth(2001);
    this.dialogueIndicatorUI.setVisible(false);

    this.promptTextUI = this.add.text(0, 0, "[E] Inspect the strange barrier", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "10px",
      color: "#00e5ff",
      backgroundColor: "#0d0f17dd",
      padding: { x: 14, y: 8 },
    });
    this.promptTextUI.setOrigin(0.5, 0.5);
    this.promptTextUI.setScrollFactor(0);
    this.promptTextUI.setDepth(3000);
    this.promptTextUI.setVisible(false);

    // ── 1. Stone Platform HUD Panel: Required Frequency ──────────────────────
    this.objectiveCardUI = this.add.text(437, 270, "", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "10px",
      color: "#00e5ff",
      align: "center",
      backgroundColor: "#0d0f17ee",
      padding: { x: 12, y: 8 }, lineSpacing: 6,
      shadow: { offsetX: 0, offsetY: 0, color: "#00e5ff60", blur: 10, fill: true },
    });
    this.objectiveCardUI.setOrigin(0.5, 0.5);
    this.objectiveCardUI.setDepth(5000);
    this.objectiveCardUI.setVisible(false);

    // ── 2. Stone Platform HUD Panel: Move & Activate Controls ────────────────
    this.controlsCardUI = this.add.text(437, 305, "", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "9px",
      color: "#00e5ff",
      align: "center",
      backgroundColor: "#0d0f17ee",
      padding: { x: 10, y: 7 }, lineSpacing: 6,
      shadow: { offsetX: 0, offsetY: 0, color: "#00e5ff40", blur: 8, fill: true },
    });
    this.controlsCardUI.setOrigin(0.5, 0.5);
    this.controlsCardUI.setDepth(5000);
    this.controlsCardUI.setVisible(false);
  }

  // Camera zoom also scales fixed UI around the screen centre, so UI must stay
  // inside the visible area (screen size / zoom), not the raw screen size.
  layoutUI() {
    const { width, height } = this.scale;
    const zoom    = this.cameras.main.zoom || 1;
    const visW    = width / zoom;
    const visH    = height / zoom;
    const centerX = width / 2;
    const bottom  = height / 2 + visH / 2;

    const boxW = Math.min(640, visW - 40);
    const boxH = 125;
    const boxX = centerX - boxW / 2;
    const boxY = bottom - boxH - 20;

    this.dialogueBoxGraphics.clear();
    this.dialogueBoxGraphics.fillStyle(0x0d0f17, 0.92);
    this.dialogueBoxGraphics.fillRoundedRect(boxX, boxY, boxW, boxH, 8);
    this.dialogueBoxGraphics.lineStyle(2, 0x00e5ff, 0.7);
    this.dialogueBoxGraphics.strokeRoundedRect(boxX, boxY, boxW, boxH, 8);

    this.dialogueSpeakerUI.setPosition(boxX + 16, boxY + 10);
    this.dialogueTextUI.setPosition(boxX + 16, boxY + 32);
    this.dialogueTextUI.setWordWrapWidth(boxW - 32);
    this.dialogueIndicatorUI.setPosition(boxX + boxW - 16, boxY + boxH - 16);

    this.promptTextUI.setPosition(centerX, bottom - 60);
    this.quests.forEach((quest) => quest.layout());
  }

  updateObjectiveCard() {
    if (!this.objectiveCardUI) return;

    if (!this.quest1PuzzleActive) {
      this.objectiveCardUI.setVisible(false);
      if (this.controlsCardUI) this.controlsCardUI.setVisible(false);
      return;
    }

    const centerX = this.quest1CenterObj ? this.quest1CenterObj.x : 437;
    const centerY = this.quest1CenterObj ? this.quest1CenterObj.y : 289;

    if (this.quest1State?.solved) {
      this.objectiveCardUI.setPosition(centerX, centerY);
      this.objectiveCardUI.setText("QUEST I — SOLVED: Path Open!");
      this.objectiveCardUI.setVisible(true);
      if (this.controlsCardUI) this.controlsCardUI.setVisible(false);
      return;
    }

    const { target, pillar } = this.quest1State;
    // The first pillar shows the sum; the second leaves it to the player
    const sumLine = pillar === 0 ? `CURRENT SUM: ${currentSum(this.quest1State)}` : "CURRENT SUM: ???";

    // Display Required Frequency on the upper portion of the stone structure
    this.objectiveCardUI.setPosition(centerX, centerY - 34);
    this.objectiveCardUI.setText(`PILLAR ${pillar + 1} OF ${PILLAR_COUNT}\nTARGET SUM: ${target}\n${sumLine}`);
    this.objectiveCardUI.setVisible(true);

    // Display Controls on the lower portion of the stone structure
    if (this.controlsCardUI) {
      this.controlsCardUI.setPosition(centerX, centerY + 32);
      this.controlsCardUI.setText("[A] Release L  [D] Release R\n[ENTER] Strike  [Q] Leave");
      this.controlsCardUI.setVisible(true);
    }
  }

  updateRuneLabels() {
    if (!this.runeLabels || this.runeLabels.length === 0) return;

    if (!this.quest1PuzzleActive || !this.quest1State) {
      this.runeLabels.forEach((label) => label.setVisible(false));
      this.runeSprites.forEach((stone) => stone.setAlpha(1));
      if (this.objectiveCardUI) this.objectiveCardUI.setVisible(false);
      if (this.controlsCardUI) this.controlsCardUI.setVisible(false);
      return;
    }

    const { frequencies, leftIndex, rightIndex, solved } = this.quest1State;

    this.runeLabels.forEach((label, idx) => {
      label.setVisible(true);
      const isReleased = idx < leftIndex || idx > rightIndex;
      this.runeSprites[idx]?.setAlpha(isReleased ? 0.3 : 1);

      if (solved) {
        label.setText(`${frequencies[idx]}`);
        label.setColor("#00ffcc");
        label.setBackgroundColor("#0d0f17ee");
      } else if (idx === leftIndex) {
        label.setText(`L\n${frequencies[idx]}`);
        label.setColor("#00e5ff");
        label.setBackgroundColor("#003847ee");
      } else if (idx === rightIndex) {
        label.setText(`R\n${frequencies[idx]}`);
        label.setColor("#f0e0a0");
        label.setBackgroundColor("#4a3800ee");
      } else if (isReleased) {
        label.setText(`${frequencies[idx]}`);
        label.setColor("#56616b");
        label.setBackgroundColor("#0d0f1799");
      } else {
        label.setText("?");
        label.setColor("#7090a0");
        label.setBackgroundColor("#0d0f17cc");
      }
    });

    this.updateObjectiveCard();
  }

  // ─── STEP 1: Inspect Barrier Handler ──────────────────────────────────────
  handleBarrierInspection() {
    if (this.hasInspectedBarrier || this.isEncounterActive) return;

    this.hasInspectedBarrier = true; // Set IMMEDIATELY so state persists!
    this.isEncounterActive    = true;
    this.activeDialogueType   = 'barrier';
    if (this.promptTextUI) this.promptTextUI.setVisible(false);

    if (this.player && this.player.body) {
      this.player.body.setVelocity(0, 0);
    }

    this.startDialogue(BARRIER_INSPECTION_DIALOGUE, () => {
      this.activeDialogueType = null;
      this.isEncounterActive = false;
      this.triggerAutosave();
    });
  }

  // ─── STEP 2: Inspect Ruins Story Explanation Handler ──────────────────────
  handleQuest1Discovery() {
    if (!this.hasInspectedBarrier || this.quest1State?.discovered || this.isEncounterActive) return;

    this.isEncounterActive  = true;
    this.activeDialogueType = 'ruin';
    if (this.promptTextUI) this.promptTextUI.setVisible(false);

    if (this.player && this.player.body) {
      this.player.body.setVelocity(0, 0);
    }

    this.cameras.main.flash(400, 0, 229, 255);

    this.startDialogue(DISCOVERY_DIALOGUE, () => {
      if (this.quest1State) {
        this.quest1State.discovered = true; // Story done — now show [E] Begin Trial prompt
      }
      this.activeDialogueType = null;
      this.quest1PuzzleActive = false; // Trial NOT yet active — player must press [E] again
      this.isEncounterActive   = false;

      this.updateRuneLabels();
      this.triggerAutosave();
    });
  }

  // ─── STEP 3: Begin Trial Handler (after ruin story, player presses [E]) ────
  handleBeginTrial() {
    if (this.quest1PuzzleActive || this.isEncounterActive || this.quest1State?.solved) return;
    if (!this.quest1State?.discovered) return;

    this.quest1PuzzleActive = true;
    audio.sfx("reveal");
    this.cameras.main.flash(300, 0, 229, 255);
    this.focusCameraOnRunes();
    this.updateRuneLabels();

    if (this.quest1State.pillar === 0 && !this.hasHeardTrialRules) {
      this.hasHeardTrialRules = true;
      this.startDialogue(TRIAL_RULES_DIALOGUE);
    }
  }

  /** Lets the player walk away; the same runes are waiting when they return. */
  leaveTrial() {
    this.quest1PuzzleActive = false;
    this.updateRuneLabels();
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
  }

  focusCameraOnRunes() {
    const x = this.quest1CenterObj?.x ?? 437;
    this.cameras.main.stopFollow();
    this.cameras.main.pan(x, 180, 500, "Sine.easeInOut");
  }

  /** A broken pillar goes dark. */
  refreshObelisks() {
    const { solved, pillar } = this.quest1State;
    const broken = solved || this.physicalPuzzleSolved ? PILLAR_COUNT : pillar;
    this.obelisks.forEach((obelisk, i) => {
      if (i < broken) obelisk.setTint(0x55606a).setAlpha(0.75);
      else obelisk.clearTint().setAlpha(1);
    });
  }

  // ─── Two-Pointer Navigation & Immediate Activation Handlers ──────────────
  releaseRune(side) {
    if (this.isDialogueActive || this.isEncounterActive || !this.quest1PuzzleActive) return;

    if (!canMove(this.quest1State)) {
      this.triggerPuzzleFailure("Only two runes remain, and they do not answer.");
      return;
    }
    this.quest1State = movePointer(this.quest1State, side);
    audio.sfx("move");
    this.updateRuneLabels();
  }

  // Strike the two held runes together
  confirmActivationAttempt() {
    if (this.isDialogueActive || this.isEncounterActive || !this.quest1PuzzleActive) return;

    if (currentSum(this.quest1State) !== this.quest1State.target) {
      this.triggerPuzzleFailure("The pillar holds.");
    } else if (this.quest1State.pillar < PILLAR_COUNT - 1) {
      this.handlePillarBroken();
    } else {
      this.handlePuzzleSuccess();
    }
  }

  handlePillarBroken() {
    audio.sfx("success");
    this.cameras.main.flash(400, 0, 229, 255);
    this.quest1State = { ...createQuest1State(this.quest1State.pillar + 1), discovered: true };
    this.refreshObelisks();
    this.triggerAutosave();
    this.startDialogue(FIRST_PILLAR_DIALOGUE, () => this.updateRuneLabels());
  }

  handlePuzzleSuccess() {
    this.physicalPuzzleSolved = true;
    this.quest1PuzzleActive   = false;
    audio.sfx("success");
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.updateRuneLabels();
    this.triggerAutosave();

    // Visual resonance pulse from runes to obelisks
    this.cameras.main.flash(500, 0, 229, 255);
    this.runeSprites.forEach((stone) => {
      this.tweens.add({
        targets: stone,
        scale: 0.12,
        duration: 400,
        yoyo: true,
        repeat: 2,
      });
    });

    this.obelisks.forEach((ob) => {
      this.tweens.add({
        targets: ob,
        alpha: { from: 0.4, to: 1.0 },
        duration: 300,
        yoyo: true,
        repeat: 2,
        onComplete: () => this.refreshObelisks(),
      });
    });

    // Play dialogue acknowledging physical success, then open Code Trial terminal
    this.startDialogue(PHYSICAL_SUCCESS_DIALOGUE, () => this.openCodeTerminal());
  }

  openCodeTerminal(challengeId = "two-pointers") {
    this.isCodeTrialOpen = true;
    gameEvents.emit("open-code-trial", { challengeId });
  }

  closeCodeTerminal() {
    gameEvents.emit("close-code-trial");
  }

  handleCodeTrialSuccess() {
    if (this.quest1State?.solved) return;
    this.quest1State.solved = true;
    this.quest1PuzzleActive = false;
    this.updateRuneLabels();
    this.triggerAutosave(); // save now, not after the closing dialogue

    // Close code trial overlay
    this.time.delayedCall(800, () => {
      gameEvents.emit("close-code-trial");
      gameEvents.emit("progression-update", {
        quest1Solved: true,
        twoPointersUnlocked: true,
        gateUnlocked: true,
      });

      audio.sfx("gate");

      // Visual fade effect on Area 1 Exit Barrier
      if (this.barrierVisual) {
        this.tweens.add({
          targets: this.barrierVisual,
          alpha: 0,
          duration: 800,
          onComplete: () => {
            if (this.barrierVisual) this.barrierVisual.destroy();
          },
        });
      }
      if (this.barrierCollider) {
        this.physics.world.removeCollider(this.barrierCollider);
      }
      if (this.barrierBody) {
        this.barrierBody.destroy();
      }

      // Play final short Grandmaster dialogue acknowledging completion
      this.time.delayedCall(600, () => {
        this.startDialogue(CODE_SUCCESS_DIALOGUE, () => {
          this.triggerAutosave();
        });
      });
    });
  }

  triggerPuzzleFailure(outcome) {
    audio.sfx("wrong");
    this.cameras.main.flash(400, 255, 60, 60);

    this.startDialogue([
      { speaker: "Grandmaster", text: outcome },
      { speaker: "Grandmaster", text: explainFailure(this.quest1State) },
      { speaker: "Grandmaster", text: "The runes take new voices. Listen again." },
    ], () => {
      // Only the current pillar restarts
      this.quest1State = { ...createQuest1State(this.quest1State.pillar), discovered: true };
      this.updateRuneLabels();
    });
  }

  // ─── Dialogue System ───────────────────────────────────────────────────────
  startDialogue(entries, onComplete = null) {
    if (!entries || entries.length === 0) return;

    this.isDialogueActive     = true;
    this.currentDialogue      = entries;
    this.currentDialogueIdx   = 0;
    this.onDialogueEnd        = onComplete;

    this.promptTextUI.setVisible(false);
    this.dialogueBoxGraphics.setVisible(true);
    this.dialogueSpeakerUI.setVisible(true);
    this.dialogueTextUI.setVisible(true);
    this.dialogueIndicatorUI.setVisible(true);

    this.displayDialogueEntry();
  }

  displayDialogueEntry() {
    const entry = this.currentDialogue[this.currentDialogueIdx];
    if (!entry) return;
    audio.sfx("talk");

    if (this.typewriterTimer) {
      this.typewriterTimer.remove();
      this.typewriterTimer = null;
    }

    const speakerName = entry.speaker.toUpperCase();
    this.dialogueSpeakerUI.setText(speakerName);

    if (speakerName === "GRANDMASTER") {
      this.dialogueSpeakerUI.setColor("#f0e0a0");
    } else {
      this.dialogueSpeakerUI.setColor("#00e5ff");
    }

    this.typewriterFullText = entry.text;
    this.isTypewriterDone   = false;
    this.dialogueTextUI.setText("");

    let charIdx = 0;
    this.typewriterTimer = this.time.addEvent({
      delay: TYPEWRITER_SPEED,
      repeat: this.typewriterFullText.length - 1,
      callback: () => {
        charIdx++;
        this.dialogueTextUI.setText(this.typewriterFullText.substring(0, charIdx));
        if (charIdx >= this.typewriterFullText.length) {
          this.isTypewriterDone = true;
          this.typewriterTimer  = null;
        }
      },
    });
  }

  advanceDialogue() {
    if (!this.isDialogueActive) return;

    if (!this.isTypewriterDone) {
      if (this.typewriterTimer) {
        this.typewriterTimer.remove();
        this.typewriterTimer = null;
      }
      this.dialogueTextUI.setText(this.typewriterFullText);
      this.isTypewriterDone = true;
      return;
    }

    this.currentDialogueIdx++;
    if (this.currentDialogueIdx < this.currentDialogue.length) {
      this.displayDialogueEntry();
    } else {
      this.closeDialogue();
    }
  }

  skipDialogue() {
    if (!this.isDialogueActive && !this.isEncounterActive) return;

    if (this.typewriterTimer) {
      this.typewriterTimer.remove();
      this.typewriterTimer = null;
    }

    this.tweens.killTweensOf(this.cameras.main);
    // During a puzzle the camera stays on it
    if (this.player && !this.quest1PuzzleActive && !this.quests.some((quest) => quest.isActive)) {
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    }

    // Advance ONLY the flag for whichever dialogue is currently playing
    const dtype = this.activeDialogueType;
    this.activeDialogueType = null;

    if (dtype === 'barrier') {
      // Skipped barrier dialogue — mark barrier done only
      this.hasInspectedBarrier = true;
    } else if (dtype === 'ruin') {
      // Skipped ruin discovery dialogue — mark discovered, NOT puzzle active
      if (this.quest1State) this.quest1State.discovered = true;
      this.quest1PuzzleActive = false; // Player must still press [E] Begin Trial
    }
    // For any other dialogue (intro, etc.) skip does nothing to quest flags

    this.isEncounterActive = false;
    this.closeDialogue();
    this.updateRuneLabels();
    this.triggerAutosave();
  }

  closeDialogue() {
    if (this.typewriterTimer) {
      this.typewriterTimer.remove();
      this.typewriterTimer = null;
    }

    this.isDialogueActive     = false;
    this.currentDialogue      = [];
    this.currentDialogueIdx   = 0;

    this.dialogueBoxGraphics.setVisible(false);
    this.dialogueSpeakerUI.setVisible(false);
    this.dialogueTextUI.setVisible(false);
    this.dialogueIndicatorUI.setVisible(false);

    if (typeof this.onDialogueEnd === "function") {
      const callback = this.onDialogueEnd;
      this.onDialogueEnd = null;
      callback();
    }
  }

  triggerAutosave() {
    // Save the sprite position, since that's what create() restores. The physics
    // body sits at the feet, so saving its centre would shift the player each load.
    const pX = this.player ? this.player.x : null;
    const pY = this.player ? this.player.y : null;

    gameEvents.emit("autosave", {
      progression: {
        hasTriggeredSealedGate:       true,
        hasCompletedGrandmasterIntro: true,
        hasCompletedBriefing:         true,
        binaryPhysicalTrialCompleted: true,
        binaryCodeTrialCompleted:     true,
        grandmasterPostTrialDone:     true,
        gateUnlocked:                 true,
        plainsDiscovered:             true,
        hasSeenPlainsIntro:           !!this.hasSeenPlainsIntro,
        hasInspectedBarrier:          !!this.hasInspectedBarrier,
        quest1Discovered:             !!this.quest1State?.discovered,
        quest1PhysicalSolved:         !!this.physicalPuzzleSolved,
        quest1Solved:                 !!this.quest1State?.solved,
        twoPointersUnlocked:          !!this.quest1State?.solved,
        quest1Data:                   this.quest1State || null,
        ...Object.assign({}, ...this.quests.map((quest) => quest.getProgress())),
      },
      world: {
        scene: "PlainsOfOriginsScene",
        player: { x: pX, y: pY },
      },
    });
  }

  /** Returns true while a quest's puzzle holds the hero still. */
  updateQuests(feetX, feetY) {
    audio.playMusic(this.quests.map((quest) => quest.musicAt(feetX, feetY)).find(Boolean) ?? "plains");

    for (const quest of this.quests) {
      if (!quest.isOpen) quest.open();
      if (quest.update(feetX, feetY)) return true;
      if (!quest.isSolved) return false;
    }
    return false;
  }

  stopPlayer() {
    const { player } = this;
    if (player.body) player.body.setVelocity(0, 0);
    if (this.currentAnim) {
      player.anims.stop();
      player.setTexture(this.idleTexture[this.lastFacing]);
      this.currentAnim = null;
    }
  }

  update() {
    // Dialogue Controls
    if (this.isDialogueActive || this.isEncounterActive) {
      if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
        this.advanceDialogue();
        return;
      }
      if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        this.skipDialogue();
        return;
      }
    }

    const { player, cursors, wasd } = this;
    if (!player) return;

    // Freeze player movement during dialogue and while coding
    if (this.isEncounterActive || this.isDialogueActive || this.isCodeTrialOpen) {
      this.stopPlayer();
      return;
    }

    // ── Interactive Proximity Check for Barrier / Quest 1 Discovery ────────────
    const pFeetX = player.body ? player.body.center.x : player.x;
    const pFeetY = player.body ? player.body.bottom : player.y;

    // Focused barrier inspection range (~75px)
    const barX = this.area1ExitObj ? this.area1ExitObj.x : 400;
    const barY = this.area1ExitObj ? this.area1ExitObj.y : 855;
    const distToBarrier = Phaser.Math.Distance.Between(pFeetX, pFeetY, barX, barY);
    const inBarrierRange = distToBarrier <= 75 || (Math.abs(pFeetY - barY) <= 50 && Math.abs(pFeetX - barX) <= 120);

    // Ruins platform range (~160px)
    const centerX  = this.quest1CenterObj ? this.quest1CenterObj.x : 437;
    const centerY  = this.quest1CenterObj ? this.quest1CenterObj.y : 289;
    const triggerX = this.quest1TriggerObj ? this.quest1TriggerObj.x : 442;
    const triggerY = this.quest1TriggerObj ? this.quest1TriggerObj.y : 461;

    const distToCenter  = Phaser.Math.Distance.Between(pFeetX, pFeetY, centerX, centerY);
    const distToTrigger = Phaser.Math.Distance.Between(pFeetX, pFeetY, triggerX, triggerY);
    const inRuinRange   = distToCenter <= 220 || distToTrigger <= 220 || (pFeetX >= 280 && pFeetX <= 600 && pFeetY >= 160 && pFeetY <= 520);

    if (!this.hasInspectedBarrier) {
      // ── STEP 1: Walk to barrier → [E] Inspect the strange barrier ────────────
      if (inBarrierRange) {
        if (this.promptTextUI) {
          this.promptTextUI.setText("[E] Inspect the strange barrier");
          this.promptTextUI.setVisible(true);
        }
        if (Phaser.Input.Keyboard.JustDown(this.eKey)) {
          if (this.promptTextUI) this.promptTextUI.setVisible(false);
          this.handleBarrierInspection();
          return;
        }
      } else {
        if (this.promptTextUI) this.promptTextUI.setVisible(false);
      }

    } else if (this.hasInspectedBarrier && !this.quest1State?.discovered && !this.quest1State?.solved) {
      // ── STEP 2: Walk to ruins → [E] Inspect the strange ruin → story plays ───
      if (inRuinRange) {
        if (this.promptTextUI) {
          this.promptTextUI.setText("[E] Inspect the strange ruin");
          this.promptTextUI.setVisible(true);
        }
        if (Phaser.Input.Keyboard.JustDown(this.eKey)) {
          if (this.promptTextUI) this.promptTextUI.setVisible(false);
          this.handleQuest1Discovery();
          return;
        }
      } else {
        if (this.promptTextUI) this.promptTextUI.setVisible(false);
      }

    } else if (this.hasInspectedBarrier && this.quest1State?.discovered && !this.quest1PuzzleActive && !this.quest1State?.solved) {
      if (this.physicalPuzzleSolved) {
        // Physical puzzle solved → [E] Open Two Pointer Code Terminal
        if (inRuinRange) {
          if (this.promptTextUI) {
            this.promptTextUI.setText("[E] Open Two Pointer Code Terminal");
            this.promptTextUI.setVisible(true);
          }
          if (Phaser.Input.Keyboard.JustDown(this.eKey)) {
            if (this.promptTextUI) this.promptTextUI.setVisible(false);
            this.openCodeTerminal();
            return;
          }
        } else {
          if (this.promptTextUI) this.promptTextUI.setVisible(false);
        }
      } else {
        // ── STEP 3: Ruin story done → [E] Begin Soul-Bind Trial ──────────────────
        if (inRuinRange) {
          if (this.promptTextUI) {
            this.promptTextUI.setText(this.quest1State.pillar > 0 ? "[E] Face the second pillar" : "[E] Begin Soul-Bind Trial");
            this.promptTextUI.setVisible(true);
          }
          if (Phaser.Input.Keyboard.JustDown(this.eKey)) {
            if (this.promptTextUI) this.promptTextUI.setVisible(false);
            this.handleBeginTrial();
            return;
          }
        } else {
          if (this.promptTextUI) this.promptTextUI.setVisible(false);
        }
      }

    } else if (this.quest1PuzzleActive && !this.quest1State?.solved) {
      // ── STEP 4: Trial active — controls live (HUD shows top target + bottom controls) ─
      if (this.promptTextUI) this.promptTextUI.setVisible(false);
      this.updateObjectiveCard();
      this.updateRuneLabels();

      if (Phaser.Input.Keyboard.JustDown(wasd.left) || Phaser.Input.Keyboard.JustDown(cursors.left)) {
        this.releaseRune("left");
      } else if (Phaser.Input.Keyboard.JustDown(wasd.right) || Phaser.Input.Keyboard.JustDown(cursors.right)) {
        this.releaseRune("right");
      } else if (Phaser.Input.Keyboard.JustDown(this.enterKey) || Phaser.Input.Keyboard.JustDown(this.eKey)) {
        this.confirmActivationAttempt();
      } else if (Phaser.Input.Keyboard.JustDown(this.qKey)) {
        this.leaveTrial();
      }

      // A/D and the arrows drive the pointers here, so the hero stands still
      this.stopPlayer();
      return;
    } else {
      if (this.promptTextUI) this.promptTextUI.setVisible(false);
    }

    if (this.quest1State.solved && this.updateQuests(pFeetX, pFeetY)) {
      this.stopPlayer();
      return;
    }

    // Dynamic depth sorting based on feet position
    if (player.body) {
      player.setDepth(player.body.center.y);
    } else {
      player.setDepth(player.y);
    }

    // Movement controls
    const movingUp    = cursors.up.isDown    || wasd.up.isDown;
    const movingDown  = cursors.down.isDown  || wasd.down.isDown;
    const movingLeft  = cursors.left.isDown  || wasd.left.isDown;
    const movingRight = cursors.right.isDown || wasd.right.isDown;

    let vx = 0;
    let vy = 0;
    if (movingLeft)  vx -= 1;
    if (movingRight) vx += 1;
    if (movingUp)    vy -= 1;
    if (movingDown)  vy += 1;

    const isMoving = vx !== 0 || vy !== 0;

    if (vx !== 0 && vy !== 0) {
      const INV_SQRT2 = 0.7071067811865476;
      vx *= INV_SQRT2;
      vy *= INV_SQRT2;
    }

    player.body.setVelocity(vx * MOVE_SPEED, vy * MOVE_SPEED);

    if (isMoving) {
      if (vy < 0)      this.lastFacing = "up";
      else if (vy > 0) this.lastFacing = "down";
      else if (vx < 0) this.lastFacing = "left";
      else             this.lastFacing = "right";
    } else {
      player.body.setVelocity(0, 0);
    }

    const targetAnim = isMoving ? ANIM_KEYS[this.lastFacing] : null;

    if (targetAnim !== this.currentAnim) {
      if (targetAnim) {
        player.anims.play(targetAnim);
      } else {
        player.anims.stop();
        player.setTexture(this.idleTexture[this.lastFacing]);
      }
      this.currentAnim = targetAnim;
    }
  }
}
