import Phaser from "phaser";
import { gameEvents } from "./events/gameEvents";
import { asksForArrows, asksForDigits, buttonsIn } from "./controls";

const NEAR = 130;    // the hero can see it from here
const REACH = 46;    // from the hero to the arrow
const DEPTH = 1900;  // above the world, below the windows

/** A small golden arrow beside the hero that points to where the story goes on. */
export class Guide {
  constructor(scene) {
    this.scene = scene;
    this.arrow = scene.add.graphics().setDepth(DEPTH).setVisible(false);
    this.arrow.fillStyle(0x2b1a0d).fillTriangle(13, 0, -9, -10, -9, 10);
    this.arrow.fillStyle(0xffd75a).fillTriangle(9, 0, -6, -6, -6, 6);
  }

  /** `goal` is a place on the map, or null when there is nothing to point at. */
  update(goal) {
    const { player } = this.scene;
    const [x, y] = [player.x, player.y];
    const isShown = !!goal && Phaser.Math.Distance.Between(x, y, goal.x, goal.y) > NEAR;
    this.arrow.setVisible(isShown);
    if (!isShown) return;
    const angle = Phaser.Math.Angle.Between(x, y, goal.x, goal.y);
    const reach = REACH + Math.sin(this.scene.time.now / 220) * 4;
    this.arrow.setPosition(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach).setRotation(angle);
  }
}

/** Tells the page which keys mean something now, so that it can show them as buttons on a phone. */
export class KeyReport {
  constructor() {
    this.last = "";
  }

  update(help, canType = false) {
    const isTyping = canType || asksForDigits(help);
    const signature = `${help}|${isTyping}`;
    if (signature === this.last) return;
    this.last = signature;
    const keys = buttonsIn(help).filter(({ key }) => !isTyping || !/^\d$/.test(key));
    gameEvents.emit("keys", { keys, isTyping, isSteering: asksForArrows(help) });
  }
}
