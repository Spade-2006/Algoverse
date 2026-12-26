import Phaser from "phaser";
import playerSpritesheet from "../../../../assets/sprites/player/player-spritesheet.webp";
import tilesetTrees      from "../../../../assets/maps/plains-of-origins/tilesets/Trees/4. Trees.webp";
import tilesetRocks      from "../../../../assets/maps/plains-of-origins/tilesets/Rocks/3. Rocks and cliffs.webp";
import tilesetDecor      from "../../../../assets/maps/plains-of-origins/tilesets/Decor/10. Extras and decor.webp";
import grandmasterImage  from "../../../../assets/characters/grandmaster/grandmaster-idle.webp";
import { gameEvents }    from "../events/gameEvents";
import { audio }         from "../audio/audioManager";
import { Footsteps }     from "../audio/footsteps";
import { Atmosphere }    from "../atmosphere";
import { PROPS, addProp } from "../quests/props";
import { wayToPointer } from "../controls";
import { aimOf, OldBook, pageOf } from "../hints/oldBook";
import { Hud } from "../hud";
import { KeyReport } from "../keyReport";
import { Speech } from "../speech";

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
    this.atmosphere = new Atmosphere(this);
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
    this.atmosphere.addLight(type, x, y);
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

    this.isWalkingToPointer = false;
    this.input.on("pointerdown", (pointer, under) => this.handlePointer(pointer, under));
    this.keyReport = new KeyReport();
    this.footsteps = new Footsteps((x, y) => this.groundAt(x, y));
    this.input.keyboard.on("keydown-H", (event) => this.openBook(event));
    this.events.on("postupdate", this.updateWindows, this);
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
    const next = this.nextQuest();
    return next ? next.goal() : this.wayOn();
  }

  nextQuest() {
    return this.quests.find((quest) => !quest.isSolved);
  }

  // ─── The Old Book ──────────────────────────────────────────────────────────
  /** The page for where the hero is now. Quest 2 has one of its own: see PlainsOfOriginsScene. */
  bookPage() {
    const active = this.quests.find((quest) => quest.isActive);
    if (active) return active.isBusy() ? null : pageOf(active);
    const next = this.nextQuest();
    if (!next && !this.wayOn()) return null;
    return { id: next?.challengeId ?? `road-${this.scene.key}`, isLesson: next?.isWaitingForCode, goal: this.goal() };
  }

  openBook(event) {
    if (this.isDialogueActive || this.isEncounterActive || this.isTransitioning || this.isCodeTrialOpen) return;
    const page = this.bookPage();
    if (page) this.book.open(page, event);
  }

  /** What the scroll in the corner says: what to do, but not where. */
  aim() {
    const page = this.bookPage();
    return page && !page.isPuzzle ? aimOf(page) : null;
  }

  /** The keys that mean something now, as they are written on the screen. */
  currentHelp() {
    if (this.isDialogueActive) return "[ENTER] Next   [SPACE] Skip";
    const active = this.quests.find((quest) => quest.isActive);
    if (active) return `${active.panelHelp.text}   [H] Hints`;
    return `${this.promptTextUI.visible ? this.promptTextUI.text : ""}   [H] Hints`;
  }

  updateWindows() {
    const { center, bottom } = this.player.body;
    this.footsteps.update({ x: center.x, y: bottom });
    const isBusy = this.isDialogueActive || this.isEncounterActive || this.isTransitioning || this.isCodeTrialOpen || this.isPuzzleOpen();
    this.hud.showAim(isBusy || this.isInterlude ? null : this.aim());
    const typing = this.quests.find((quest) => quest.isActive)?.canType() ?? false;
    const isSilent = this.isCodeTrialOpen || this.isTransitioning || this.book.isOpen;
    this.keyReport.update(isSilent ? "" : this.currentHelp(), typing && !this.isDialogueActive && !isSilent);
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

  // ─── Windows ───────────────────────────────────────────────────────────────
  showTitleCard(title, subtitle) {
    this.hud.showCard(title, subtitle);
  }

  createDialogueUI() {
    this.hud = Hud.of(this);
    this.promptTextUI = this.hud.prompt;
    this.speech = new Speech(this, this.hud);
    this.book = new OldBook(this, this.hud);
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
    this.displayDialogueEntry();
  }

  displayDialogueEntry() {
    const entry = this.currentDialogue[this.currentDialogueIdx];
    if (entry) this.speech.say(entry);
  }

  advanceDialogue() {
    if (!this.isDialogueActive || this.speech.finish()) return;
    this.currentDialogue = this.speech.goOn(this.currentDialogue, this.currentDialogueIdx);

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
    this.isDialogueActive     = false;
    this.currentDialogue      = [];
    this.currentDialogueIdx   = 0;

    this.speech.end();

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
    audio.setIntensity(this.quests.find((quest) => quest.isActive)?.tension ?? 0);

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
