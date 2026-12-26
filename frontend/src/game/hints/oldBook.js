import { audio } from "../audio/audioManager";
import { directionTo, hintsFor } from "./hints";
import { nextStep } from "./nextStep";

const FLIGHT_MS = 3600;

/**
 * The Old Book: what the Grandmaster said about an open puzzle, and three sealed hints. In a puzzle they are a
 * nudge, the idea and the next step. Outside they say where to go, and the last one is a firefly that knows the way.
 */
export class OldBook {
  constructor(scene, hud) {
    this.scene = scene;
    this.hud = hud;
    this.isOpen = false;
    this.opened = {};      // how many seals are broken, for each page
    this.lastSteps = {};   // the third hint belongs to one puzzle only
    this.onKey = (event) => this.handleKey(event);
    window.addEventListener("keydown", this.onKey, true);
    const stop = () => window.removeEventListener("keydown", this.onKey, true);
    scene.events.once("shutdown", stop);
    scene.events.once("destroy", stop);
  }

  /** While the book is open, its keys are not heard by the game. */
  handleKey(event) {
    if (!this.isOpen || event === this.openedBy) return;
    event.stopImmediatePropagation();
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (["h", "q", "escape", "enter", " "].includes(key)) {
      event.preventDefault();
      this.close();
    } else if (/^[1-3]$/.test(key)) this.breakSeal(Number(key) - 1);
  }

  /**
   * `page`: { id: a challenge, isPuzzle, rules: dialogue lines, round: changes with every new puzzle,
   * tellNext(): the next step, goal: { x, y } }. `event` is the key that opened the book: it must not close it too.
   */
  open(page, event) {
    if (this.isOpen || !hintsFor(page.id)) return;
    this.page = page;
    this.openedBy = event;
    this.isOpen = true;
    this.scene.input.keyboard.enabled = false;
    audio.sfx("page");
    this.draw();
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.hud.showBook(null);
    audio.sfx("close");
    this.scene.input.keyboard.enabled = true;
    this.scene.input.keyboard.resetKeys();
    if (this.isFireflyWanted) this.sendFirefly();
    this.isFireflyWanted = false;
  }

  get key() {
    return `${this.page.id}-${this.page.isPuzzle ? "puzzle" : "way"}`;
  }

  count() {
    const step = this.lastSteps[this.key];
    const broken = this.opened[this.key] ?? 0;
    // A new puzzle seals the third hint again
    return broken === 3 && step && step.round !== this.page.round ? 2 : broken;
  }

  breakSeal(i) {
    if (i !== this.count()) return;
    this.opened[this.key] = i + 1;
    const { page } = this;
    if (i === 2) {
      const text = page.isPuzzle ? page.tellNext() : "A firefly has crawled out of the book. It knows the way. Close the book, and follow it.";
      this.lastSteps[this.key] = { round: page.round, text: text ?? "The Grandmaster would only look at you for a long time." };
      if (!page.isPuzzle) this.isFireflyWanted = true;
    }
    audio.sfx("reveal");
    this.draw();
  }

  draw() {
    const { page } = this;
    const hint = hintsFor(page.id);
    const count = this.count();
    const body = this.scene.player?.body;
    const way = page.goal && body ? directionTo({ x: body.center.x, y: body.bottom }, page.goal) : "Nobody has written that down.";
    const texts = page.isPuzzle ? [hint.nudge, hint.idea, this.lastSteps[this.key]?.text] : [page.isLesson ? "The puzzle is done, but nobody has written it down yet. You know who wants it in writing." : hint.where, way, this.lastSteps[this.key]?.text];
    const names = page.isPuzzle ? ["A nudge", "The idea", "The next step"] : ["Where to look", "Which way", "A firefly"];
    this.hud.showBook({
      title: titleOf(hint),
      rules: page.isPuzzle ? page.rules : [aimOf(page)[1], "The rules of the puzzle will stand on this page, once you have found it."].map((text) => ({ text })),
      hints: names.map((name, i) => ({ name, text: i < count ? texts[i] : null })),
      opened: count,
      note: page.isPuzzle ? "The third seal closes again with every new puzzle." : "",
    });
  }

  /** A small light that flies ahead to where the story goes on, and waits there for a moment. */
  sendFirefly() {
    const { scene } = this;
    const { goal } = this.page;
    if (!goal || !scene.player) return;
    this.opened[this.key] = 2; // it can be called again
    const { x, y } = scene.player;
    const glow = scene.add.circle(x, y - 20, 9, 0xffe27a, 0.45).setDepth(1900);
    const light = scene.add.circle(x, y - 20, 3.5, 0xfffbd0).setDepth(1901);
    const flight = { at: 0 };
    const [dx, dy] = [goal.x - x, goal.y - 20 - (y - 20)];
    const reach = Math.min(1, 620 / Math.max(1, Math.hypot(dx, dy))); // as far as the hero can see
    scene.tweens.add({
      targets: flight, at: 1, duration: FLIGHT_MS, ease: "Sine.easeInOut",
      onUpdate: () => {
        const wave = Math.sin(flight.at * 22) * 14;
        const spot = [x + dx * reach * flight.at + wave * 0.6, y - 20 + dy * reach * flight.at + wave];
        light.setPosition(...spot);
        glow.setPosition(...spot).setScale(1 + Math.sin(flight.at * 40) * 0.3);
      },
      onComplete: () => scene.tweens.add({ targets: [light, glow], alpha: 0, duration: 900, onComplete: () => { light.destroy(); glow.destroy(); } }),
    });
    audio.sfx("rune");
  }
}

const titleOf = ({ number, title }) => (number ? `${number}. ${title}` : title);

/** What the scroll in the corner says about a page. */
export function aimOf({ id, isLesson }) {
  const hint = hintsFor(id);
  return [titleOf(hint), isLesson ? "Write down what you have learned." : hint.aim];
}

/** The page for an open quest of a region. */
export const pageOf = (quest) => ({
  id: quest.challengeId,
  isPuzzle: true,
  rules: quest.currentRules(),
  round: quest.roundId,
  tellNext: () => nextStep(quest),
});
