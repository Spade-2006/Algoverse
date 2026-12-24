import Phaser from "phaser";
import playerSpritesheet from "../../../../assets/sprites/player/player-spritesheet.png";
import tilesetTrees      from "../../../../assets/maps/plains-of-origins/tilesets/Trees/4. Trees.png";
import tilesetRocks      from "../../../../assets/maps/plains-of-origins/tilesets/Rocks/3. Rocks and cliffs.png";
import tilesetDecor      from "../../../../assets/maps/plains-of-origins/tilesets/Decor/10. Extras and decor.png";
import grandmasterImage  from "../../../../assets/characters/grandmaster/grandmaster-idle.png";
import { gameEvents }    from "../events/gameEvents";
import { audio }         from "../audio/audioManager";
import { Footsteps }     from "../audio/footsteps";
import { PROPS, addProp } from "../quests/props";
import { makeClickable, wayToPointer } from "../controls";
import { Guide, KeyReport } from "../guide";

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
const CHARS_PER_SYLLABLE = 3;

/** Whether the word at this place is all in capitals. */
const isShouted = (text, at) => /^[^a-z]*[A-Z]{2}[^a-z]*$/.test(text.slice(text.lastIndexOf(" ", at) + 1).split(" ")[0]);

const SPEAKER_COLORS = {
  GRANDMASTER: "#f0e0a0", ECHO: "#c9a3ff", LEAVES: "#a6e07a", LANTERNS: "#ffc457", BIRD: "#8fd0ff", DUCK: "#b4b9c4",
  SIGNPOST: "#e8b878", "RED POSTMASTER": "#ff8a7a", "BLUE POSTMASTER": "#8ab4ff",
  "A CLERK": "#ffb3d1", "ANOTHER CLERK": "#a9e6c4",
  "CAPTAIN OF ELEVEN": "#ffb07a", "CAPTAIN OF ONE": "#7fe0d8",
  TOLLKEEPER: "#f2a65a", GOAT: "#ffffff", HOST: "#c8ec8a", ACCOUNTANT: "#9fd8b0", NEIGHBOUR: "#ff9d8a", "OTHER NEIGHBOUR": "#8fc7de",
  GOOSE: "#ffffff", COOPER: "#e2b27a", MAYBE: "#d5b89a", "THE DOOR": "#7fc4e8",
};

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

/**
 * What every region after the Dungeon shares: the hero, dialogue, prompts, title
 * cards, quests, saving, and walking to the next region.
 *
 * A subclass builds its map in `create()`, calling the helpers here in order:
 * fadeInScene, createHeroTextures, spawnHero, createDialogueUI, createControls,
 * createQuests, startCamera, listenForTrials.
 */
export class RegionScene extends Phaser.Scene {
  constructor(key, music) {
    super({ key });
    this.regionMusic = music;
  }

  /** Runs on every visit, so nothing is left over from the last one. */
  init(data) {
    this.initSaveData       = data?.initialSaveData ?? null;
    this.isTransitioning    = false;
    this.isEncounterActive  = false;
    this.isCodeTrialOpen    = false;
    this.isDialogueActive   = false;
    this.activeDialogueType = null;
    this.currentDialogue    = [];
    this.currentDialogueIdx = 0;
    this.onDialogueEnd      = null;
    this.typewriterTimer    = null;
    this.typewriterFullText = "";
    this.isTypewriterDone   = false;
    this.quests             = [];
  }

  // ─── Loading ───────────────────────────────────────────────────────────────
  loadImage(key, file) {
    if (!this.textures.exists(key)) this.load.image(key, file);
  }

  preloadShared() {
    if (!this.textures.exists("player-plains")) {
      this.load.spritesheet("player-plains", playerSpritesheet, { frameWidth: FRAME_W, frameHeight: FRAME_H });
    }
    this.loadImage("ts-trees", tilesetTrees);
    this.loadImage("ts-rocks", tilesetRocks);
    this.loadImage("ts-decor", tilesetDecor);
    this.loadImage("grandmaster-idle", grandmasterImage);
  }

  // ─── Setting up ────────────────────────────────────────────────────────────
  fadeInScene() {
    this.cameras.main.resetFX();
    this.cameras.main.setVisible(true);
    this.cameras.main.setAlpha(1);
    this.cameras.main.fadeIn(800, 0, 0, 0);
    this.input.keyboard.enabled = true;
  }

  createHeroTextures() {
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
  }

  /** Puts the hero where the save left them, or at the region's own spawn point. */
  spawnHero(map, spawn) {
    const saved = this.initSaveData?.world?.player;
    const within = (value, size) => (Number.isFinite(value) && value >= 16 && value <= size - 16 ? value : null);
    const spawnX = within(saved?.x, map.widthInPixels) ?? spawn.x;
    const spawnY = within(saved?.y, map.heightInPixels) ?? spawn.y;

    this.player = this.physics.add.sprite(spawnX, spawnY, this.idleTexture.down);
    this.player.setScale(0.17);
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(BODY_W, BODY_H);
    this.player.body.setOffset(
      (NORM_W - BODY_W) / 2,
      NORM_H - BODY_H
    );
  }

  addBlock(x, y, width, height, onTouch) {
    const block = this.add.zone(x, y, width, height);
    this.physics.add.existing(block, true);
    this.physics.add.collider(this.player, block, onTouch);
    return block;
  }

  addScenery(type, x, y) {
    const image = addProp(this, type, x, y);
    if (PROPS[type].solid) this.addBlock(x, y - 14, image.displayWidth * 0.45, 16);
    return image;
  }

  createControls() {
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
    this.xKey     = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);

    makeClickable(this.promptTextUI);
    this.isWalkingToPointer = false;
    this.input.on("pointerdown", (pointer, under) => this.handlePointer(pointer, under));
    this.guide = new Guide(this);
    this.keyReport = new KeyReport();
    this.footsteps = new Footsteps((x, y) => this.groundAt(x, y));
    this.events.on("postupdate", this.updateGuide, this);
  }

  /** A click or a tap: the next words, something in an open puzzle, or a place to walk to. */
  handlePointer(pointer, under) {
    this.isWalkingToPointer = false;
    if (under.length > 0 || this.isTransitioning || this.isCodeTrialOpen) return;
    const active = this.quests.find((quest) => quest.isActive);
    if (this.isDialogueActive) this.advanceDialogue();
    else if (active) active.handleClick(pointer.worldX, pointer.worldY);
    else this.isWalkingToPointer = !this.isPuzzleOpen();
  }

  /** The way out of the region, for when every quest here is solved. */
  wayOn() {
    return null;
  }

  goal() {
    const next = this.quests.find((quest) => !quest.isSolved);
    return next ? next.goal() : this.wayOn();
  }

  /** The keys that mean something now, as they are written on the screen. */
  currentHelp() {
    if (this.isDialogueActive) return "[ENTER] Next   [SPACE] Skip";
    const active = this.quests.find((quest) => quest.isActive);
    if (active) return `${active.panelHelp.text}   [H] Rules`;
    return this.promptTextUI.visible ? this.promptTextUI.text : "";
  }

  updateGuide() {
    const { center, bottom } = this.player.body;
    this.footsteps.update({ x: center.x, y: bottom });
    const isBusy = this.isDialogueActive || this.isEncounterActive || this.isTransitioning || this.isCodeTrialOpen || this.isPuzzleOpen();
    this.guide.update(isBusy ? null : this.goal());
    const typing = this.quests.find((quest) => quest.isActive)?.canType() ?? false;
    this.keyReport.update(this.isCodeTrialOpen || this.isTransitioning ? "" : this.currentHelp(), typing && !this.isDialogueActive);
  }

  /** In story order: each quest opens when the one before it is solved. */
  createQuests(map, questTypes) {
    this.quests = questTypes.map((Quest) => new Quest(this, map, this.initSaveData?.progression));
    this.quests.forEach((quest, i) => {
      if (i === 0 || this.quests[i - 1].isSolved) quest.open(true);
    });
  }

  startCamera(map) {
    this.lastFacing  = "down";
    this.currentAnim = null;

    // ── Physics World Bounds & Camera Setup ─────────────────────────────────
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.setZoom(1.23);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    this.layoutUI();
    this.scale.on("resize", this.layoutUI, this);
  }

  listenForTrials() {
    const handleCodeTrialPassed = ({ challengeId } = {}) => this.handleTrialPassed(challengeId);
    const handleReactCloseCodeTrial = () => {
      this.isCodeTrialOpen = false;
    };
    gameEvents.on("code-trial-passed", handleCodeTrialPassed);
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
  }

  handleTrialPassed(challengeId) {
    this.quests.find((quest) => quest.challengeId === challengeId)?.handleCodePassed();
  }

  // ─── Arriving and leaving ──────────────────────────────────────────────────
  /** The first words of a region. They wait their turn if the hero has already found someone to talk to. */
  greet(lines) {
    if (this.hasArrived || this.isTransitioning) return;
    if (this.isDialogueActive || this.isPuzzleOpen()) {
      this.time.delayedCall(1000, () => this.greet(lines));
      return;
    }
    this.startDialogue(lines, () => {
      this.hasArrived = true;
      this.triggerAutosave();
    });
  }

  /** Fades out and walks into another region, at (x, y) there. */
  travelTo(sceneKey, x, y) {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    this.input.keyboard.enabled = false;
    this.stopPlayer();
    this.promptTextUI.setVisible(false);

    // The next region starts from everything known here, but at its own door
    const progression = { ...this.initSaveData?.progression, ...this.getProgress() };
    this.triggerAutosave();
    this.cameras.main.fadeOut(800, 0, 0, 0);
    this.cameras.main.once("camerafadeoutcomplete", () => {
      this.scene.start(sceneKey, { initialSaveData: { progression, world: { player: { x, y } } } });
    });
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

  // ─── Prompts and dialogue ──────────────────────────────────────────────────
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

    this.promptTextUI = this.add.text(0, 0, "", {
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

  openCodeTerminal(challengeId) {
    this.isCodeTrialOpen = true;
    gameEvents.emit("open-code-trial", { challengeId });
  }

  closeCodeTerminal() {
    gameEvents.emit("close-code-trial");
  }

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

    if (this.typewriterTimer) {
      this.typewriterTimer.remove();
      this.typewriterTimer = null;
    }

    const speakerName = entry.speaker.toUpperCase();
    this.dialogueSpeakerUI.setText(speakerName);

    this.dialogueSpeakerUI.setColor(SPEAKER_COLORS[speakerName] ?? "#00e5ff");

    this.typewriterFullText = entry.text;
    this.isTypewriterDone   = false;
    this.dialogueTextUI.setText("");

    audio.startLine(speakerName);
    const words = entry.text;
    let charIdx = 0;
    this.typewriterTimer = this.time.addEvent({
      delay: TYPEWRITER_SPEED,
      repeat: this.typewriterFullText.length - 1,
      callback: () => {
        charIdx++;
        if (charIdx % CHARS_PER_SYLLABLE === 1 && words[charIdx - 1] !== " ") audio.syllable(speakerName, isShouted(words, charIdx - 1));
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

  /** Shows a prompt, and runs the action when [E] is pressed. */
  offer(prompt, action) {
    this.promptTextUI.setText(prompt).setVisible(true);
    if (Phaser.Input.Keyboard.JustDown(this.eKey)) {
      this.promptTextUI.setVisible(false);
      action();
    }
  }

  /** Whether a puzzle has the camera, so the end of a dialogue must not take it. */
  isPuzzleOpen() {
    return this.quests.some((quest) => quest.isActive);
  }

  onDialogueSkipped() {}

  skipDialogue() {
    if (!this.isDialogueActive && !this.isEncounterActive) return;

    this.tweens.killTweensOf(this.cameras.main);
    if (this.player && !this.isPuzzleOpen()) this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    this.onDialogueSkipped(this.activeDialogueType);
    this.activeDialogueType = null;
    this.isEncounterActive = false;
    this.closeDialogue();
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

  // ─── Saving ────────────────────────────────────────────────────────────────
  /** This region's progress flags. Other regions' flags stay as they were saved. */
  getProgress() {
    return Object.assign({}, ...this.quests.map((quest) => quest.getProgress()));
  }

  triggerAutosave() {
    // Save the sprite position, since that's what create() restores. The physics
    // body sits at the feet, so saving its centre would shift the player each load.
    gameEvents.emit("autosave", {
      progression: this.getProgress(),
      world: {
        scene: this.scene.key,
        player: { x: this.player?.x ?? null, y: this.player?.y ?? null },
      },
    });
  }

  // ─── Every frame ───────────────────────────────────────────────────────────
  /** Returns true while a quest's puzzle holds the hero still. */
  updateQuests(feetX, feetY) {
    audio.playAmbience(this.regionMusic);
    audio.playMusic(this.quests.map((quest) => quest.musicAt(feetX, feetY)).find(Boolean) ?? this.regionMusic);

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

  /** Reads the dialogue keys. Returns true while the hero must stand still. */
  updateDialogue() {
    if (this.isDialogueActive || this.isEncounterActive) {
      if (Phaser.Input.Keyboard.JustDown(this.enterKey)) this.advanceDialogue();
      else if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) this.skipDialogue();
      else this.stopPlayer();
      return true;
    }
    if (this.isCodeTrialOpen || this.isTransitioning) {
      this.stopPlayer();
      return true;
    }
    return false;
  }

  moveHero() {
    const { player, cursors, wasd } = this;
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

    const isUsingKeys = vx !== 0 || vy !== 0;

    if (vx !== 0 && vy !== 0) {
      const INV_SQRT2 = 0.7071067811865476;
      vx *= INV_SQRT2;
      vy *= INV_SQRT2;
    }

    const way = isUsingKeys ? null : wayToPointer(this, player);
    if (way) [vx, vy] = [way.x, way.y];
    const isMoving = vx !== 0 || vy !== 0;

    player.body.setVelocity(vx * MOVE_SPEED, vy * MOVE_SPEED);

    if (isMoving) {
      if (way && Math.abs(vx) > Math.abs(vy)) this.lastFacing = vx < 0 ? "left" : "right";
      else if (vy < 0) this.lastFacing = "up";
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
