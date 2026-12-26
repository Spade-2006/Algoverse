import {
  STAGE_COUNT, askNext, createRound, explainMistake, look, sayNoWay, stamp, stepBack, turnBack,
} from "../puzzles/firstRound";
import { IslesQuest, rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";
import * as lines from "./islesDialogue";

const LINE = { x: 322, y: 1694, step: 74 };

const PLAN = {
  number: 16,
  unlocks: "graphBreadthFirstUnlocked",
  challengeId: "graph-breadth-first",
  choice: "isles",
  layer: "First Round",
  grandmaster: "round_grandmaster",
  view: { x: 544, y: 1490 },
  heroSpot: { x: 310, y: 1762 },
  region: { left: 64, right: 1000, top: 1100, bottom: 1910 },
  music: "rounds",
  panelColor: 0xe8b878,
  title: "THE FIRST ROUND",
  subtitle: "one letter, no directions",
  prompt: "[E] Take the letter",
  lines,
  rules: { create: createRound, stageCount: STAGE_COUNT, explain: explainMistake },
};

function paintEnvelope(context) {
  rects(context, [["#3a2a18", 0, 0, 68, 34], ["#f4ead0", 2, 2, 64, 30], ["#cbbc94", 2, 2, 64, 2], ["#cbbc94", 2, 30, 64, 2]]);
}

/**
 * The Paper Isles, Quest 16: find the shortest way to an address by asking island after
 * island, ring by ring, and stamping each with its distance. Rules live in
 * puzzles/firstRound.js; this draws them and reads the keys.
 */
export class FirstRoundQuest extends IslesQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    ensureTexture(this.scene, "line-envelope", 68, 34, paintEnvelope);
  }

  // ─── Drawing the state ───────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, isles, address, at, picked, stamps, line } = this.state;
    const title = `ROUND ${stage + 1} OF ${STAGE_COUNT}     LETTER FOR ${isles[address].name.toUpperCase()}`;
    const from = (i) => (stamps[i] === 1 ? "1 bridge" : `${stamps[i]} bridges`);
    if (phase === "lost") return [title, "...", ""];
    if (phase === "done") return stamps[address] === null ? [title, "No bridge leads there", "And nobody is left to ask"] : [title, `${from(address)} from the office`, "There is no shorter way"];

    const here = at === 0 ? "the office" : isles[at].name;
    if (phase === "returning") {
      const main = picked === null ? `${here}, stamped ${stamps[at]}` : `From ${here} (${stamps[at]}) to ${isles[picked].name} (${stamps[picked] ?? "no stamp"})`;
      return [title, main, "[A] [D] Look around   [G] Go there   [Q] Leave"];
    }
    const next = line.length > 0 ? "[F] First in line   [L] Last in line" : "[X] There is no way";
    if (picked !== null) {
      return [title, `Next to ${here}: ${isles[picked].name}`, `[A] [D] Look   [1] - [9] Stamp   ${next}   [Q] Leave`];
    }
    const back = stamps[address] === null ? "" : "[G] Follow stamps   ";
    return [title, at === 0 ? "The office" : `${here}, ${from(at)} out`, `[A] [D] Look   ${next}   ${back}[Q] Leave`];
  }

  way() {
    return this.state.way;
  }

  drawStamp(x, y, number) {
    this.marks.fillStyle(0x3a0d0d).fillCircle(x, y, 13);
    this.marks.fillStyle(0xc23b32).fillCircle(x, y, 11);
    this.drawText(x, y, number, "16px");
  }

  nameColor(i) {
    return i === this.state.address ? "#ffe27a" : "#ffffff";
  }

  drawOnIsle(i, x, y) {
    const { address, stamps } = this.state;
    if (i === address) this.addDrawing(x - 6, y - 36, "wet-letter");
    if (this.isActive && stamps[i] !== null) this.drawStamp(x + 34, y - 18, stamps[i]);
  }

  /** The islands still to be asked. */
  drawQuay() {
    const { line, isles, stamps, phase } = this.state;
    const { x, y, step } = LINE;
    if (phase !== "asking") return;
    if (line.length > 0) this.drawText(x - 26, y - 27, "FIRST", "12px", "#ffe2a8");
    line.forEach((i, place) => {
      const at = x + place * step;
      this.addDrawing(at, y, "line-envelope");
      this.drawLabel(at - 8, y, isles[i].name);
      this.drawStamp(at + 27, y - 13, stamps[i]);
    });
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    if (/^[1-9]$/.test(key)) return { after: stamp(state, Number(key)), sound: "stamp" };
    switch (key) {
      case "a": case "arrowleft": return { after: look(state, -1) };
      case "d": case "arrowright": return { after: look(state, 1) };
      case "f": return { after: askNext(state, "first") };
      case "l": return { after: askNext(state, "last") };
      case "g": return { after: state.phase === "returning" ? stepBack(state) : turnBack(state) };
      case "x": return { after: sayNoWay(state) };
      default: return null;
    }
  }
}
