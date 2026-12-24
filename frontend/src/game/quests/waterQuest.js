import { choose, optionsAt, placeNow, solveTable } from "../puzzles/table";
import { IslesQuest } from "./islesQuest";
import { ensureTexture } from "./regionQuest";

/** The row of tiles where each terrace begins, in pixels, from the lowest to the highest. */
export const TERRACES = [3328, 2624, 1920, 1216, 512];

const BOARD = { edge: 0x22324c, fill: 0x3f5b80, empty: 0x5f7da4, cell: 0xf4f8fd, snowed: 0xdbe6f2, now: 0xffe08a, way: 0xffd75a };
const INK = "#20304a";
export const CHOICES = [0xff9f5a, 0x4fd2ff, 0xc79bff, 0xaab4c4]; // the places a value can come from
const GRID_HEIGHT = 296;
const ALIASES = { arrowup: "u", arrowleft: "l" };
const POP_MS = 260;

/** Where a quest of the Long Water is played, by its terrace. */
export function placesOf(terrace) {
  const top = TERRACES[terrace];
  return {
    view: { x: 1024, y: top - 160 },
    heroSpot: { x: 1024, y: top + 70 },
    region: { left: 192, right: 1856, top: top - 470, bottom: top + 224 },
  };
}

/**
 * What the quests of the Long Water share: a table that is filled in one place at a time, drawn on
 * the ice above a terrace. The place that is filled in now is gold, and the ones its value can
 * come from have a coloured frame. A click on one of those says "from there". In the snow
 * nothing else can be read. The rules are in puzzles/table.js.
 *
 * On top of a plan for IslesQuest, a subclass gives
 *   path                 which stair opens with it, if there is one
 *   keys                 { name of a choice: its key }
 *   sound                what a choice sounds like: one name, or { name of a choice: name }
 *   roundName            "STAIR", "JAR" and so on
 * and says what is its own in `drawBoard`, `sourceAt`, `question`, `labelOf`, `answer` and
 * `detail`. One that is drawn as rows and columns only needs `grid` and `drawName`.
 */
export class WaterQuest extends IslesQuest {
  createOwn() {
    if (this.isDelivered) this.state = solveTable(this.state); // what was written stays there
    this.grandmasterImage.setVisible(false);
    this.shownTurn = this.state.turn;
    this.chatLine = 0;
  }

  open(isAlreadyOpen) {
    super.open();
    this.grandmasterImage.setVisible(true);
    if (this.plan.path) this.scene.openStair(this.plan.path, isAlreadyOpen);
  }

  /** Somebody or something on the terrace that can be talked to. */
  addFigure(name, texture, width, height, paint, isSolid = true) {
    const { x, y } = this.objects.find((o) => o.name === name);
    ensureTexture(this.scene, texture, width, height, paint);
    const image = this.scene.add.image(x, y, texture).setOrigin(0.5, 1).setDepth(y);
    if (isSolid) this.addBlock(x, y - 8, width * 0.7, 16);
    return { x, y, image };
  }

  /** Talks to a figure: one conversation after the other, and another one when all is done. */
  offerChat(feetX, feetY, figure, prompt, conversations, after) {
    if (!this.isNear(feetX, feetY, figure)) return;
    this.offer(prompt, () => this.scene.startDialogue(this.isSolved && after ? after : conversations[this.chatLine++ % conversations.length]));
  }

  // ─── Drawing ─────────────────────────────────────────────────────────────
  /** What can be chosen now, each with its colour. */
  choices() {
    if (!this.isActive || this.state.phase !== "filling") return [];
    return optionsAt(this.state).map((option, i) => ({ ...option, color: CHOICES[i] }));
  }

  /** The place that is asked for, or null. */
  now() {
    return this.isActive && this.state.phase === "filling" ? placeNow(this.state) : null;
  }

  /** Whether snow lies on what was written in a place. */
  isSnowedUnder(place) {
    return this.isFoggy() && !this.choices().some(({ from }) => from === place);
  }

  isOnWay(place) {
    return this.state.phase === "done" && this.way().includes(place);
  }

  /** Dark writing on snow or paper. */
  drawInk(x, y, text, size, color = INK) {
    const written = this.addNumber(x, y, size).setText(text).setColor(color).setStroke("#ffffff", 0).setDepth(6);
    this.drawn.push(written);
    return written;
  }

  /** What was written since the last drawing jumps into its place. */
  pop(target, place) {
    const turn = this.state.places?.indexOf(place) ?? -1;
    if (!this.isActive || turn < this.shownTurn) return;
    this.scene.tweens.add({ targets: target, scale: { from: 1.9, to: 1 }, duration: POP_MS, ease: "Back.easeOut" });
  }

  refresh() {
    this.planks.clear();
    this.marks.clear();
    this.drawn.forEach((part) => {
      this.scene.tweens.killTweensOf(part);
      part.destroy();
    });
    this.drawn = [];
    this.shownTurn = Math.min(this.shownTurn ?? 0, this.state.turn ?? 0);
    this.drawBoard();
    this.shownTurn = this.state.turn ?? 0;
    this.scene.letItSnow(this.isFoggy());
    this.updatePanel();
  }

  drawPanelOnIce(x, y, width, height) {
    this.planks.fillStyle(BOARD.edge).fillRoundedRect(x - width / 2 - 5, y - height / 2 - 5, width + 10, height + 10, 12);
    this.planks.fillStyle(BOARD.fill).fillRoundedRect(x - width / 2, y - height / 2, width, height, 8);
  }

  // ─── Rows and columns ────────────────────────────────────────────────────
  /** { rows, columns, cell, header }: how many of each, and how wide a cell and the names of the rows are. */
  grid() {
    return null;
  }

  /** The middle of a cell. Row or column -1 is where the names are. */
  cellAt(row, column) {
    const { view } = this.plan;
    const { rows, columns, cell, header } = this.grid();
    const height = Math.min(46, GRID_HEIGHT / (rows + 1));
    const left = view.x - (header + columns * cell) / 2;
    const top = view.y - 8 - (height * (rows + 1)) / 2;
    return { x: column < 0 ? left + header / 2 : left + header + (column + 0.5) * cell, y: top + (row + 1.5) * height, height };
  }

  drawBoard() {
    const { view } = this.plan;
    const { rows, columns, cell, header } = this.grid();
    const { height } = this.cellAt(0, 0);
    this.drawPanelOnIce(view.x, view.y - 8, header + columns * cell + 14, height * (rows + 1) + 12);

    const now = this.now();
    const choices = this.choices();
    const [nowRow, nowColumn] = now ? now.split(",").map(Number) : [-1, -1];
    for (let row = 0; row < rows; row++) this.drawName(row, -1, this.cellAt(row, -1), row === nowRow);
    for (let column = 0; column < columns; column++) this.drawName(-1, column, this.cellAt(-1, column), column === nowColumn);

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const place = `${row},${column}`;
        const { x, y } = this.cellAt(row, column);
        const choice = choices.find(({ from }) => from === place);
        const isSnowed = this.isSnowedUnder(place);
        const value = this.state.values?.[place];
        const isWritten = value !== undefined;
        let color = isWritten ? BOARD.cell : BOARD.empty;
        if (isWritten && isSnowed) color = BOARD.snowed;
        if (place === now) color = BOARD.now;
        if (this.isOnWay(place)) color = BOARD.way;
        if (choice) this.marks.fillStyle(choice.color).fillRoundedRect(x - cell / 2 - 1, y - height / 2 - 1, cell + 2, height + 2, 8);
        this.marks.fillStyle(color).fillRoundedRect(x - cell / 2 + 4, y - height / 2 + 4, cell - 8, height - 8, 5);
        if (place === now) this.drawInk(x, y, "?", "22px");
        else if (isWritten && !isSnowed) this.pop(this.drawInk(x, y, `${value}`, "21px"), place);
      }
    }
  }

  drawName() {}

  /** Which choice lies under the pointer. */
  sourceAt(x, y) {
    const { height } = this.cellAt(0, 0);
    return this.choices().find(({ from }) => {
      const place = this.cellAt(...from.split(",").map(Number));
      return Math.abs(x - place.x) < this.grid().cell / 2 && Math.abs(y - place.y) < height / 2;
    })?.key;
  }

  // ─── The panel ───────────────────────────────────────────────────────────
  describePanel() {
    const { stage, phase, turn, places } = this.state;
    const { roundName, rules, keys } = this.plan;
    const left = places.length - turn;
    const title = `${roundName} ${stage + 1} OF ${rules.stageCount}${phase === "filling" ? `     ${left} TO GO` : ""}`;
    if (phase === "lost") return [title, "...", ""];
    if (phase === "done") return [title, this.answer(), this.detail()];
    const help = this.choices().map((choice) => `[${keys[choice.key].toUpperCase()}] ${this.labelOf(choice)}`);
    return [title, this.question(), [...help, "[Q] Leave"].join("   ")];
  }

  /** Where a quest begins without a table, the table has its own rules. */
  repeatRules() {
    const { lines } = this.plan;
    this.rules = (this.state.values && lines.TABLE_RULES) || lines.RULES;
    super.repeatRules();
  }

  // ─── Play ────────────────────────────────────────────────────────────────
  play(state, pressed) {
    const { keys } = this.plan;
    const key = ALIASES[pressed] ?? pressed;
    const choice = Object.keys(keys).find((name) => keys[name] === key);
    return choice ? this.choice(choice) : null;
  }

  handleClick(x, y) {
    if (this.isBusy()) return;
    const choice = this.sourceAt(x, y);
    if (choice) this.take(this.choice(choice));
  }

  choice(name) {
    const { sound } = this.plan;
    return { after: choose(this.state, name), sound: sound[name] ?? sound };
  }

  startRound(stage) {
    this.shownTurn = 0;
    super.startRound(stage);
  }
}
