import Phaser from "phaser";
import plainsMapJson     from "../../../../assets/maps/plains-of-origins/maps/plains-of-origin.json";
import tilesetGrass      from "../../../../assets/maps/plains-of-origins/tilesets/Grass/1. Grass and dirt.png";
import tilesetWater      from "../../../../assets/maps/plains-of-origins/tilesets/Water/2. Water.png";
import tilesetPaths      from "../../../../assets/maps/plains-of-origins/tilesets/Paths/6. Dirt paths.png";
import tilesetDesert     from "../../../../assets/maps/plains-of-origins/tilesets/Desert/8. Desert.png";
import obeliskImg        from "../../../../assets/maps/plains-of-origins/quest-1/Soul-Bind Obelisk,.png";
import runeStoneImg      from "../../../../assets/maps/plains-of-origins/quest-1/Rune Stone.png";
import { gameEvents }    from "../events/gameEvents";
import { audio }         from "../audio/audioManager";
import { groundFrom } from "../audio/footsteps";
import { makeClickable } from "../controls";
import {
  PILLAR_COUNT, createResonancePuzzle, currentSum, canMove, movePointer, explainFailure,
} from "../puzzles/resonancePuzzle";
import { RegionScene } from "./regionScene";
import { MistCorridorQuest } from "../quests/mistCorridorQuest";
import { ArtilleryQuest } from "../quests/artilleryQuest";
import { SiegeQuest } from "../quests/siegeQuest";
import { ArmyQuest } from "../quests/armyQuest";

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
  { speaker: "Hero", text: "How long have you been STANDING there?" },
  { speaker: "Grandmaster", text: "Long enough to hear the noise your nose made." },
  { speaker: "Grandmaster", text: "There are two pillars in the ruins to the north. They hold this shut. Go and disappoint them." },
];

// ─── Quest 1 Story Dialogue ───────────────────────────────────────────────────
const DISCOVERY_DIALOGUE = [
  { speaker: "Grandmaster", text: "So... you found them." },
  { speaker: "Hero", text: "These pillars... they're feeding the barrier?" },
  { speaker: "Grandmaster", text: "Not feeding it. Binding it." },
  { speaker: "Grandmaster", text: "Each stone carries a harmonic frequency." },
  { speaker: "Grandmaster", text: "Two frequencies, chosen correctly, can force the pillars into resonance." },
  { speaker: "Hero", text: "So I make two rocks sing together, and a bigger rock falls over." },
  { speaker: "Grandmaster", text: "I spent forty years on a poem about this. That was better." },
  { speaker: "Hero", text: "And if I choose wrong?" },
  { speaker: "Grandmaster", text: "Then you will hear it. So will everyone in the next valley." },
];

const TRIAL_RULES_DIALOGUE = [
  { speaker: "Grandmaster", text: "Seven runes, their frequencies rising from left to right. You may hear only two at a time." },
  { speaker: "Grandmaster", text: "You begin holding the lowest and the highest. Let go of one, and you take the next rune inward." },
  { speaker: "Grandmaster", text: "If they are too quiet together, let the quiet one go. If they are too loud, the loud one." },
  { speaker: "Hero", text: "And the one I let go?" },
  { speaker: "Grandmaster", text: "It is gone for good. Do not wave. It encourages them." },
];

const FIRST_PILLAR_DIALOGUE = [
  { speaker: "Hero", text: "One pillar DOWN!" },
  { speaker: "Grandmaster", text: "It is still standing." },
  { speaker: "Hero", text: "Down on the INSIDE." },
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
  { speaker: "Hero", text: "I walked into it with my FACE." },
  { speaker: "Grandmaster", text: "It remembers you fondly." },
  { speaker: "Hero", text: "Then what was it for?" },
  { speaker: "Grandmaster", text: "To keep something else out." },
  { speaker: "Hero", text: "...You could have led with that." },
  { speaker: "Grandmaster", text: "The bridge is open. Do not stand in the red." },
];

function createQuest1State(pillar = 0) {
  return { discovered: false, solved: false, ...createResonancePuzzle(pillar) };
}

export default class PlainsOfOriginsScene extends RegionScene {
  constructor() {
    super("PlainsOfOriginsScene", "plains");
  }

  preload() {
    this.preloadShared();

    if (!this.cache.tilemap.exists("plains-of-origin")) {
      this.cache.tilemap.add("plains-of-origin", {
        format: Phaser.Tilemaps.Formats.TILED_JSON,
        data:   plainsMapJson,
      });
    }

    this.loadImage("ts-grass", tilesetGrass);
    this.loadImage("ts-water", tilesetWater);
    this.loadImage("ts-paths", tilesetPaths);
    this.loadImage("ts-desert", tilesetDesert);

    this.loadImage("obelisk", obeliskImg);
    this.loadImage("rune-stone", runeStoneImg);
  }

  create() {
    this.fadeInScene();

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

      this.createHeroTextures();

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
      this.groundAt = groundFrom("grass", [[templeLayer, "stone"], [pathsLayer, "dirt"]]);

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

      this.spawnHero(map, spawnObj ?? { x: 20, y: 84 });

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

      this.createControls();
      this.hKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.H);

      this.createQuests(map, [MistCorridorQuest, ArtilleryQuest, SiegeQuest, ArmyQuest]);

      this.startCamera(map);

      // ── Trigger Original Plains Introductory Title Card Event ───────────────
      if (!this.hasSeenPlainsIntro) {
        this.hasSeenPlainsIntro = true;
        this.showTitleCard("PLAINS OF ORIGINS", "an ancient expanse beyond the Gate");
      }

      // Sync labels & HUD card state
      this.updateRuneLabels();
      this.refreshObelisks();

      this.listenForTrials();

      window.dispatchEvent(new CustomEvent("algoverse:plains-arrived"));
      this.triggerAutosave();
    } catch (error) {
      console.error("[PLAINS FATAL ERROR]", error, error?.stack);
    }
  }

  // ─── Location Title Card ───────────────────────────────────────────────────
  createDialogueUI() {
    super.createDialogueUI();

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
    makeClickable(this.controlsCardUI);
  }

  goal() {
    if (this.quest1State.solved) return super.goal();
    return this.hasInspectedBarrier ? this.quest1CenterObj : this.area1ExitObj;
  }

  wayOn() {
    return this.quests.at(-1).roadGrandmaster;
  }

  currentHelp() {
    const isPlaying = this.quest1PuzzleActive && !this.isDialogueActive;
    return isPlaying ? this.controlsCardUI.text.replace("\n", "   ") : super.currentHelp();
  }

  // Camera zoom also scales fixed UI around the screen centre, so UI must stay
  // inside the visible area (screen size / zoom), not the raw screen size.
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
      this.controlsCardUI.setText("[A] Release L  [D] Release R\n[ENTER] Strike  [H] Rules  [Q] Leave");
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
    audio.sfx("shield");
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
    audio.sfx("rune");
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
    audio.sfx("crumble");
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
    audio.sfx("crumble");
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
    this.startDialogue(PHYSICAL_SUCCESS_DIALOGUE, () => this.openCodeTerminal("two-pointers"));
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

      audio.sfx("fanfare");
      audio.sfx("barrier");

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
  /** Returns true while a quest's puzzle holds the hero still. */
  isPuzzleOpen() {
    return this.quest1PuzzleActive || super.isPuzzleOpen();
  }

  /** Advances ONLY the flag for whichever dialogue was playing. */
  onDialogueSkipped(type) {
    if (type === "barrier") {
      this.hasInspectedBarrier = true;
    } else if (type === "ruin") {
      // Marked discovered, but the player must still press [E] Begin Trial
      if (this.quest1State) this.quest1State.discovered = true;
      this.quest1PuzzleActive = false;
    }
    this.updateRuneLabels();
  }

  handleTrialPassed(challengeId) {
    if (challengeId === "two-pointers" && !this.quest1State?.solved) this.handleCodeTrialSuccess();
    else super.handleTrialPassed(challengeId);
  }

  getProgress() {
    return {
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
      ...super.getProgress(),
    };
  }

  update() {
    if (!this.player || this.updateDialogue()) return;
    const { player, cursors, wasd } = this;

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
            this.openCodeTerminal("two-pointers");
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
      } else if (Phaser.Input.Keyboard.JustDown(this.hKey)) {
        this.startDialogue(TRIAL_RULES_DIALOGUE);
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

    this.moveHero();
  }
}
