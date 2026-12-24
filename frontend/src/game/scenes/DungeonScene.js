import Phaser from "phaser";
import playerSpritesheet      from "../../../../assets/sprites/player/player-spritesheet.png";
import grandmasterImage       from "../../../../assets/characters/grandmaster/grandmaster-idle.png";
import binaryRuneImage        from "../../../../assets/trials/binary-search/binary-rune.png";
import dungeonMapJson         from "../../../../assets/maps/dungeon/maps/dungeon-01.json";
import tilesetMain            from "../../../../assets/maps/dungeon/tilesets/Tiny Top Down 32x32.png";
import tilesetDecor           from "../../../../assets/maps/dungeon/tilesets/dungoen_tileset_png.png";
import { gameEvents }         from "../events/gameEvents";
import { audio }              from "../audio/audioManager";
import { Footsteps } from "../audio/footsteps";
import { makeClickable, wayToPointer } from "../controls";
import { Guide, KeyReport }   from "../guide";
import { createBinaryTrial, readStone, getFailureHint, MAX_LOOKS, STONE_COUNT } from "../puzzles/binaryTrial";

// ─── Verified directional row mapping (1024×1536, 3 cols × 4 rows, 341×384) ──
const DIRECTIONS = {
  down:  { frameSeq: [1, 0, 1, 2] },
  up:    { frameSeq: [4, 3, 4, 5] },
  right: { frameSeq: [7, 6, 7, 8] },
  left:  { frameSeq: [10, 9, 10, 11] },
};

const ANIM_KEYS = {
  down:  "walk-down",
  up:    "walk-up",
  right: "walk-right",
  left:  "walk-left",
};

// ─── Tunable constants ────────────────────────────────────────────────────────
const MOVE_SPEED = 160;   // pixels/second at rendered scale
const WALK_FPS   = 6;     // animation frames per second

// ─── Sprite-sheet geometry (must match preload) ───────────────────────────────
const FRAME_W         = 341;
const FRAME_H         = 384;
const ALPHA_THRESHOLD = 10;

// ─── Normalised canvas dimensions ────────────────────────────────────────────
const NORM_W = 200;
const NORM_H = 400;

// ─── Player physics body size ─────────────────────────────────────────────────
const BODY_W = 20;  // physics body width (px at world scale)
const BODY_H = 14;  // physics body height — just the feet

// ─── Tileset names — MUST match `name` attribute in the TSX / JSON ────────────
const TS_MAIN  = "Tiny Top Down Tiles";
const TS_DECOR = "decorations";

// ─── Tiled layer names — exact case from the TMX ─────────────────────────────
const LAYER_FLOOR  = "floor";
const LAYER_WALLS  = "walls";
const LAYER_DECOR  = "decorations";
const LAYER_OBJ    = "objects";

// ─── Interaction defaults ────────────────────────────────────────────────────
const INTERACTION_RADIUS = 48; // proximity radius in pixels around object

// ─── Sealed Door Story Dialogue ──────────────────────────────────────────────
const DOOR_STORY_DIALOGUE = [
  { speaker: "???", text: "You expected it to open?" },
  { speaker: "Hero", text: "It's a DOOR." },
  { speaker: "???", text: "It is a gate. Doors have manners." },
  { speaker: "Hero", text: "Who said that?" },
  { speaker: "???", text: "I did. Behind you. I have been here the whole time. I waved." },
];

// ─── Grandmaster Dialogue Data ───────────────────────────────────────────────
const GRANDMASTER_INTRO_DIALOGUE = [
  { speaker: "Grandmaster", text: "Interesting." },
  { speaker: "Hero", text: "What's interesting?" },
  { speaker: "Grandmaster", text: "You survived the fall." },
  { speaker: "Hero", text: "WHAT fall? Where am I?" },
  { speaker: "Grandmaster", text: "You remember nothing?" },
  { speaker: "Hero", text: "I remember waking up here. That's about it." },
  { speaker: "Grandmaster", text: "Then perhaps that is a mercy. It was not an elegant fall." },
  { speaker: "Hero", text: "Can you stop speaking in riddles and tell me how to open this gate?" },
  { speaker: "Grandmaster", text: "I cannot." },
  { speaker: "Hero", text: "Great." },
  { speaker: "Grandmaster", text: "But you can." },
  { speaker: "Hero", text: "HOW?" },
  { speaker: "Grandmaster", text: "This place was not built to keep you in." },
  { speaker: "Grandmaster", text: "It was built to decide whether you should be allowed to continue." },
  { speaker: "Hero", text: "And who decides that?" },
  { speaker: "Grandmaster", text: "Some stones." },
  { speaker: "Hero", text: "...Stones." },
  { speaker: "Grandmaster", text: "They are very fair. They have no friends." },
  { speaker: "Hero", text: "Continue to WHERE, though?" },
  { speaker: "Grandmaster", text: "To the realms beyond these walls." },
  { speaker: "Hero", text: "And what's waiting there?" },
  { speaker: "Grandmaster", text: "Answers. And a long bridge. Mostly answers." },
  { speaker: "Grandmaster", text: "Why you were brought here. And why AlgoVerse is dying." },
  { speaker: "Hero", text: "...Dying?" },
  { speaker: "Grandmaster", text: "It has been dying for four hundred years. It is taking its time. We need not." },
  { speaker: "Grandmaster", text: "Open the first gate. Then I shall know whether you are worth telling the rest." },
  { speaker: "Hero", text: "And if I'm not?" },
  { speaker: "Grandmaster", text: "Then we shall talk about the weather." },
];

const GRANDMASTER_BRIEFING_DIALOGUE = [
  { speaker: "Grandmaster", text: "The gate before you has no key." },
  { speaker: "Hero", text: "Of course it doesn't." },
  { speaker: "Grandmaster", text: "It has something better." },
  { speaker: "Hero", text: "A handle?" },
  { speaker: "Grandmaster", text: "A choice." },
  { speaker: "Hero", text: "I'd have liked the handle." },
  { speaker: "Grandmaster", text: "Fifteen stones lie before the gate. One of them holds the trigger that breaks its seal." },
  { speaker: "Hero", text: "So I check all fifteen." },
  { speaker: "Grandmaster", text: "No." },
  { speaker: "Grandmaster", text: "Each stone hides its mark until you touch it. And the gate permits only four touches." },
  { speaker: "Hero", text: "Four? Out of FIFTEEN?" },
  { speaker: "Grandmaster", text: "It used to be three. There were complaints." },
  { speaker: "Hero", text: "So I guess." },
  { speaker: "Grandmaster", text: "If you guess, you will fail. The stones find it hurtful." },
  { speaker: "Grandmaster", text: "When the trial begins, I will tell you the mark you are looking for." },
  { speaker: "Hero", text: "You KNOW the mark? Do you know which STONE?" },
  { speaker: "Grandmaster", text: "Yes." },
  { speaker: "Hero", text: "Will you TELL me which stone?" },
  { speaker: "Grandmaster", text: "No." },
  { speaker: "Hero", text: "Why NOT?" },
  { speaker: "Grandmaster", text: "Then there would be nothing to decide, and the stones would have come all this way for nothing." },
  { speaker: "Grandmaster", text: "Look at how they stand. They are in a row for a reason." },
  { speaker: "Hero", text: "What reason?" },
  { speaker: "Grandmaster", text: "Walk up to them. They will not start without you." },
];

// ─── Grandmaster Post-Code-Trial Dialogue ────────────────────────────────────
const GRANDMASTER_POST_CODE_TRIAL_DIALOGUE = [
  { speaker: "Grandmaster", text: "It is written, and it is right. The gate has read it twice." },
  { speaker: "Hero", text: "The gate can READ?" },
  { speaker: "Grandmaster", text: "It has had a great deal of time." },
  { speaker: "Hero", text: "Then it'll open?" },
  { speaker: "Grandmaster", text: "It is only waiting for the right moment. It has a sense of theatre." },
  { speaker: "Grandmaster", text: "Beyond it lie the Plains of Origins. Nobody has crossed them in a very long time." },
  { speaker: "Hero", text: "Because it's dangerous?" },
  { speaker: "Grandmaster", text: "Because of the gate." },
  { speaker: "Hero", text: "...Right." },
  { speaker: "Grandmaster", text: "Go. The path is yours. I shall meet you there." },
  { speaker: "Hero", text: "You're not coming WITH me?" },
  { speaker: "Grandmaster", text: "I shall be there first. You will find that I usually am." },
];

const POST_TRIAL_DIALOGUE = [
  { speaker: "Hero", text: "FOUND it!" },
  { speaker: "Grandmaster", text: "You did." },
  { speaker: "Hero", text: "Four looks for fifteen stones. That wasn't exactly fair." },
  { speaker: "Grandmaster", text: "Yet you found it." },
  { speaker: "Hero", text: "Because the marks had an ORDER." },
  { speaker: "Grandmaster", text: "And once you knew that?" },
  { speaker: "Hero", text: "Every look told me about half the row. I didn't need to see the rest." },
  { speaker: "Grandmaster", text: "The rest were a little disappointed. They had dressed up." },
  { speaker: "Grandmaster", text: "You divided what remained, again and again, until there was nowhere left for the answer to hide." },
  { speaker: "Hero", text: "So that's what this place wanted me to understand?" },
  { speaker: "Grandmaster", text: "Understanding is only half the trial." },
  { speaker: "Hero", text: "I KNEW there'd be a catch." },
  { speaker: "Grandmaster", text: "You found the path. Now write it down, so that the gate can follow it without you." },
  { speaker: "Hero", text: "Write it down WHERE?" },
  { speaker: "Grandmaster", text: "There is a very old stone with a keyboard." },
  { speaker: "Hero", text: "That sentence doesn't make SENSE." },
  { speaker: "Grandmaster", text: "Others once called the method Binary Search." },
  { speaker: "Grandmaster", text: "And if you would rather not write today, say so. I will write it for you. I have nothing else planned until the end of the world." },
];

// ─── Helper: tight bounding box from spritesheet frame ───────────────────────
function getFrameBounds(scene, frameIndex) {
  const texture = scene.textures.get("player");
  const frame   = texture.frames[frameIndex];

  const tmp = document.createElement("canvas");
  tmp.width  = FRAME_W;
  tmp.height = FRAME_H;
  const ctx  = tmp.getContext("2d");

  ctx.drawImage(
    texture.getSourceImage(),
    frame.cutX, frame.cutY,
    FRAME_W, FRAME_H,
    0, 0,
    FRAME_W, FRAME_H,
  );

  const data = ctx.getImageData(0, 0, FRAME_W, FRAME_H).data;
  let minX = FRAME_W, maxX = -1, minY = FRAME_H, maxY = -1;

  // From the feet up to the first empty row: some frames hold a strip of the one above
  for (let y = FRAME_H - 1; y >= 0; y--) {
    let isEmpty = true;
    for (let x = 0; x < FRAME_W; x++) {
      if (data[(y * FRAME_W + x) * 4 + 3] > ALPHA_THRESHOLD) {
        isEmpty = false;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    if (isEmpty && maxY >= 0) break;
  }

  return { minX, maxX, minY, maxY };
}

// ─── Helper: build normalised bottom-centred canvas for one frame ─────────────
function makeNormalisedCanvas(scene, frameIndex) {
  const texture = scene.textures.get("player");
  const frame   = texture.frames[frameIndex];
  const src     = texture.getSourceImage();

  const { minX, maxX, minY, maxY } = getFrameBounds(scene, frameIndex);
  const visW = maxX - minX + 1;
  const visH = maxY - minY + 1;

  const destX = Math.floor((NORM_W - visW) / 2);
  const destY = NORM_H - visH;

  const canvas = document.createElement("canvas");
  canvas.width  = NORM_W;
  canvas.height = NORM_H;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  ctx.drawImage(
    src,
    frame.cutX + minX,
    frame.cutY  + minY,
    visW, visH,
    destX, destY,
    visW, visH,
  );

  return canvas;
}

// ─── Main Scene ───────────────────────────────────────────────────────────────

export default class DungeonScene extends Phaser.Scene {
  constructor() {
    super({ key: "DungeonScene" });

    this.player      = null;
    this.cursors     = null;
    this.wasd        = null;
    this.lastFacing  = "down";
    this.currentAnim = null;
    this.normTextures = {};
    this.idleTexture  = {};

    // Walls static layer — used for arcade collision
    this.wallsLayer   = null;

    // DungeonExit world position
    this.dungeonExit  = null;

    // ── Interaction System v1 State ─────────────────────────────────────────
    this.interactables      = [];
    this.activeInteractable = null;
    this.promptTextUI       = null;
    this.messageTextUI      = null;
    this.messageTimer       = null;

    // ── Story Event State ───────────────────────────────────────────────────
    this.hasTriggeredSealedGate       = false;
    this.grandmasterSpawned           = false;
    this.grandmasterSpawn             = null;
    this.grandmaster                  = null;
    this.hasCompletedGrandmasterIntro = false;
    this.hasCompletedBriefing         = false;

    // ── Trial 01 & Code Trial State ─────────────────────────────────────────
    this.stonesSpawned                 = false;
    this.binaryTrialReady              = false;
    this.trialActive                   = false;
    this.trialSuccess                  = false;
    this.isTrialResetting              = false;
    this.binaryPhysicalTrialCompleted = false;
    this.binaryCodeTrialReady          = false;
    this.isCodeTrialOpen               = false;

    // ── Post-Code-Trial Progression State ───────────────────────────────────
    this.binaryCodeTrialCompleted      = false;
    this.grandmasterPostTrialDone      = false;
    this.gateUnlocked                  = false;
    this.plainsDiscovered              = false;
    this.isTransitioningToPlains       = false;

    // Gate trigger zone (from DungeonExit object on map)
    this.gateTriggerActive             = false;

    this.trial          = null; // rules and state: see puzzles/binaryTrial.js
    this.failedAttempts = 0;
    this.trialSlots     = [];

    // Trial HUD UI elements
    this.trialHUDPanel           = null;
    this.trialHUDTargetText      = null;
    this.trialHUDActivationsText = null;

    // Code Trial Prompt UI elements
    this.codeTrialPromptGraphics = null;
    this.codeTrialPromptTitle    = null;
    this.codeTrialPromptSub      = null;
    this.codeTrialPromptKey      = null;

    // ── Dialogue System v1 State ────────────────────────────────────────────
    this.isDialogueActive                    = false;
    this.currentDialogue                     = [];
    this.currentDialogueIndex                = 0;
    this.isGrandmasterIntroConversation      = false;
    this.isBriefingConversation              = false;
    this.isPostTrialConversation             = false;
    this.isDoorStoryConversation             = false;
    this.isPostCodeTrialConversation         = false;

    this.dialogueBoxGraphics  = null;
    this.dialogueSpeakerUI    = null;
    this.dialogueTextUI       = null;
    this.dialogueIndicatorUI  = null;

    // ── Save State Data (set via init(data)) ─────────────────────────────────
    this.initSaveData = null;
  }

  init(data) {
    if (data && data.initialSaveData) {
      this.initSaveData = data.initialSaveData;
    }
  }

  preload() {
    // ── Player spritesheet ──────────────────────────────────────────────────
    this.load.spritesheet("player", playerSpritesheet, {
      frameWidth:  FRAME_W,
      frameHeight: FRAME_H,
    });

    // ── Grandmaster image (standalone texture) ──────────────────────────────
    this.load.image("grandmaster-idle", grandmasterImage);

    // ── Binary Rune Stone image (standalone texture) ────────────────────────
    this.load.image("binary-rune", binaryRuneImage);

    // ── Tilemap JSON ────────────────────────────────────────────────────────
    this.cache.tilemap.add("dungeon-01", {
      format: Phaser.Tilemaps.Formats.TILED_JSON,
      data:   dungeonMapJson,
    });

    // ── Tileset images ──────────────────────────────────────────────────────
    this.load.image(TS_MAIN,  tilesetMain);
    this.load.image(TS_DECOR, tilesetDecor);
  }

  create() {
    // Reset story & trial state on scene create
    this.hasTriggeredSealedGate       = false;
    this.grandmasterSpawned           = false;
    this.grandmasterSpawn             = null;
    this.grandmaster                  = null;
    this.hasCompletedGrandmasterIntro = false;
    this.hasCompletedBriefing         = false;

    this.stonesSpawned                 = false;
    this.binaryTrialReady              = false;
    this.trialActive                   = false;
    this.trialSuccess                  = false;
    this.isTrialResetting              = false;
    this.binaryPhysicalTrialCompleted = false;
    this.binaryCodeTrialReady          = false;
    this.isCodeTrialOpen               = false;
    this.binaryCodeTrialCompleted      = false;
    this.grandmasterPostTrialDone      = false;
    this.gateUnlocked                  = false;
    this.plainsDiscovered              = false;
    this.isTransitioningToPlains       = false;
    this.gateTriggerActive             = false;

    this.trial          = null; // rules and state: see puzzles/binaryTrial.js
    this.failedAttempts = 0;
    this.trialSlots     = [];

    // Reset dialogue state
    this.isDialogueActive                    = false;
    this.currentDialogue                     = [];
    this.currentDialogueIndex                = 0;
    this.isGrandmasterIntroConversation      = false;
    this.isBriefingConversation              = false;
    this.isPostTrialConversation             = false;
    this.isDoorStoryConversation             = false;
    this.isPostCodeTrialConversation         = false;

    // ── Normalised player frame textures ───────────────────────────────────
    Object.entries(DIRECTIONS).forEach(([dir, { frameSeq }]) => {
      const rawFrames = [...new Set(frameSeq)];

      rawFrames.forEach((phFrame) => {
        const key = `norm-${dir}-${phFrame}`;
        if (!this.textures.exists(key)) {
          this.textures.addCanvas(key, makeNormalisedCanvas(this, phFrame));
        }
      });

      this.normTextures[dir] = frameSeq.map((f) => `norm-${dir}-${f}`);
      this.idleTexture[dir]  = `norm-${dir}-${frameSeq[0]}`;
    });

    // ── Walk animations ─────────────────────────────────────────────────────
    Object.entries(DIRECTIONS).forEach(([dir, { frameSeq }]) => {
      this.anims.create({
        key:       ANIM_KEYS[dir],
        frames:    frameSeq.map((f) => ({ key: `norm-${dir}-${f}`, frame: 0 })),
        frameRate: WALK_FPS,
        repeat:    -1,
      });
    });

    // ── Tilemap ─────────────────────────────────────────────────────────────
    const map = this.make.tilemap({ key: "dungeon-01" });

    const tsMain  = map.addTilesetImage(TS_MAIN,  TS_MAIN);
    const tsDecor = map.addTilesetImage(TS_DECOR, TS_DECOR);

    const floorLayer = map.createLayer(LAYER_FLOOR, [tsMain, tsDecor], 0, 0);
    const decorLayer = map.createLayer(LAYER_DECOR, [tsDecor, tsMain], 0, 0);
    this.wallsLayer  = map.createLayer(LAYER_WALLS, [tsMain, tsDecor], 0, 0);

    this.wallsLayer.setCollisionByExclusion([-1, 0]);

    void floorLayer;
    void decorLayer;

    // ── Read object layer ───────────────────────────────────────────────────
    this.interactables = [];
    const objLayer = map.getObjectLayer(LAYER_OBJ);
    const objects  = objLayer ? objLayer.objects : [];

    let spawnX = map.widthInPixels  / 2;
    let spawnY = map.heightInPixels / 2;

    objects.forEach((obj) => {
      const typeMatches = obj.type === "PlayerSpawn" || obj.name === "PlayerSpawn";
      const exitMatches = obj.type === "DungeonExit" || obj.name === "DungeonExit";
      const gmMatches   = obj.type === "GrandmasterSpawn" || obj.name === "GrandmasterSpawn";

      if (typeMatches) {
        spawnX = obj.x;
        spawnY = obj.y;
      }
      if (exitMatches) {
        this.dungeonExit = { x: obj.x, y: obj.y };
        this.registerInteractable({
          id: "dungeon-exit",
          x: obj.x,
          y: obj.y,
          radius: INTERACTION_RADIUS,
          promptText: "[E] Interact",
          onInteract: () => {
            if (this.hasTriggeredSealedGate) {
              this.showMessage("The path ahead is sealed.");
              return;
            }

            this.hasTriggeredSealedGate = true;
            this.showMessage("The path ahead is sealed.");

            this.time.delayedCall(1200, () => {
              this.startDialogue(DOOR_STORY_DIALOGUE, { isDoorStory: true });
            });
          },
        });
      }
      if (gmMatches) {
        this.grandmasterSpawn = { x: obj.x, y: obj.y };
      }
    });

    // Parse BinarySlot01 ... BinarySlot15 coordinates ONLY (no sprites created yet)
    for (let i = 1; i <= 15; i++) {
      const slotNum  = i < 10 ? `0${i}` : `${i}`;
      const slotName = `BinarySlot${slotNum}`;
      const slotObj  = objects.find((o) => o.name === slotName || o.type === slotName);

      if (slotObj) {
        this.trialSlots.push({
          index: i - 1,
          id: `stone-${i - 1}`,
          x: slotObj.x,
          y: slotObj.y,
          labelText: null,
          sprite: null,
        });
      }
    }

    if (!objects.find((o) => o.type === "PlayerSpawn" || o.name === "PlayerSpawn")) {
      console.warn("[DungeonScene] PlayerSpawn object not found — using map centre as fallback.");
    }

    // Restore player spawn coordinates from save if valid and within map boundaries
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

    // ── Physics world bounds ────────────────────────────────────────────────
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

    // ── Player (physics sprite) ─────────────────────────────────────────────
    this.player = this.physics.add.sprite(
      spawnX,
      spawnY,
      this.idleTexture.down,
    );
    this.player.setScale(0.25);

    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(BODY_W, BODY_H);

    const spriteH = NORM_H * 0.25;
    this.player.body.setOffset(
      (NORM_W - BODY_W)  / 2,
      (NORM_H - BODY_H)  - (spriteH * 0.05),
    );

    // ── Arcade collision — player vs walls ──────────────────────────────────
    this.physics.add.collider(this.player, this.wallsLayer);

    // ── Camera ─────────────────────────────────────────────────────────────
    this.cameras.main.setBackgroundColor("#0d0f17");
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setZoom(2);

    // ── Movement Inputs ─────────────────────────────────────────────────────
    this.cursors = this.input.keyboard.createCursorKeys();

    this.wasd = this.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.W,
      down:  Phaser.Input.Keyboard.KeyCodes.S,
      left:  Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });

    // Keydown-C: Code Trial Interaction
    // Captured so the keypress isn't also typed into the editor it opens
    this.input.keyboard.addCapture("C");
    this.input.keyboard.on("keydown-C", () => {
      if (this.binaryCodeTrialReady && !this.isDialogueActive && !this.isCodeTrialOpen) {
        this.openCodeTrialPlaceholder();
      }
    });

    // Event-driven listener for E key (world interaction / inspection ONLY)
    this.input.keyboard.on("keydown-E", () => {
      if (!this.isDialogueActive && !this.isCodeTrialOpen && this.activeInteractable && typeof this.activeInteractable.onInteract === "function") {
        this.activeInteractable.onInteract();
      }
    });

    // Event-driven listener for ENTER key (dialogue advance OR reading a stone)
    this.input.keyboard.on("keydown-ENTER", (event) => {
      if (this.isDialogueActive) {
        if (event && typeof event.stopPropagation === "function") {
          event.stopPropagation();
        }
        this.advanceDialogue();
      } else if (!this.isCodeTrialOpen && this.activeInteractable?.slotData) {
        this.activeInteractable.onInteract();
      }
    });

    // Event-driven listener for SPACE key (dialogue skip ONLY)
    this.input.keyboard.on("keydown-SPACE", (event) => {
      if (this.isDialogueActive) {
        if (event && typeof event.stopPropagation === "function") {
          event.stopPropagation();
        }
        this.skipDialogue();
      }
    });

    // Event-driven listener for ESC key (close Code Trial overlay ONLY)
    // Note: ESC never skips dialogue or story content.
    this.input.keyboard.on("keydown-ESC", (event) => {
      if (this.isCodeTrialOpen) {
        if (event && typeof event.stopPropagation === "function") {
          event.stopPropagation();
        }
        this.closeCodeTrialPlaceholder();
      }
    });

    // Listen for close-code-trial event from React overlay
    const handleReactCloseCodeTrial = () => {
      this.closeCodeTrialPlaceholder();
    };
    gameEvents.on("close-code-trial", handleReactCloseCodeTrial);

    // Listen for code-trial-passed event from React overlay (ALL_PASSED)
    const handleCodeTrialPassed = ({ challengeId } = {}) => {
      if (challengeId === "binary-search" && !this.binaryCodeTrialCompleted) {
        this.binaryCodeTrialCompleted = true;
        this.binaryCodeTrialReady = false;
        this.triggerAutosave();

        // Close the overlay first (brief delay for the success banner to be seen)
        this.time.delayedCall(1200, () => {
          this.closeCodeTrialPlaceholder();
          gameEvents.emit("close-code-trial");
          // Emit progression state update so React can update Codex
          gameEvents.emit("progression-update", {
            binaryCodeTrialCompleted: true,
          });
          // Short pause then start Grandmaster post-trial dialogue
          this.time.delayedCall(800, () => {
            this.startGrandmasterPostTrialDialogue();
          });
        });
      }
    };
    gameEvents.on("code-trial-passed", handleCodeTrialPassed);

    // Listen for request-save event (from pause menu or React)
    const handleRequestSave = () => {
      this.triggerAutosave();
    };
    gameEvents.on("request-save", handleRequestSave);

    // Cleanup when the scene shuts down or the whole game is destroyed (Phaser
    // emits only "destroy" then). gameEvents outlives the game, so listeners left
    // behind would run against a dead scene in the next session.
    const cleanup = () => {
      this.events.off("shutdown", cleanup);
      this.events.off("destroy", cleanup);
      this.isTransitioningToPlains = false;
      gameEvents.off("close-code-trial", handleReactCloseCodeTrial);
      gameEvents.off("code-trial-passed", handleCodeTrialPassed);
      gameEvents.off("request-save", handleRequestSave);
      // Phaser removes this scene's own keyboard listeners itself
    };
    this.events.once("shutdown", cleanup);
    this.events.once("destroy", cleanup);

    audio.playMusic("dungeon");
    audio.playAmbience("dungeon");
    this.footsteps = new Footsteps(() => "stone");

    // ── Create UI Elements ───────────────────────────────────────────────────
    this.createInteractionUI();
    this.createDialogueUI();
    this.createTrialHUD();
    this.createCodeTrialUI();

    // ── Mouse and touch, and the arrow to the next step ─────────────────────
    makeClickable(this.promptTextUI);
    makeClickable(this.codeTrialPromptKey);
    this.isWalkingToPointer = false;
    this.input.on("pointerdown", (pointer, under) => {
      this.isWalkingToPointer = false;
      if (under.length > 0 || this.isCodeTrialOpen || this.isTransitioningToPlains) return;
      if (this.isDialogueActive) this.advanceDialogue();
      else this.isWalkingToPointer = true;
    });
    this.guide = new Guide(this);
    this.keyReport = new KeyReport();

    // ── Restore Game Progression State from Save Data ────────────────────────
    if (this.initSaveData?.progression) {
      const p = this.initSaveData.progression;
      this.hasTriggeredSealedGate       = !!p.hasTriggeredSealedGate;
      this.hasCompletedGrandmasterIntro = !!p.hasCompletedGrandmasterIntro;
      this.hasCompletedBriefing         = !!p.hasCompletedBriefing;
      this.binaryPhysicalTrialCompleted = !!p.binaryPhysicalTrialCompleted;
      this.binaryCodeTrialCompleted     = !!p.binaryCodeTrialCompleted;
      this.grandmasterPostTrialDone     = !!p.grandmasterPostTrialDone;
      this.gateUnlocked                 = !!p.gateUnlocked;
      this.plainsDiscovered             = !!p.plainsDiscovered;

      if (this.hasTriggeredSealedGate) {
        this.spawnGrandmaster();
      }

      if (this.hasCompletedBriefing) {
        this.spawnTrialStones();
        this.binaryTrialReady = true;
      }

      if (this.binaryPhysicalTrialCompleted) {
        this.trialSuccess = true;
        this.trialActive = false;
        this.binaryCodeTrialReady = !this.binaryCodeTrialCompleted;
      }

      if (this.gateUnlocked || this.grandmasterPostTrialDone) {
        this.unlockGate({ silent: true });
      } else if (this.binaryCodeTrialCompleted) {
        // The game was closed between passing the trial and the gate opening
        this.time.delayedCall(1200, () => {
          this.startGrandmasterPostTrialDialogue();
        });
      }
    }
  }

  // ── Story Event: Grandmaster Spawning ─────────────────────────────────────

  spawnGrandmaster() {
    if (this.grandmasterSpawned) return;
    this.grandmasterSpawned = true;

    if (!this.grandmasterSpawn) {
      console.warn("[DungeonScene] GrandmasterSpawn coordinates not found on map.");
      return;
    }

    const gmX = this.grandmasterSpawn.x;
    const gmY = this.grandmasterSpawn.y + 20;

    this.grandmaster = this.physics.add.staticSprite(gmX, gmY, "grandmaster-idle");

    this.grandmaster.setScale(0.085);
    this.grandmaster.setOrigin(0.5, 0.78);

    this.grandmaster.body.setSize(612, 518);
    this.grandmaster.body.setOffset(206, 681);

    this.grandmaster.refreshBody();

    this.physics.add.collider(this.player, this.grandmaster);

    this.grandmaster.setAlpha(0);
    this.tweens.add({
      targets:  this.grandmaster,
      alpha:    1,
      duration: 500,
      ease:     "Power1",
    });

    this.registerInteractable({
      id: "grandmaster",
      x: gmX,
      y: gmY,
      radius: 60,
      promptText: "[E] Talk",
      onInteract: () => {
        if (this.grandmasterPostTrialDone) {
          // After the gate opens, Grandmaster simply watches
          this.startDialogue([
            { speaker: "Grandmaster", text: "The path is open." },
            { speaker: "Grandmaster", text: "What waits beyond it is yours to discover." },
          ]);
        } else if (this.binaryCodeTrialCompleted) {
          this.startGrandmasterPostTrialDialogue();
        } else if (this.trialSuccess) {
          this.showMessage("The stone answers.");
        } else if (this.trialActive) {
          this.startDialogue([
            { speaker: "Grandmaster", text: `You seek the mark ${this.trial.target}. Looks left: ${this.trial.looksRemaining}.` },
            { speaker: "Grandmaster", text: "Every mark you see speaks for more than its own stone." },
          ]);
        } else if (this.binaryTrialReady) {
          this.startDialogue([
            { speaker: "Grandmaster", text: "Approach the stones when you are ready." },
          ]);
        } else if (this.hasCompletedGrandmasterIntro) {
          this.startDialogue(GRANDMASTER_BRIEFING_DIALOGUE, { isBriefing: true });
        } else {
          this.startDialogue(GRANDMASTER_INTRO_DIALOGUE, { isGrandmasterIntro: true });
        }
      },
    });
  }

  // ── Spawn Physical Trial Stones (Called AFTER Briefing Completes) ─────────

  spawnTrialStones() {
    if (this.stonesSpawned) return;
    this.stonesSpawned = true;

    this.trialSlots.forEach((slot) => {
      const stoneSprite = this.physics.add.staticSprite(slot.x, slot.y, "binary-rune");
      stoneSprite.setScale(0.028);
      stoneSprite.setOrigin(0.5, 0.5);
      stoneSprite.setDepth(slot.y);
      stoneSprite.refreshBody();

      slot.sprite = stoneSprite;
      this.physics.add.collider(this.player, stoneSprite);

      const self = this;
      this.registerInteractable({
        id: slot.id,
        x: slot.x,
        y: slot.y,
        radius: 36,
        slotData: slot,
        get promptText() {
          const name = `Stone ${slot.index + 1} of ${STONE_COUNT}`;
          if (!self.trialActive) return name;
          const mark = self.trial.marks[slot.index];
          return mark === null ? `[E] Read ${name}` : `${name}: ${mark}`;
        },
        onInteract: () => self.onReadStone(slot),
      });
    });
    this.refreshStones();
  }

  // ── Trial 01 Implementation ──────────────────────────────────────────────

  startTrial() {
    if (this.trialActive || this.trialSuccess) return;

    this.trial = createBinaryTrial();
    this.trialActive = true;
    this.refreshStones();

    this.startDialogue([
      { speaker: "Grandmaster", text: "The mark you seek is..." },
      { speaker: "Grandmaster", text: `TARGET MARK: ${this.trial.target}` },
      { speaker: "Grandmaster", text: `You may look at ${MAX_LOOKS} stones. No more.` },
      { speaker: "Grandmaster", text: "Make them count." },
    ]);
  }

  /** Reading a stone is the only action: it shows the mark and spends a look. */
  onReadStone(slot) {
    if (!this.trialActive || this.trial.marks[slot.index] !== null) return;

    this.trial = readStone(this.trial, slot.index);
    this.refreshStones();

    if (this.trial.status === "won") {
      this.trialSuccess = true;
      this.trialActive  = false;
      this.binaryPhysicalTrialCompleted = true;
      audio.sfx("success");
      this.showMessage("The stone answers.");
      this.triggerAutosave();

      this.time.delayedCall(1500, () => {
        this.startDialogue(POST_TRIAL_DIALOGUE, { isPostTrial: true });
      });
    } else if (this.trial.status === "lost") {
      this.trialActive   = false;
      this.isTrialResetting = true;
      this.failedAttempts++;
      audio.sfx("wrong");
      this.showMessage("The gate falls silent.");

      // Leave the four marks on screen for a moment so they can be studied
      this.time.delayedCall(1800, () => {
        this.startDialogue([
          { speaker: "Grandmaster", text: getFailureHint(this.failedAttempts) },
          { speaker: "Grandmaster", text: "The stones forget. Again." },
        ], { isTrialFailure: true });
      });
    } else {
      audio.sfx("rune");
    }
  }

  /** Draws every stone from the trial state. */
  refreshStones() {
    this.trialSlots.forEach((slot) => {
      const mark = this.trial?.marks[slot.index] ?? null;

      if (slot.labelText) {
        slot.labelText.destroy();
        slot.labelText = null;
      }
      if (!slot.sprite) return;

      const isTrigger = mark !== null && mark === this.trial.target;
      // After a failed attempt, stones that can't hold the trigger fade out, so
      // the player can see the row being halved.
      const isRuledOut = this.failedAttempts > 0 && this.trial
        && (slot.index < this.trial.low || slot.index > this.trial.high);
      slot.sprite.setAlpha(isRuledOut ? 0.35 : 1);

      // The label sits over the numeral painted on the stone, which would
      // otherwise look like its mark
      slot.labelText = this.add.text(slot.x, slot.y - 6, mark === null ? "?" : `${mark}`, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "8px",
        color: isTrigger ? "#ffe08a" : mark === null ? "#8fa3ad" : "#00ffcc",
        backgroundColor: "#0a0e14",
        padding: { x: 3, y: 3 },
      });
      slot.labelText.setOrigin(0.5, 0.5);
      slot.labelText.setAlpha(isRuledOut && mark === null ? 0.35 : 1);
      slot.labelText.setDepth(slot.y + 100);
    });
  }

  createTrialHUD() {
    this.trialHUDPanel = this.add.graphics();
    this.trialHUDPanel.setScrollFactor(0);
    this.trialHUDPanel.setDepth(2000);
    this.trialHUDPanel.setVisible(false);

    this.trialHUDTargetText = this.add.text(0, 0, "", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "8px",
      color: "#00ffcc",
    });
    this.trialHUDTargetText.setScrollFactor(0);
    this.trialHUDTargetText.setDepth(2001);
    this.trialHUDTargetText.setVisible(false);

    this.trialHUDActivationsText = this.add.text(0, 0, "", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "8px",
      color: "#f0e0a0",
    });
    this.trialHUDActivationsText.setScrollFactor(0);
    this.trialHUDActivationsText.setDepth(2001);
    this.trialHUDActivationsText.setVisible(false);
  }

  // ── Code Trial UI Elements & Handlers ─────────────────────────────────────

  createCodeTrialUI() {
    // Notification Prompt UI ("CODE TRIAL UNLOCKED / Binary Search / Press [C] to begin")
    this.codeTrialPromptGraphics = this.add.graphics();
    this.codeTrialPromptGraphics.setScrollFactor(0);
    this.codeTrialPromptGraphics.setDepth(2100);
    this.codeTrialPromptGraphics.setVisible(false);

    this.codeTrialPromptTitle = this.add.text(0, 0, "CODE TRIAL UNLOCKED", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "9px",
      color: "#00ffcc",
    });
    this.codeTrialPromptTitle.setScrollFactor(0);
    this.codeTrialPromptTitle.setOrigin(0.5, 0.5);
    this.codeTrialPromptTitle.setDepth(2101);
    this.codeTrialPromptTitle.setVisible(false);

    this.codeTrialPromptSub = this.add.text(0, 0, "Binary Search", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "8px",
      color: "#f0e0a0",
    });
    this.codeTrialPromptSub.setScrollFactor(0);
    this.codeTrialPromptSub.setOrigin(0.5, 0.5);
    this.codeTrialPromptSub.setDepth(2101);
    this.codeTrialPromptSub.setVisible(false);

    this.codeTrialPromptKey = this.add.text(0, 0, "Press [C] to begin", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "8px",
      color: "#ffffff",
    });
    this.codeTrialPromptKey.setScrollFactor(0);
    this.codeTrialPromptKey.setOrigin(0.5, 0.5);
    this.codeTrialPromptKey.setDepth(2101);
    this.codeTrialPromptKey.setVisible(false);
  }

  openCodeTrialPlaceholder() {
    this.isCodeTrialOpen = true;

    if (this.player && this.player.body) {
      this.player.body.setVelocity(0, 0);
      if (this.currentAnim) {
        this.player.anims.stop();
        this.player.setTexture(this.idleTexture[this.lastFacing]);
        this.currentAnim = null;
      }
    }

    if (this.promptTextUI) {
      this.promptTextUI.setVisible(false);
    }

    // Emit event to React to open CodeTrialOverlay
    gameEvents.emit("open-code-trial");
    this.updateHUDPositions();
  }

  closeCodeTrialPlaceholder() {
    this.isCodeTrialOpen = false;
    this.updateHUDPositions();
  }

  // ── Interaction System Registration & UI Creation ─────────────────────────

  registerInteractable(config) {
    this.interactables.push(config);
  }

  createInteractionUI() {
    this.promptTextUI = this.add.text(0, 0, "", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "10px",
      color: "#f0e0a0",
      backgroundColor: "rgba(17, 14, 8, 0.9)",
      padding: { x: 8, y: 5 },
      align: "center",
    });
    this.promptTextUI.setScrollFactor(0);
    this.promptTextUI.setOrigin(0.5, 0.5);
    this.promptTextUI.setDepth(2000);
    this.promptTextUI.setVisible(false);

    this.messageTextUI = this.add.text(0, 0, "", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "10px",
      color: "#e8dfc4",
      backgroundColor: "rgba(10, 8, 5, 0.95)",
      padding: { x: 10, y: 6 },
      align: "center",
    });
    this.messageTextUI.setScrollFactor(0);
    this.messageTextUI.setOrigin(0.5, 0.5);
    this.messageTextUI.setDepth(2001);
    this.messageTextUI.setVisible(false);

    this.updateHUDPositions();
  }

  // ── Dialogue System v1 Creation & Handlers ────────────────────────────────

  createDialogueUI() {
    this.dialogueBoxGraphics = this.add.graphics();
    this.dialogueBoxGraphics.setScrollFactor(0);
    this.dialogueBoxGraphics.setDepth(3000);
    this.dialogueBoxGraphics.setVisible(false);

    this.dialogueSpeakerUI = this.add.text(0, 0, "", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "10px",
      color: "#f0e0a0",
    });
    this.dialogueSpeakerUI.setScrollFactor(0);
    this.dialogueSpeakerUI.setDepth(3001);
    this.dialogueSpeakerUI.setVisible(false);

    this.dialogueTextUI = this.add.text(0, 0, "", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "9px",
      color: "#f5ecd5",
      lineSpacing: 4,
    });
    this.dialogueTextUI.setScrollFactor(0);
    this.dialogueTextUI.setDepth(3001);
    this.dialogueTextUI.setVisible(false);

    this.dialogueIndicatorUI = this.add.text(0, 0, "[ENTER] Next    [SPACE] Skip", {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: "7px",
      color: "#a09060",
    });
    this.dialogueIndicatorUI.setScrollFactor(0);
    this.dialogueIndicatorUI.setOrigin(1, 1);
    this.dialogueIndicatorUI.setDepth(3001);
    this.dialogueIndicatorUI.setVisible(false);
  }

  // ── Post-Code-Trial: Grandmaster acknowledges + unlocks gate ─────────────

  startGrandmasterPostTrialDialogue() {
    if (this.grandmasterPostTrialDone || this.isPostCodeTrialConversation) return;
    this.startDialogue(GRANDMASTER_POST_CODE_TRIAL_DIALOGUE, { isPostCodeTrial: true });
  }

  unlockGate(options = {}) {
    this.gateUnlocked = true;

    // Re-enable the dungeon-exit interactable as the walkthrough trigger
    const exitInteractable = this.interactables.find((i) => i.id === "dungeon-exit");
    if (exitInteractable) {
      exitInteractable.promptText = "[E] Enter";
      exitInteractable.radius = 60;
      exitInteractable.onInteract = () => {
        // Walking into open gate is preferred, but allow E as fallback too
        this.beginTransitionToPlains();
      };
    }

    // Activate the walk-through gate trigger zone
    this.gateTriggerActive = true;

    // Visual: brief flash/glow to signal gate open (unless silent load)
    if (!options.silent) {
      audio.sfx("gate");
      this.cameras.main.flash(400, 210, 180, 100, false);
    }

    // Emit progression update to React
    gameEvents.emit("progression-update", {
      gateUnlocked: true,
      plainsDiscovered: true,
    });

    if (!options.silent) {
      this.triggerAutosave();
    }
  }

  triggerAutosave() {
    // Save the sprite position, since that's what create() restores. The physics
    // body sits at the feet, so saving its centre would shift the player each load.
    const pX = this.player ? this.player.x : null;
    const pY = this.player ? this.player.y : null;

    const progression = {
      hasTriggeredSealedGate:       this.hasTriggeredSealedGate,
      hasCompletedGrandmasterIntro: this.hasCompletedGrandmasterIntro,
      hasCompletedBriefing:         this.hasCompletedBriefing,
      binaryPhysicalTrialCompleted: this.binaryPhysicalTrialCompleted,
      binaryCodeTrialCompleted:     this.binaryCodeTrialCompleted,
      grandmasterPostTrialDone:     this.grandmasterPostTrialDone,
      gateUnlocked:                 this.gateUnlocked,
      plainsDiscovered:             this.plainsDiscovered,
    };

    gameEvents.emit("autosave", {
      progression,
      world: {
        scene: "DungeonScene",
        player: { x: pX, y: pY },
      },
    });
  }

  beginTransitionToPlains() {
    if (this.isTransitioningToPlains) return;
    this.isTransitioningToPlains = true;
    this.plainsDiscovered = true;

    // Disable all player input
    this.input.keyboard.enabled = false;
    if (this.player && this.player.body) {
      this.player.body.setVelocity(0, 0);
    }
    if (this.player && this.currentAnim) {
      this.player.anims.stop();
      this.player.setTexture(this.idleTexture[this.lastFacing]);
      this.currentAnim = null;
    }

    if (this.promptTextUI) this.promptTextUI.setVisible(false);

    // Fade to black and start PlainsOfOriginsScene immediately upon fadeout completion
    this.cameras.main.fadeOut(800, 0, 0, 0);
    this.cameras.main.once("camerafadeoutcomplete", () => {
      gameEvents.emit("progression-update", { plainsDiscovered: true });
      // Carry over saved progression, but not the Dungeon player position
      const progression = this.initSaveData?.progression;
      this.scene.start("PlainsOfOriginsScene", progression ? { initialSaveData: { progression } } : {});
    });
  }

  startDialogue(entries, config = {}) {
    if (!entries || entries.length === 0) return;

    this.isDialogueActive                    = true;
    this.currentDialogue                     = entries;
    this.currentDialogueIndex                = 0;
    this.isGrandmasterIntroConversation      = !!config.isGrandmasterIntro;
    this.isBriefingConversation              = !!config.isBriefing;
    this.isPostTrialConversation             = !!config.isPostTrial;
    this.isDoorStoryConversation             = !!config.isDoorStory;
    this.isPostCodeTrialConversation         = !!config.isPostCodeTrial;
    this.isTrialFailureConversation          = !!config.isTrialFailure;

    if (this.promptTextUI) this.promptTextUI.setVisible(false);

    this.dialogueBoxGraphics.setVisible(true);
    this.dialogueSpeakerUI.setVisible(true);
    this.dialogueTextUI.setVisible(true);
    this.dialogueIndicatorUI.setVisible(true);

    this.displayDialogueEntry();
  }

  displayDialogueEntry() {
    const entry = this.currentDialogue[this.currentDialogueIndex];
    if (!entry) return;

    const speakerName = entry.speaker.toUpperCase();
    audio.babble(speakerName, entry.text);
    this.dialogueSpeakerUI.setText(speakerName);

    if (speakerName === "GRANDMASTER") {
      this.dialogueSpeakerUI.setColor("#f0e0a0");
    } else if (speakerName === "???") {
      this.dialogueSpeakerUI.setColor("#e8dfc4");
    } else {
      this.dialogueSpeakerUI.setColor("#a0c0f0");
    }

    this.dialogueTextUI.setText(entry.text);
    this.updateHUDPositions();
  }

  advanceDialogue() {
    this.currentDialogueIndex++;
    if (this.currentDialogueIndex < this.currentDialogue.length) {
      this.displayDialogueEntry();
    } else {
      this.closeDialogue();
    }
  }

  skipDialogue() {
    this.closeDialogue();
  }

  closeDialogue() {
    this.isDialogueActive     = false;
    this.currentDialogue      = [];
    this.currentDialogueIndex = 0;

    this.dialogueBoxGraphics.setVisible(false);
    this.dialogueSpeakerUI.setVisible(false);
    this.dialogueTextUI.setVisible(false);
    this.dialogueIndicatorUI.setVisible(false);

    if (this.isGrandmasterIntroConversation) {
      this.hasCompletedGrandmasterIntro = true;
      this.isGrandmasterIntroConversation = false;
    }

    if (this.isBriefingConversation) {
      this.hasCompletedBriefing = true;
      this.binaryTrialReady = true;
      this.isBriefingConversation = false;

      this.spawnTrialStones();
    }

    if (this.isPostTrialConversation) {
      this.binaryPhysicalTrialCompleted = true;
      this.binaryCodeTrialReady = true;
      this.isPostTrialConversation = false;
    }

    if (this.isTrialFailureConversation) {
      this.isTrialFailureConversation = false;
      this.isTrialResetting = false;
      this.startTrial();
      return;
    }

    if (this.isDoorStoryConversation) {
      this.spawnGrandmaster();
      this.isDoorStoryConversation = false;
    }

    if (this.isPostCodeTrialConversation) {
      this.grandmasterPostTrialDone = true;
      this.isPostCodeTrialConversation = false;
      this.triggerAutosave();

      // Open the gate after a very brief pause
      this.time.delayedCall(400, () => {
        this.unlockGate();
      });
    }
  }

  updateHUDPositions() {
    const cam  = this.cameras.main;
    const camW = cam.width;
    const camH = cam.height;
    const zoom = cam.zoom || 1;

    const centerX  = camW / 2;
    const promptY  = camH / 2 + (camH / 2 - 50) / zoom;
    const messageY = camH / 2 + (camH / 2 - 85) / zoom;

    if (this.promptTextUI) {
      this.promptTextUI.setPosition(centerX, promptY);
    }
    if (this.messageTextUI) {
      this.messageTextUI.setPosition(centerX, messageY);
    }

    // ── Trial HUD Positioning ───────────────────────────────────────────────
    // Fixed UI is drawn at camera zoom, so positions are in screen size / zoom
    if ((this.trialActive || this.isTrialResetting) && this.trialHUDPanel) {
      this.trialHUDTargetText.setText(`FIND MARK: ${this.trial.target}`);
      this.trialHUDActivationsText.setText(`LOOKS LEFT: ${this.trial.looksRemaining}`);

      const panelW = Math.max(this.trialHUDTargetText.width, this.trialHUDActivationsText.width) + 16;
      const panelH = 34;
      const leftX  = camW / 2 - camW / 2 / zoom + 8; // the menu button is on the right
      const topY   = camH / 2 - camH / 2 / zoom + 8;

      this.trialHUDPanel.clear();
      this.trialHUDPanel.fillStyle(0x110e08, 0.9);
      this.trialHUDPanel.fillRect(leftX, topY, panelW, panelH);
      this.trialHUDPanel.lineStyle(1.5 / zoom, 0x00ffcc, 0.85);
      this.trialHUDPanel.strokeRect(leftX, topY, panelW, panelH);

      this.trialHUDTargetText.setPosition(leftX + 8, topY + 7);
      this.trialHUDActivationsText.setPosition(leftX + 8, topY + 20);

      this.trialHUDPanel.setVisible(true);
      this.trialHUDTargetText.setVisible(true);
      this.trialHUDActivationsText.setVisible(true);
    } else if (this.trialHUDPanel) {
      this.trialHUDPanel.setVisible(false);
      this.trialHUDTargetText.setVisible(false);
      this.trialHUDActivationsText.setVisible(false);
    }

    // ── Code Trial Notification Positioning ────────────────────────────────
    if (this.binaryCodeTrialReady && !this.isDialogueActive && !this.isCodeTrialOpen && this.codeTrialPromptGraphics) {
      const notifW = Math.max(this.codeTrialPromptTitle.width, this.codeTrialPromptKey.width) + 24;
      const notifH = 48;
      const notifX = centerX - notifW / 2;
      const notifY = camH / 2 - camH / 2 / zoom + 8;

      this.codeTrialPromptGraphics.clear();
      this.codeTrialPromptGraphics.fillStyle(0x110e08, 0.92);
      this.codeTrialPromptGraphics.fillRect(notifX, notifY, notifW, notifH);
      this.codeTrialPromptGraphics.lineStyle(1.5 / zoom, 0x00ffcc, 0.85);
      this.codeTrialPromptGraphics.strokeRect(notifX, notifY, notifW, notifH);

      this.codeTrialPromptTitle.setPosition(centerX, notifY + 12);
      this.codeTrialPromptSub.setPosition(centerX, notifY + 24);
      this.codeTrialPromptKey.setPosition(centerX, notifY + 37);

      this.codeTrialPromptGraphics.setVisible(true);
      this.codeTrialPromptTitle.setVisible(true);
      this.codeTrialPromptSub.setVisible(true);
      this.codeTrialPromptKey.setVisible(true);
    } else if (this.codeTrialPromptGraphics) {
      this.codeTrialPromptGraphics.setVisible(false);
      this.codeTrialPromptTitle.setVisible(false);
      this.codeTrialPromptSub.setVisible(false);
      this.codeTrialPromptKey.setVisible(false);
    }

    // ── Dialogue UI Screen Positioning & Word Wrapping ──────────────────────
    if (this.isDialogueActive) {
      const boxW  = (camW * 0.8) / zoom;
      const boxH  = 72;
      const boxY  = camH / 2 + camH / 2 / zoom - boxH / 2 - 8;
      const leftX = centerX - boxW / 2;
      const topY  = boxY - boxH / 2;

      this.dialogueBoxGraphics.clear();
      this.dialogueBoxGraphics.fillStyle(0x110e08, 0.93);
      this.dialogueBoxGraphics.fillRect(leftX, topY, boxW, boxH);
      this.dialogueBoxGraphics.lineStyle(2 / zoom, 0xd2b978, 0.85);
      this.dialogueBoxGraphics.strokeRect(leftX, topY, boxW, boxH);

      const padX = 16 / zoom;
      const padY = 12 / zoom;

      this.dialogueSpeakerUI.setPosition(leftX + padX, topY + padY);

      const textTopY = topY + padY + 18;
      const maxTextW = boxW - (padX * 2);

      this.dialogueTextUI.setPosition(leftX + padX, textTopY);
      this.dialogueTextUI.setWordWrapWidth(maxTextW);

      this.dialogueIndicatorUI.setPosition(leftX + boxW - padX, topY + boxH - (10 / zoom));
    }
  }

  showMessage(text) {
    if (this.messageTimer) {
      this.messageTimer.remove();
      this.messageTimer = null;
    }

    this.messageTextUI.setText(text);
    this.messageTextUI.setVisible(true);

    this.messageTimer = this.time.delayedCall(2000, () => {
      this.messageTextUI.setVisible(false);
      this.messageTimer = null;
    });
  }

  /** Where the story goes on. */
  goal() {
    if (this.gateUnlocked || !this.hasTriggeredSealedGate) return this.dungeonExit;
    if (!this.hasCompletedBriefing) return this.grandmasterSpawn;
    if (this.trialActive || this.isTrialResetting || this.trialSuccess) return null; // among the stones already
    return this.trialSlots[Math.floor(STONE_COUNT / 2)];
  }

  /** The keys that mean something now, as they are written on the screen. */
  currentHelp() {
    if (this.isCodeTrialOpen || this.isTransitioningToPlains) return "";
    if (this.isDialogueActive) return "[ENTER] Next   [SPACE] Skip";
    const trial = this.binaryCodeTrialReady ? "   [C] Code Trial" : "";
    return `${this.promptTextUI.visible ? this.promptTextUI.text : ""}${trial}`;
  }

  update() {
    const { player, cursors, wasd } = this;
    if (!player) return;

    // ── Dynamic Y-based Depth Sorting for Player & Grandmaster ────────────────
    if (player.body) {
      player.setDepth(player.body.center.y);
    } else {
      player.setDepth(player.y);
    }

    if (this.grandmaster) {
      this.grandmaster.setDepth(this.grandmaster.y);
    }

    // ── Keep HUD & Dialogue UI elements positioned at bottom of viewport ───────
    this.updateHUDPositions();
    this.guide.update(this.isDialogueActive || this.isCodeTrialOpen || this.isTransitioningToPlains ? null : this.goal());
    this.keyReport.update(this.currentHelp());
    if (player.body) this.footsteps.update({ x: player.body.center.x, y: player.body.bottom });

    // ── Auto-Start Trial 01 when player reaches stones area ──────────────────
    if (this.binaryTrialReady && this.stonesSpawned && !this.trialActive && !this.trialSuccess && !this.isTrialResetting && !this.isDialogueActive) {
      const pFeetX = player.body ? player.body.center.x : player.x;
      const pFeetY = player.body ? player.body.center.y : player.y;

      if (pFeetX >= 320 && pFeetY >= 450) {
        this.startTrial();
      }
    }

    // ── Gate walk-through detection (after gate unlocked) ─────────────────────
    if (this.gateTriggerActive && !this.isTransitioningToPlains && this.dungeonExit) {
      const pFeetX = player.body ? player.body.center.x : player.x;
      const pFeetY = player.body ? player.body.center.y : player.y;
      const dist   = Phaser.Math.Distance.Between(pFeetX, pFeetY, this.dungeonExit.x, this.dungeonExit.y);

      if (dist <= 40) {
        this.beginTransitionToPlains();
      }
    }

    // ── While Dialogue or Code Trial is Active: Freeze Movement & Hide Prompt ─
    if (this.isDialogueActive || this.isCodeTrialOpen) {
      player.body.setVelocity(0, 0);
      if (this.currentAnim) {
        player.anims.stop();
        player.setTexture(this.idleTexture[this.lastFacing]);
        this.currentAnim = null;
      }
      if (this.promptTextUI) {
        this.promptTextUI.setVisible(false);
      }
      return;
    }

    // ── Read inputs ─────────────────────────────────────────────────────────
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

    const way = vx === 0 && vy === 0 ? wayToPointer(this, player) : null;
    if (way) [vx, vy] = [way.x, way.y];

    const isMoving = vx !== 0 || vy !== 0;

    // ── Diagonal normalisation ──────────────────────────────────────────────
    if (!way && vx !== 0 && vy !== 0) {
      const INV_SQRT2 = 0.7071067811865476;
      vx *= INV_SQRT2;
      vy *= INV_SQRT2;
    }

    // ── Apply movement via Arcade velocity ─────────────────────────────────
    player.body.setVelocity(vx * MOVE_SPEED, vy * MOVE_SPEED);

    // ── Facing direction (vertical priority for diagonals) ──────────────────
    if (isMoving) {
      if (way && Math.abs(vx) > Math.abs(vy)) this.lastFacing = vx < 0 ? "left" : "right";
      else if (vy < 0) this.lastFacing = "up";
      else if (vy > 0) this.lastFacing = "down";
      else if (vx < 0) this.lastFacing = "left";
      else             this.lastFacing = "right";
    } else {
      player.body.setVelocity(0, 0);
    }

    // ── Drive animation ─────────────────────────────────────────────────────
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

    // ── Proximity Check & Interaction Detection ─────────────────────────────
    const playerFeetX = player.body ? player.body.center.x : player.x;
    const playerFeetY = player.body ? player.body.center.y : player.y;

    let nearestInteractable = null;
    let shortestDist = Infinity;

    this.interactables.forEach((item) => {
      const dist = Phaser.Math.Distance.Between(playerFeetX, playerFeetY, item.x, item.y);
      if (dist <= item.radius && dist < shortestDist) {
        shortestDist = dist;
        nearestInteractable = item;
      }
    });

    if (nearestInteractable) {
      this.activeInteractable = nearestInteractable;
      this.promptTextUI.setText(nearestInteractable.promptText);
      this.promptTextUI.setVisible(true);
    } else {
      this.activeInteractable = null;
      this.promptTextUI.setVisible(false);
    }
  }
}
