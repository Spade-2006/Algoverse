import { audio } from "./audioManager";

const STRIDE = 52; // how far the hero gets between two footfalls of the walking animation
const JUMP = 200;  // further than this in one frame is no walk, but a new place
const REST_MS = 120; // a fast screen draws frames between two moves, so one still frame is no rest

/** Plays a footstep for every stride, whoever or whatever moves the hero. */
export class Footsteps {
  /** `groundAt(x, y)` says what is underfoot: stone, grass, dirt, wood, sand or snow. */
  constructor(groundAt) {
    this.groundAt = groundAt;
    this.walked = 0;
    this.movedAt = 0;
  }

  update({ x, y }) {
    const distance = this.last ? Math.hypot(x - this.last.x, y - this.last.y) : 0;
    this.last = { x, y };
    if (distance > JUMP) return;
    const now = performance.now();
    if (distance < 0.1) return;
    // The first step is heard soon after setting off
    if (now - this.movedAt > REST_MS) this.walked = STRIDE * 0.7;
    this.movedAt = now;
    this.walked += distance;
    if (this.walked < STRIDE) return;
    this.walked = 0;
    audio.sfx(`step-${this.groundAt(x, y)}`);
  }
}

/** The ground at a place: the first of the `layers` with a tile there, or else `base`. */
export const groundFrom = (base, layers) => (x, y) => layers.find(([layer]) => layer?.getTileAtWorldXY(x, y)?.index > 0)?.[1] ?? base;
