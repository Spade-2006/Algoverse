import Phaser from "phaser";
import { IslesQuest, LAGOON, paintFog, rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";

export const ROAD = { edge: 0x6b4a2c, fill: 0xc08a52, seam: 0xe2b87e };
export const GIFT = { edge: 0x2c5a24, fill: 0x8cc65a, seam: 0xffe9a0 }; // a road that pays
export const CHEAPEST_WAY = { edge: 0x7a4a08, fill: 0xffd75a, seam: 0xfff3b0 };

/** A town on a rock in the salt: a few houses, a tower, or tents round a kiln. */
const paintTown = (kind) => (context) => {
  const oval = (color, y, rx, ry) => {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(42, y, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  };
  oval("rgba(90, 80, 60, 0.28)", 38, 42, 20);
  oval("#4a2a14", 34, 39, 21);
  oval("#9a6030", 31, 38, 20);
  oval("#ffe2a0", 25, 38, 19);
  oval("#eebe72", 25, 35, 17);
  oval("#f4cb84", 23, 31, 13);
  const house = (x, y, width, height, door = true) => {
    rects(context, [["#3a2210", x - 2, y - 2, width + 4, height + 3], ["#dba765", x, y, width, height], ["#fbe0ac", x, y, width, 3], ["#b67f43", x + width - 4, y + 3, 4, height - 3]]);
    if (door) rects(context, [["#2f6f8f", x + Math.floor(width / 2) - 3, y + height - 9, 6, 9]]);
    rects(context, [["#3a2210", x + 3, y + 6, 3, 4]]);
  };
  if (kind === 0) {
    house(14, 8, 18, 17);
    house(48, 5, 20, 19);
    house(33, 14, 16, 15);
  }
  if (kind === 1) {
    house(36, -2, 13, 28, false);
    rects(context, [["#3a2210", 34, 0, 17, 5], ["#b03a2e", 36, 0, 13, 3], ["#3a2210", 40, 10, 5, 6]]);
    house(17, 12, 17, 15);
    house(53, 11, 15, 14);
  }
  if (kind === 2) {
    const tent = (x, y, color, shade) => {
      for (const [fill, dx, size] of [["#3a2210", 0, 13], [color, 0, 10], [shade, 3, 6]]) {
        context.fillStyle = fill;
        context.beginPath();
        context.moveTo(x + dx, y - size - 3);
        context.lineTo(x + dx + size, y + 10);
        context.lineTo(x + dx - size, y + 10);
        context.fill();
      }
    };
    tent(20, 16, "#f4ead0", "#cbbc94");
    tent(64, 14, "#f4ead0", "#cbbc94");
    rects(context, [["#3a2210", 33, 6, 19, 22], ["#a8653a", 35, 8, 15, 18], ["#3a2210", 38, 0, 9, 8], ["#ffb347", 39, 18, 7, 8], ["#fff0b8", 41, 21, 3, 5]]);
  }
};

/** Receipt. It looks to the right. */
function paintGoat(context) {
  rects(context, [
    // Legs, body, tail
    ["#2b1d12", 10, 24, 5, 12], ["#2b1d12", 17, 25, 5, 11], ["#2b1d12", 26, 25, 5, 11], ["#2b1d12", 32, 24, 5, 12],
    ["#d9d0bd", 11, 24, 3, 9], ["#f7f2e6", 18, 25, 3, 8], ["#d9d0bd", 27, 25, 3, 8], ["#f7f2e6", 33, 24, 3, 9],
    ["#2b1d12", 7, 11, 32, 16], ["#f7f2e6", 9, 13, 28, 12], ["#d9d0bd", 9, 21, 28, 4], ["#2b1d12", 4, 9, 6, 7], ["#f7f2e6", 5, 10, 4, 5],
    // Head, horns, ear, eye, beard
    ["#2b1d12", 32, 3, 16, 14], ["#f7f2e6", 34, 5, 12, 10], ["#2b1d12", 33, 0, 4, 6], ["#2b1d12", 39, 0, 4, 6], ["#b9a981", 34, 1, 2, 4], ["#b9a981", 40, 1, 2, 4],
    ["#d9d0bd", 31, 7, 4, 3], ["#2b1d12", 41, 8, 3, 3], ["#e0a09a", 44, 11, 3, 2], ["#2b1d12", 40, 16, 5, 6], ["#f7f2e6", 41, 15, 3, 5],
    // A saddlebag with a slip of paper in it
    ["#2b1d12", 17, 12, 12, 11], ["#a23b2e", 18, 13, 10, 9], ["#f4ead0", 21, 8, 6, 7], ["#8a7a55", 22, 10, 4, 1],
  ]);
}

/**
 * What the quests of the Salt Roads share: towns on the white pan instead of islands in a
 * lake, roads with a price, a sandstorm instead of fog, and a goat instead of a boat.
 */
export class TownsQuest extends IslesQuest {
  createOwn() {
    const { scene } = this;
    for (const kind of [0, 1, 2]) ensureTexture(scene, `salt-town-${kind}`, 84, 58, paintTown(kind));
    ensureTexture(scene, "goat", 50, 37, paintGoat);
    ensureTexture(scene, "sandstorm", LAGOON.width / 2, LAGOON.height / 2, paintFog("#d9ae6c"));
    this.fog.setTexture("sandstorm");
    this.boat.setTexture("goat").setScale(0.9);
  }

  get travelSound() {
    return "hooves";
  }

  isleTexture(i) {
    return `salt-town-${i === 0 ? 1 : (i * 2) % 3}`;
  }

  drawRoad(from, to, { edge, fill, seam }) {
    const { planks } = this;
    planks.lineStyle(15, edge).lineBetween(from.x, from.y, to.x, to.y);
    planks.lineStyle(11, fill).lineBetween(from.x, from.y, to.x, to.y);
    const length = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
    const [dx, dy] = [(to.x - from.x) / length, (to.y - from.y) / length];
    planks.lineStyle(2, seam);
    for (let d = 4; d < length - 6; d += 13) planks.lineBetween(from.x + dx * d, from.y + dy * d, from.x + dx * (d + 6), from.y + dy * (d + 6));
  }

  /** The price of a road, on a coin in the middle of it. */
  drawCoin(from, to, price) {
    const isSteep = Math.abs(to.y - from.y) > Math.abs(to.x - from.x);
    const [x, y] = [(from.x + to.x) / 2, (from.y + to.y) / 2 + (isSteep ? 4 : 0)];
    this.marks.fillStyle(0x5a3a08).fillCircle(x, y, 13);
    this.marks.fillStyle(price === 0 ? 0xf4f1e6 : 0xf2c53d).fillCircle(x, y, 11);
    this.marks.lineStyle(1.5, price === 0 ? 0xb9b2a0 : 0xb98a1c).strokeCircle(x, y, 8.5);
    this.drawLabel(x, y, `${price}`);
  }

  /** On a one-way road the coin has a point, and what a road pays is on a green one. */
  drawOneWayCoin(from, to, price) {
    const isGift = price < 0;
    const isSteep = Math.abs(to.y - from.y) > Math.abs(to.x - from.x);
    const [x, y] = [(from.x + to.x) / 2, (from.y + to.y) / 2 + (isSteep ? 4 : 0)];
    const length = Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y);
    const [dx, dy] = [(to.x - from.x) / length, (to.y - from.y) / length];
    const shape = (color, radius, reach) => {
      const [width, back] = [radius * 0.9, radius * 0.45];
      this.marks.fillStyle(color).fillCircle(x, y, radius).fillTriangle(
        x + dx * reach, y + dy * reach,
        x + dx * back - dy * width, y + dy * back + dx * width,
        x + dx * back + dy * width, y + dy * back - dx * width,
      );
    };
    shape(isGift ? 0x12401f : 0x5a3a08, 14, 25);
    shape(isGift ? 0xb7ec8c : 0xf2c53d, 11.5, 20);
    this.drawLabel(x, y, `${price}`);
  }

  /** What a town costs so far on a paper tag, or on a green seal once it is settled. */
  drawPrice(x, y, price, isSettled) {
    const { marks } = this;
    marks.fillStyle(0x2b1a0d).fillRoundedRect(x - 15, y - 11, 30, 22, 5);
    marks.fillStyle(isSettled ? 0x2f7d4a : 0xf7efd8).fillRoundedRect(x - 13, y - 9, 26, 18, 4);
    if (isSettled) this.drawText(x, y, `${price}`, "14px");
    else this.drawLabel(x, y, `${price}`);
  }
}
