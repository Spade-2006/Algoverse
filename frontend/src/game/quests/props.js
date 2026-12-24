/**
 * Scenery for the Plains quests. Each quest's object layer in the map says where
 * a prop stands; this says which part of which sheet to draw.
 *
 * rect: x, y, width, height in the sheet. solid: whether the hero walks around it.
 */
const DECOR = { sheet: "ts-decor", scale: 0.55 };
const DESERT = { sheet: "ts-desert", scale: 0.55 };
const TREES = { sheet: "ts-trees", scale: 0.75, solid: true };

export const PROPS = {
  "signpost":      { ...DECOR, rect: [40, 138, 110, 158], solid: true },
  "banner":        { ...DECOR, rect: [536, 130, 90, 165], solid: true },
  "gravestone":    { ...DECOR, rect: [648, 490, 128, 112], solid: true },
  "grave-cross":   { ...DECOR, rect: [500, 480, 102, 130], solid: true },
  "statue":        { ...DECOR, rect: [198, 478, 102, 134], solid: true },
  "column":        { ...DECOR, rect: [58, 484, 88, 128], solid: true },
  "altar":         { ...DECOR, rect: [338, 480, 122, 126], solid: true, scale: 0.7 },
  "skeleton":      { ...DECOR, rect: [808, 508, 162, 98] },
  "stone-lantern": { ...DECOR, rect: [1388, 154, 100, 142], solid: true },
  "lamp":          { ...DECOR, rect: [1242, 132, 110, 162], solid: true },
  "rope":          { ...DECOR, rect: [1040, 194, 160, 98], solid: true },
  "campfire":      { ...DECOR, rect: [1002, 488, 138, 124], solid: true },
  "log":           { ...DECOR, rect: [846, 788, 186, 98], solid: true },
  "mushroom":      { ...DECOR, rect: [1216, 782, 112, 104] },
  "fern":          { ...DECOR, rect: [1366, 800, 114, 88] },
  "leaves":        { ...DECOR, rect: [1098, 916, 112, 72] },
  "flowers":       { ...DECOR, rect: [412, 916, 112, 72] },
  "berry-bush":    { ...DECOR, rect: [38, 782, 118, 100], solid: true },
  "flower-bush":   { ...DECOR, rect: [204, 788, 120, 96], solid: true },
  "blue-banner":   { ...DECOR, rect: [388, 130, 84, 165], solid: true },
  "fence":         { ...DECOR, rect: [684, 172, 150, 120], solid: true },
  "crate":         { ...DECOR, rect: [372, 336, 112, 112], solid: true, scale: 0.5 },
  "barrel":        { ...DECOR, rect: [530, 332, 98, 114], solid: true, scale: 0.5 },
  "cart":          { ...DECOR, rect: [1316, 340, 182, 132], solid: true },
  "stump":         { ...DECOR, rect: [1348, 518, 126, 92], solid: true, scale: 0.5 },
  "mound":         { ...DECOR, rect: [1242, 930, 100, 58] },
  "pebbles":       { ...DECOR, rect: [1384, 940, 102, 44] },
  "cactus":        { ...DESERT, rect: [280, 566, 166, 278], solid: true },
  "small-cactus":  { ...DESERT, rect: [494, 596, 140, 196], solid: true },
  "young-cactus":  { ...DESERT, rect: [690, 622, 122, 154], solid: true },
  "flower-cactus": { ...DESERT, rect: [648, 812, 202, 168], solid: true },
  "thorn-bush":    { ...DESERT, rect: [904, 826, 132, 154], solid: true },
  "rock-tower":    { ...DESERT, rect: [26, 582, 226, 226], solid: true, scale: 0.8 },
  "rock-stump":    { ...DESERT, rect: [1322, 636, 184, 152], solid: true },
  "skull":         { ...DESERT, rect: [1158, 660, 142, 128] },
  "stones":        { ...DESERT, rect: [46, 882, 236, 66] },
  "ox-skull":      { ...DESERT, rect: [998, 672, 146, 110] },
  "dry-bush":      { ...DESERT, rect: [846, 650, 122, 124] },
  "boulders":      { ...DESERT, rect: [346, 854, 222, 118], solid: true },
  "dead-tree":     { ...TREES, rect: [1265, 782, 172, 190] },
  "autumn-tree":   { ...TREES, rect: [1146, 108, 282, 332] },
  "green-tree":    { ...TREES, rect: [70, 100, 276, 342] },
  "pine":          { ...TREES, rect: [56, 456, 190, 310] },
  "cliff":         { sheet: "ts-rocks", scale: 0.8, rect: [1064, 494, 198, 204], solid: true },
  "pillar":        { sheet: "ts-rocks", scale: 0.84, rect: [906, 496, 112, 194] },
  "boulder-pile":  { sheet: "ts-rocks", scale: 0.6, rect: [872, 124, 140, 104], solid: true },
  "wood-pile":     { ...DECOR, rect: [668, 336, 154, 112], solid: true },
  "cooking-pot":   { ...DECOR, rect: [1174, 480, 140, 144], solid: true },
  "bench":         { ...DECOR, rect: [676, 670, 134, 82], solid: true },
  "flower-box":    { ...DECOR, rect: [844, 658, 128, 96], solid: true },
  "pot":           { ...DECOR, rect: [1310, 668, 80, 88], solid: true },
  "plant":         { ...DECOR, rect: [1414, 672, 68, 84], solid: true },
  "slab":          { sheet: "ts-rocks", scale: 0.46, rect: [46, 748, 202, 204] },
};

/** Draws one prop standing on (x, y). */
export function addProp(scene, type, x, y) {
  const { sheet, scale, rect } = PROPS[type];
  const texture = scene.textures.get(sheet);
  const frame = `prop-${type}`;
  if (!texture.has(frame)) texture.add(frame, 0, ...rect);
  return scene.add.image(x, y, sheet, frame).setOrigin(0.5, 1).setScale(scale).setDepth(y - 6);
}
