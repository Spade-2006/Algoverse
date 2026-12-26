import {
  DAYS, STAGE_COUNT, createDiaries, explainMistake, finish, look, lookAcross, nameOf, pairsOf, touch,
} from "../puzzles/twoDiaries";
import { wayBack } from "../puzzles/table";
import { rects } from "./islesQuest";
import { ensureTexture } from "./regionQuest";
import * as lines from "./twoDiariesDialogue";
import { WaterQuest, placesOf } from "./waterQuest";

const PAGE = { width: 74, height: 70, step: 88 };
const ROWS = { a: -108, b: 84 }; // from the middle of the view
const THREAD = 0xe0523f;
const TROUBLE = { different: "Those two days are not the same", crossing: "That thread would cross another one" };

const PLAN = {
  number: 28,
  unlocks: "commonSubsequenceUnlocked",
  challengeId: "common-subsequence",
  choice: "twoDiaries",
  layer: "Two Diaries",
  grandmaster: "diaries_grandmaster",
  ...placesOf(3),
  path: "diaries",
  music: "diaries",
  sound: { above: "page", left: "page", both: "string" },
  panelColor: 0xe88a7a,
  title: "THE TWO DIARIES",
  subtitle: "argued about a duck",
  prompt: "[E] Read the diaries",
  keys: { above: "u", left: "l", both: "t" },
  roundName: "PAGE",
  lines,
  rules: { create: createDiaries, stageCount: STAGE_COUNT, explain: explainMistake },
};

const INK = "#22324c";
/** What happened on a day, on 32 by 32 pixels. In the same order as DAYS. */
const DAY_PICTURES = [
  [[INK, 4, 6, 24, 13], ["#9fb0c8", 6, 8, 20, 9], ["#c9d6e6", 8, 8, 10, 4], ["#3f8fd0", 8, 21, 3, 7], ["#3f8fd0", 15, 22, 3, 7], ["#3f8fd0", 22, 21, 3, 7]],
  [[INK, 8, 8, 16, 16], ["#ffc93a", 10, 10, 12, 12], ["#fff0a8", 12, 12, 4, 4], ["#e8962a", 14, 1, 4, 5], ["#e8962a", 14, 26, 4, 5], ["#e8962a", 1, 14, 5, 4], ["#e8962a", 26, 14, 5, 4], ["#e8962a", 4, 4, 4, 4], ["#e8962a", 24, 4, 4, 4], ["#e8962a", 4, 24, 4, 4], ["#e8962a", 24, 24, 4, 4]],
  [[INK, 3, 14, 21, 13], ["#f2c53d", 5, 16, 17, 9], [INK, 14, 4, 12, 12], ["#f2c53d", 16, 6, 8, 9], ["#c98d1a", 7, 20, 9, 3], [INK, 20, 8, 2, 2], [INK, 25, 8, 6, 5], ["#e8872f", 25, 9, 4, 3]],
  [[INK, 5, 13, 18, 14], ["#ffffff", 7, 15, 14, 10], ["#8a5a31", 7, 15, 14, 3], [INK, 22, 15, 7, 8], ["#dbe6f2", 22, 17, 4, 4], ["#9fb0c8", 10, 5, 2, 6], ["#9fb0c8", 16, 3, 2, 7]],
  [["#4fa4d8", 14, 3, 4, 26], ["#4fa4d8", 3, 14, 26, 4], ["#4fa4d8", 7, 7, 4, 4], ["#4fa4d8", 21, 7, 4, 4], ["#4fa4d8", 7, 21, 4, 4], ["#4fa4d8", 21, 21, 4, 4], ["#bfe2fb", 14, 14, 4, 4], ["#4fa4d8", 10, 10, 3, 3], ["#4fa4d8", 19, 10, 3, 3], ["#4fa4d8", 10, 19, 3, 3], ["#4fa4d8", 19, 19, 3, 3]],
];
const paintDay = (day) => (context) => rects(context, DAY_PICTURES[day]);
const textureOf = (day) => `day-${DAYS[day].toLowerCase()}`;

/** A book, and next to it a thinner one. */
function paintBooks(context) {
  rects(context, [
    ["#22324c", 0, 6, 34, 26], ["#a23b2e", 2, 8, 30, 22], ["#f4ead0", 28, 10, 4, 18], ["#e8c65a", 8, 14, 14, 3], ["#7a241b", 2, 8, 4, 22],
    ["#22324c", 38, 12, 28, 20], ["#3f6a7e", 40, 14, 24, 16], ["#f4ead0", 61, 16, 3, 12], ["#294857", 40, 14, 3, 16],
  ]);
}

/**
 * The Long Water, Quest 28: the days that two diaries have in common, in the same order. First with
 * threads, and then with a table. Rules live in puzzles/twoDiaries.js; this draws them and reads the keys.
 */
export class TwoDiariesQuest extends WaterQuest {
  constructor(scene, map, saved) {
    super(scene, map, saved, PLAN);
  }

  createOwn() {
    super.createOwn();
    DAYS.forEach((_, day) => ensureTexture(this.scene, textureOf(day), 32, 32, paintDay(day)));
    this.camp = this.addFigure("camp", "two-books", 68, 34, paintBooks, false);
    this.camp.image.setDepth(this.camp.y + 40); // they lie on the bench
  }

  afterAwake() {
    this.scene.placeMule(true);
  }

  way() {
    return wayBack(this.state, nameOf(this.state.a.length, this.state.b.length));
  }

  // ─── Drawing ─────────────────────────────────────────────────────────────
  grid() {
    return { rows: this.state.a.length + 1, columns: this.state.b.length + 1, cell: 74, header: 150 };
  }

  drawName(row, column, { x, y }, isNow) {
    const color = isNow ? "#ffe08a" : "#ffffff";
    const i = row < 0 ? column : row;
    if (i === 0) {
      this.drawText(x, y, row < 0 ? "Nothing" : "Nothing yet", "13px", color);
      return;
    }
    const day = row < 0 ? this.state.b[i - 1] : this.state.a[i - 1];
    const left = row < 0 ? x : x - 40;
    this.marks.fillStyle(isNow ? 0xffe08a : 0xf4f8fd).fillRoundedRect(left - 21, y - 19, 42, 38, 5);
    this.addDrawing(left, y, textureOf(day));
    if (row >= 0) this.drawText(x + 26, y, DAYS[day], "16px", color);
  }

  drawBoard() {
    if (this.state.isTable) {
      super.drawBoard();
      return;
    }
    const { view } = this.plan;
    const { a, b, threads, picked, eye } = this.state;
    this.drawPanelOnIce(view.x, view.y - 8, Math.max(a.length, b.length) * PAGE.step + 120, 306);
    this.drawText(view.x, view.y + ROWS.a - 46, "THE GRANDMASTER", "12px", "#f0e0a0");
    this.drawText(view.x, view.y + ROWS.b + 46, "THE NEAT HAND", "12px", "#bfe0ff");
    for (const [side, days] of Object.entries({ a, b })) {
      days.forEach((day, i) => {
        const { x, y } = this.pageAt(side, i);
        const isTied = threads.some((thread) => thread[side === "a" ? 0 : 1] === i);
        let edge = 0x22324c;
        if (isTied) edge = THREAD;
        if (picked?.side === side && picked.i === i) edge = 0xffd75a;
        this.marks.fillStyle(edge).fillRoundedRect(x - PAGE.width / 2 - 3, y - PAGE.height / 2 - 3, PAGE.width + 6, PAGE.height + 6, 8);
        this.marks.fillStyle(isTied ? 0xffe9e2 : 0xf4f8fd).fillRoundedRect(x - PAGE.width / 2, y - PAGE.height / 2, PAGE.width, PAGE.height, 6);
        if (this.isActive && this.state.phase === "tying" && eye.side === side && eye.i === i) this.marks.lineStyle(3, 0x4fd2ff).strokeRoundedRect(x - PAGE.width / 2 - 7, y - PAGE.height / 2 - 7, PAGE.width + 14, PAGE.height + 14, 10);
        this.addDrawing(x, y - 9, textureOf(day));
        this.drawInk(x, y + 21, DAYS[day], "13px");
      });
    }
    for (const [i, j] of threads) {
      const [from, to] = [this.pageAt("a", i), this.pageAt("b", j)];
      const [top, bottom] = [from.y + PAGE.height / 2, to.y - PAGE.height / 2];
      this.marks.lineStyle(9, 0x5c1a14).lineBetween(from.x, top, to.x, bottom);
      this.marks.lineStyle(5, THREAD).lineBetween(from.x, top, to.x, bottom);
    }
  }

  pageAt(side, i) {
    const { view } = this.plan;
    return { x: view.x + (i - (this.state[side].length - 1) / 2) * PAGE.step, y: view.y + ROWS[side] };
  }

  // ─── The panel ───────────────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, isTable, threads, picked, trouble } = this.state;
    if (isTable) return super.describePanel();
    const title = `${PLAN.roundName} ${stage + 1} OF ${STAGE_COUNT}     ${threads.length} THREAD${threads.length === 1 ? "" : "S"}`;
    if (phase === "lost") return [title, "...", ""];
    if (phase === "done") return [title, this.answer(), this.detail()];
    let main = TROUBLE[trouble] ?? "Tie the days that are the same";
    if (picked) main = `${DAYS[this.state[picked.side][picked.i]]}, and in the other diary?`;
    return [title, main, "[A] [D] Look   [S] Other diary   [T] Take or tie   [F] No more threads   [Q] Leave"];
  }

  days() {
    const [row, column] = this.now().split(",").map(Number);
    return [DAYS[this.state.a[row - 1]], DAYS[this.state.b[column - 1]]];
  }

  question() {
    const [day, other] = this.days();
    return day === other ? `${day} and ${other}. Tie them?` : `${day} and ${other}. Which one is not needed?`;
  }

  labelOf({ key }) {
    if (key === "both") return "Tie them";
    const [day, other] = this.days();
    return key === "above" ? `Skip ${day} on the side` : `Skip ${other} on top`;
  }

  answer() {
    return `${pairsOf(this.state).length} days that both of them wrote down`;
  }

  detail() {
    return pairsOf(this.state).map(([i]) => i).sort((i, j) => i - j).map((i) => DAYS[this.state.a[i]]).join(", ");
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, key) {
    if (state.isTable) return super.play(state, key);
    switch (key) {
      case "a": case "arrowleft": return { after: look(state, -1) };
      case "d": case "arrowright": return { after: look(state, 1) };
      case "s": case "w": case "arrowup": case "arrowdown": return { after: lookAcross(state) };
      case "t": return this.touch(state.eye);
      case "f": return { after: finish(state) };
      default: return null;
    }
  }

  touch({ side, i }) {
    const after = touch(this.state, side, i);
    return { after, sound: after.trouble ? "wrong" : "string" };
  }

  handleClick(x, y) {
    if (this.state.isTable) {
      super.handleClick(x, y);
      return;
    }
    if (this.isBusy()) return;
    for (const side of ["a", "b"]) {
      const i = this.state[side].findIndex((_, page) => {
        const place = this.pageAt(side, page);
        return Math.abs(x - place.x) < PAGE.step / 2 && Math.abs(y - place.y) < PAGE.height / 2 + 6;
      });
      if (i < 0) continue;
      const { after, sound } = this.touch({ side, i });
      this.take({ after: { ...after, eye: { side, i } }, sound });
    }
  }

  update(feetX, feetY) {
    if (super.update(feetX, feetY)) return true;
    this.offerChat(feetX, feetY, this.camp, "[E] Look around", lines.CAMP);
    return false;
  }
}
