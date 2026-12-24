import Phaser from "phaser";
import DungeonScene from "../scenes/DungeonScene";
import PlainsOfOriginsScene from "../scenes/PlainsOfOriginsScene";
import TempleOfEchoesScene from "../scenes/TempleOfEchoesScene";
import VerdantArborScene from "../scenes/VerdantArborScene";
import PaperIslesScene from "../scenes/PaperIslesScene";
import SaltRoadsScene from "../scenes/SaltRoadsScene";
import LongWaterScene from "../scenes/LongWaterScene";

const SCENES = { DungeonScene, PlainsOfOriginsScene, TempleOfEchoesScene, VerdantArborScene, PaperIslesScene, SaltRoadsScene, LongWaterScene };

export const createGameConfig = (parentElement, initialSaveData = null) => ({
  type: Phaser.AUTO,
  parent: parentElement,
  width: "100%",
  height: "100%",
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  render: {
    pixelArt: true,
    roundPixels: true,
  },
  backgroundColor: "#080a10",
  // Scenes are added in postBoot so only the one we want starts, exactly once.
  scene: [],
  callbacks: {
    postBoot: (game) => {
      Object.entries(SCENES).forEach(([key, scene]) => game.scene.add(key, scene));

      const savedKey = initialSaveData?.world?.scene;
      const startKey = Object.hasOwn(SCENES, savedKey ?? "") ? savedKey : "DungeonScene";
      game.scene.start(startKey, initialSaveData ? { initialSaveData } : {});
    },
  },
});
