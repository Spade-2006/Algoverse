import {
  STAGE_COUNT, accuse, createLake, declarePeace, explainMistake, goBack, look, raiseFlag, startNext,
} from "../puzzles/twoPostmasters";
import { IslesQuest, rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";
import * as lines from "./postmastersDialogue";

const LIST = { x: 172, y: 988, step: 64 };
const WRONG = { edge: 0x4a0a0a, fill: 0xff5a4a, seam: 0x8c1f16 };

const PLAN = {
  number: 17,
  unlocks: "graphTwoColoursUnlocked",
  challengeId: "graph-two-colours",
  choice: "postmasters",
  layer: "Two Postmasters",
  grandmaster: "postmasters_grandmaster",
  view: { x: 500, y: 786 },
  heroSpot: { x: 330, y: 1084 },
  region: { left: 64, right: 940, top: 400, bottom: 1200 },
  music: "feud",
  panelColor: 0x9a7ae0,
  title: "THE TWO POSTMASTERS",
  subtitle: "kindly tell my colleague",
  prompt: "[E] Take the flags",
  lines,
  rules: { create: createLake, stageCount: STAGE_COUNT, explain: explainMistake },
};

const COATS = {
  red: { dark: "#6e1a1a", main: "#b8322c", light: "#dc5a4c" },
  blue: { dark: "#1c3468", main: "#3b66b8", light: "#6f9ae6" },
};

/** A postmaster with folded arms, looking to one side: 1 for right, -1 for left. */
const paintPostmaster = ({ dark, main, light }, side) => (context) => {
  if (side < 0) {
    context.translate(context.canvas.width, 0);
    context.scale(-1, 1);
  }
  rects(context, [
    ["rgba(0, 0, 0, 0.25)", 5, 63, 30, 5],
    // Boots and trousers
    ["#1c120a", 11, 56, 8, 9], ["#1c120a", 21, 56, 9, 9], ["#33281f", 12, 48, 7, 9], ["#33281f", 21, 48, 7, 9],
    // Coat
    ["#1c120a", 7, 25, 26, 27], [main, 9, 27, 22, 23], [dark, 9, 44, 22, 6], [light, 9, 27, 4, 17], ["#e8c65a", 25, 30, 3, 3], ["#e8c65a", 25, 46, 3, 3],
    // Folded arms, and the strap of a bag
    ["#1c120a", 10, 34, 22, 9], [main, 11, 35, 20, 7], [light, 11, 35, 20, 2], ["#e9b98c", 28, 36, 5, 5], ["#5a3819", 9, 27, 4, 4], ["#5a3819", 13, 31, 4, 4],
    ["#1c120a", 1, 40, 12, 15], ["#8a5a31", 3, 42, 8, 11], ["#ece0c2", 4, 40, 6, 3],
    // Head
    ["#1c120a", 11, 9, 20, 18], ["#e9b98c", 13, 11, 16, 14], ["#1c120a", 24, 16, 3, 4], ["#d19a6c", 29, 18, 3, 4], ["#f2f0ea", 22, 22, 9, 3], ["#a8a49a", 13, 13, 4, 9],
    // Cap, with a horn on it
    ["#1c120a", 9, 1, 23, 12], [main, 11, 3, 19, 8], [light, 11, 3, 19, 2], [dark, 11, 9, 19, 2], ["#1c120a", 27, 9, 9, 4], ["#e8c65a", 22, 5, 5, 4],
  ]);
};

/** A flag on a pole. The letter helps anyone who can't tell the colours apart. */
const paintFlag = (colour) => (context) => {
  const { dark, main, light } = COATS[colour];
  rects(context, [
    ["#2b1a0d", 2, 0, 5, 40], ["#c9a05c", 3, 1, 2, 38],
    ["#1c120a", 6, 2, 27, 21], [main, 7, 4, 24, 17], [light, 7, 4, 24, 3], [dark, 7, 18, 24, 3],
  ]);
  context.fillStyle = "#ffffff";
  context.font = "bold 14px Consolas, monospace";
  context.textAlign = "center";
  context.fillText(colour === "red" ? "R" : "B", 19, 17);
};

const paintTag = (main) => (context) => {
  rects(context, [["#1c120a", 0, 0, 58, 34], ["#f4ead0", 2, 2, 54, 30], [main, 2, 2, 54, 8]]);
};

/**
 * The Paper Isles, Quest 17: share the islands between red post and blue post, so that
 * every bridge has one end of each, or find the bridge that makes it impossible. Rules live
 * in puzzles/twoPostmasters.js; this draws them and reads the keys.
 */
export class PostmastersQuest extends IslesQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    const { scene } = this;
    this.feudLine = 0;
    this.postmasters = ["red", "blue"].map((colour) => {
      const { x, y } = this.objects.find((o) => o.name === `${colour}_postmaster`);
      ensureTexture(scene, `postmaster-${colour}`, 40, 68, paintPostmaster(COATS[colour], colour === "red" ? -1 : 1));
      ensureTexture(scene, `flag-${colour}`, 34, 40, paintFlag(colour));
      ensureTexture(scene, `tag-${colour}`, 58, 34, paintTag(COATS[colour].main));
      scene.add.image(x, y, `postmaster-${colour}`).setOrigin(0.5, 0.95).setDepth(y);
      this.addBlock(x, y, 34, 20);
      return { x, y };
    });
    ensureTexture(scene, "tag-none", 58, 34, paintTag("#cbbc94"));
  }

  /** The bridge is built when the quest before this one is solved. */
  open(isAlreadyOpen = false) {
    super.open();
    this.scene.buildBridge("postmasters", isAlreadyOpen);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, isles, at, picked, flags, string, badBridge } = this.state;
    const count = flags.filter(Boolean).length;
    const title = `LAKE ${stage + 1} OF ${STAGE_COUNT}     ${count} OF ${isles.length} FLAGS`;
    if (phase === "lost") return [title, "...", ""];
    if (phase === "done") {
      if (!badBridge) return [title, "Every bridge has two colours", "The lake can be shared"];
      const [from, to] = badBridge.map((i) => isles[i].name);
      return [title, `${from} and ${to} are both ${flags[at]}`, "No choice of flags would have helped"];
    }

    const here = isles[at].name;
    if (flags[at] === null) return [title, `${here} has no flag`, "[R] Red   [B] Blue   [Q] Leave"];
    const back = string.length > 1 ? "[G] Back along the string" : "[N] Next without a flag   [P] All is well";
    if (picked === null) return [title, `${here} is ${flags[at]}`, `[A] [D] Look   ${back}   [Q] Leave`];
    const choice = "[R] [B] Flag   [X] Wrong bridge";
    const shortBack = string.length > 1 ? "[G] Back" : "[N] Next   [P] All is well";
    return [title, `${here} (${flags[at]}) to ${isles[picked].name} (${flags[picked] ?? "no flag"})`, `[A] [D] Look   ${choice}   ${shortBack}   [Q] Leave`];
  }

  /** The string, from the first island of this piece to the boat. */
  way() {
    return this.isActive && this.state.phase === "flagging" ? this.state.string : [];
  }

  bridgeStyle(a, b) {
    const { badBridge } = this.state;
    return badBridge?.includes(a) && badBridge.includes(b) ? WRONG : super.bridgeStyle(a, b);
  }

  drawOnIsle(i, x, y) {
    const flag = this.state.flags[i];
    if (flag) this.addDrawing(x + 2, y - 26, `flag-${flag}`);
  }

  /** The list of every island, with the flag it has. */
  drawQuay() {
    const { isles, flags, at } = this.state;
    isles.forEach(({ name }, i) => {
      const x = LIST.x + i * LIST.step;
      this.addDrawing(x, LIST.y, `tag-${flags[i] ?? "none"}`);
      this.drawLabel(x, LIST.y + 5, name);
      if (i === at) this.marks.lineStyle(3, 0xffe27a).strokeRect(x - 30, LIST.y - 18, 60, 36);
    });
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    switch (key) {
      case "a": case "arrowleft": return { after: look(state, -1) };
      case "d": case "arrowright": return { after: look(state, 1) };
      case "r": return { after: raiseFlag(state, "red"), sound: "flag" };
      case "b": return { after: raiseFlag(state, "blue"), sound: "flag" };
      case "x": return { after: accuse(state) };
      case "g": return { after: goBack(state) };
      case "n": return { after: startNext(state) };
      case "p": return { after: declarePeace(state), sound: "bell" };
      default: return null;
    }
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    if (!this.isNear(feetX, feetY, this.grandmaster) && this.postmasters.some((place) => this.isNear(feetX, feetY, place))) {
      this.offer("[E] Talk", () => {
        if (this.isSolved) this.scene.startDialogue(lines.AT_REST);
        else if (!this.isBriefed) this.talkToGrandmaster();
        else this.scene.startDialogue(lines.FEUD[this.feudLine++ % lines.FEUD.length]);
      });
    }
    return false;
  }
}
