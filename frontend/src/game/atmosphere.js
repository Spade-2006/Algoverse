import Phaser from "phaser";
import { ensurePuff, ensureTexture } from "./quests/regionQuest";

/**
 * What makes a map a place: light around lamps and fires, shadows of clouds, glints on the water,
 * things that drift through the air, and grass that grows over the edge of a path.
 */

const ABOVE_WORLD = 1850; // over everything that stands on the ground, under the numbers of a puzzle

/** What drifts through the air: colours, how many at once, how fast, how big, and what it looks like. */
const AIR = {
  DungeonScene: { colors: [0xffb066, 0xff8a3c], every: 260, x: [-6, 6], y: [-22, -8], scale: [0.5, 0], life: 5200, glow: true },
  PlainsOfOriginsScene: { colors: [0xfff6c2, 0xffffff], every: 200, x: [8, 26], y: [-7, 7], scale: [0.45, 0.2], life: 7000 },
  TempleOfEchoesScene: { colors: [0xbfe3ff, 0xd9c8ff], every: 240, x: [-5, 5], y: [-12, -3], scale: [0.5, 0.1], life: 7600, glow: true },
  VerdantArborScene: { colors: [0xdfff7a, 0xffe98a], every: 170, x: [-14, 14], y: [-12, 12], scale: [0.8, 0.2], life: 5200, glow: true },
  PaperIslesScene: { colors: [0xffffff, 0xf4e6c4], every: 330, x: [16, 42], y: [4, 15], scale: [1, 1], life: 9000, shape: "paper" },
  SaltRoadsScene: { colors: [0xffe7bd, 0xffffff], every: 90, x: [55, 120], y: [-3, 9], scale: [0.35, 0.15], life: 5200 },
};
const CLOUDY = new Set(["PlainsOfOriginsScene", "VerdantArborScene", "PaperIslesScene", "SaltRoadsScene", "LongWaterScene"]);

/** Where the ground is so light that a lamp hardly shows. */
const BRIGHT = new Set(["SaltRoadsScene", "LongWaterScene"]);

/** Which things give light: how high above the ground, how wide, and in which colour. */
const LIGHTS = {
  "stone-lantern": [38, 1.7, 0xffb347], lamp: [66, 2, 0xffc45e], campfire: [22, 2.6, 0xff8a2e], "cooking-pot": [18, 1.6, 0xff8a2e],
};

const TILE = 32;
const DOT = 2;               // the ground is drawn in dots of this size
const DOTS = TILE / DOT;
const VARIANTS = 4;
const ROUND = 8;             // how many dots are cut off a corner
const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** How deep the grass grows in, dot by dot along a side. Never the same twice, so that it looks grown and not cut. */
function ragged(variant) {
  let depth = 3;
  return Array.from({ length: DOTS }, (_, i) => {
    depth = Phaser.Math.Clamp(depth + ((variant * 7 + i * i * 3 + i * 5) % 3) - 1, 1, 4);
    return depth;
  });
}

export class Atmosphere {
  constructor(scene) {
    this.scene = scene;
    this.key = scene.scene.key;
    this.water = null;
    this.clouds = [];
    if (AIR[this.key]) this.addAir();
    if (CLOUDY.has(this.key)) this.addClouds();
    scene.events.on("postupdate", this.update, this);
    scene.events.once("shutdown", () => scene.events.off("postupdate", this.update, this));
  }

  /** Somewhere the camera can see, and a little outside of it. */
  somewhere(point = {}) {
    const { x, y, width, height } = this.scene.cameras.main.worldView;
    point.x = x - 80 + Math.random() * (width + 160);
    point.y = y - 80 + Math.random() * (height + 160);
    return point;
  }

  addAir() {
    const { scene } = this;
    const { colors, every, x, y, scale, life, glow, shape } = AIR[this.key];
    ensurePuff(scene, "air-dot", "rgba(255, 255, 255, 1)", "rgba(255, 255, 255, 0)");
    ensureTexture(scene, "air-paper", 12, 9, (context) => {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 1, 12, 8);
      context.fillStyle = "#c9b48a";
      context.fillRect(0, 1, 6, 1);
      context.fillRect(6, 4, 6, 1);
    });
    const size = shape ? 1 : 0.13; // a puff is 96 wide
    this.air = scene.add.particles(0, 0, shape ? "air-paper" : "air-dot", {
      emitZone: { type: "random", source: { getRandomPoint: (point) => this.somewhere(point) } },
      frequency: every,
      lifespan: life,
      speedX: { min: x[0], max: x[1] },
      speedY: { min: y[0], max: y[1] },
      rotate: shape ? { start: 0, end: 260 } : 0,
      scale: { start: scale[0] * size, end: scale[1] * size },
      alpha: { onEmit: () => 0, onUpdate: (particle, key, t) => Math.sin(t * Math.PI) * 0.85 },
      tint: colors,
      blendMode: glow ? "ADD" : "NORMAL",
      advance: life,
    }).setDepth(ABOVE_WORLD);
  }

  addClouds() {
    const { scene } = this;
    ensurePuff(scene, "cloud-shadow", "rgba(10, 14, 40, 0.75)", "rgba(10, 14, 40, 0)");
    for (let i = 0; i < 4; i++) {
      const cloud = scene.add.image(0, 0, "cloud-shadow").setScale(7 + i * 1.6, 3.6 + i * 0.7).setAlpha(0.3).setDepth(ABOVE_WORLD - 1);
      this.clouds.push(cloud);
    }
    this.isPlaced = false;
  }

  update(time, delta) {
    const { worldView: view } = this.scene.cameras.main;
    this.clouds.forEach((cloud, i) => {
      const reach = cloud.displayWidth / 2;
      if (!this.isPlaced) cloud.setPosition(view.x + (i / this.clouds.length) * (view.width + reach), view.y + ((i * 0.37) % 1) * view.height);
      cloud.x += (delta / 1000) * (9 + i * 3);
      if (cloud.x - reach > view.right + 200) cloud.setPosition(view.x - reach - 100, view.y + Math.random() * view.height);
      else if (cloud.x + reach < view.x - 400) cloud.x = view.right + reach;
      if (cloud.y < view.y - 300 || cloud.y > view.bottom + 300) cloud.y = view.y + Math.random() * view.height;
    });
    this.isPlaced = true;
    if (this.water && time > (this.nextGlint ?? 0)) {
      this.nextGlint = time + 70;
      this.glint();
    }
  }

  /** `isWater(tileX, tileY)` says where the light can play. */
  addWater(isWater) {
    this.water = isWater;
    ensureTexture(this.scene, "glint", 16, 4, (context) => {
      context.fillStyle = "#ffffff";
      context.fillRect(2, 0, 12, 2);
      context.fillRect(0, 2, 7, 2);
    });
  }

  glint() {
    const { x, y } = this.somewhere();
    if (!this.water(Math.floor(x / TILE), Math.floor(y / TILE))) return;
    const light = this.scene.add.image(x, y, "glint").setDepth(1).setAlpha(0).setScale(1 + Math.random());
    this.scene.tweens.add({ targets: light, alpha: 0.6, x: x + 9, duration: 650, yoyo: true, onComplete: () => light.destroy() });
  }

  /** The light of one thing that stands on the ground at (x, y). */
  addLight(type, x, y) {
    if (!LIGHTS[type]) return;
    const [height, size, color] = LIGHTS[type];
    this.addGlow(x, y - height, size, color);
  }

  addGlow(x, y, size, color) {
    const { scene } = this;
    const strength = BRIGHT.has(this.key) ? 0.45 : 1;
    ensurePuff(scene, "air-dot", "rgba(255, 255, 255, 1)", "rgba(255, 255, 255, 0)");
    const glow = scene.add.image(x, y, "air-dot").setTint(color).setBlendMode("ADD").setScale(size).setAlpha(0.42 * strength).setDepth(ABOVE_WORLD - 2);
    scene.tweens.add({ targets: glow, alpha: 0.27 * strength, scale: size * 0.9, duration: 420 + Math.random() * 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    return glow;
  }
}

/** Which dots of a tile are grass, when the sides in `mask` lie next to grass. */
function grassDots(mask, variant) {
  const depths = SIDES.map((_, side) => (mask & (1 << side) ? ragged(variant + side * 3) : null));
  return (x, y) => {
    const [fromTop, fromRight, fromBottom, fromLeft] = [y, DOTS - 1 - x, DOTS - 1 - y, x];
    const [top, right, bottom, left] = depths;
    if ((top && fromTop < top[x]) || (bottom && fromBottom < bottom[x])) return true;
    if ((right && fromRight < right[y]) || (left && fromLeft < left[y])) return true;
    return [[top, left, fromTop + fromLeft], [top, right, fromTop + fromRight], [bottom, left, fromBottom + fromLeft], [bottom, right, fromBottom + fromRight]]
      .some(([one, other, distance]) => one && other && distance < ROUND);
  };
}

/**
 * Lets the grass grow over the edge of a path or a pond. `isInside(x, y)` says which tiles belong to it,
 * and `grass` is where the grass is in its sheet: { sheet, x, y }. `bank` is the colour under the edge.
 */
export function growEdges(scene, map, isInside, { name, grass, bank, depth = 0 }) {
  const masks = 2 ** SIDES.length;
  ensureTexture(scene, name, TILE * VARIANTS, TILE * masks, (context) => {
    const source = scene.textures.get(grass.sheet).getSourceImage();
    for (let mask = 1; mask < masks; mask++) {
      for (let variant = 0; variant < VARIANTS; variant++) {
        const isGrass = grassDots(mask, variant);
        for (let i = 0; i < DOTS * DOTS; i++) {
          const [x, y] = [i % DOTS, Math.floor(i / DOTS)];
          const [left, top] = [variant * TILE + x * DOT, mask * TILE + y * DOT];
          if (isGrass(x, y)) context.drawImage(source, grass.x + x * DOT, grass.y + y * DOT, DOT, DOT, left, top, DOT, DOT);
          else if (SIDES.some(([dx, dy]) => isGrass(x + dx, y + dy))) {
            context.fillStyle = bank;
            context.fillRect(left, top, DOT, DOT);
          }
        }
      }
    }
  });
  const texture = scene.textures.get(name);
  const edges = scene.add.blitter(0, 0, name).setDepth(depth);
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      if (!isInside(x, y)) continue;
      const mask = SIDES.reduce((sum, [dx, dy], side) => {
        const [nx, ny] = [x + dx, y + dy];
        const isOpen = nx >= 0 && ny >= 0 && nx < map.width && ny < map.height && !isInside(nx, ny);
        return isOpen ? sum + (1 << side) : sum;
      }, 0);
      if (mask === 0) continue;
      const variant = (x * 5 + y * 3) % VARIANTS;
      const frame = `${mask}-${variant}`;
      if (!texture.has(frame)) texture.add(frame, 0, variant * TILE, mask * TILE, TILE, TILE);
      edges.create(x * TILE, y * TILE, frame);
    }
  }
  return edges;
}
