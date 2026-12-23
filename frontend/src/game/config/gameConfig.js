import Phaser from "phaser";
import DungeonScene from "../scenes/DungeonScene";
import PlainsOfOriginsScene from "../scenes/PlainsOfOriginsScene";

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
      game.scene.add("DungeonScene", DungeonScene);
      game.scene.add("PlainsOfOriginsScene", PlainsOfOriginsScene);

      const startKey = initialSaveData?.world?.scene === "PlainsOfOriginsScene"
        ? "PlainsOfOriginsScene"
        : "DungeonScene";
      game.scene.start(startKey, initialSaveData ? { initialSaveData } : {});
    },
  },
});
