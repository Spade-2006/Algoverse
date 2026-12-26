import { audio } from "./audio/audioManager";
import { answerTo } from "./quests/choices";

const LETTER_MS = 24;
const CHARS_PER_SYLLABLE = 3;
const THINKING_MS = 400; // so that somebody who presses quickly does not answer by accident

/** Whether the word at this place is all in capitals. */
const isShouted = (text, at) => /^[^a-z]*[A-Z]{2}[^a-z]*$/.test(text.slice(text.lastIndexOf(" ", at) + 1).split(" ")[0]);

/** Says one line after another, letter by letter, with the voice of whoever is speaking. */
export class Speech {
  constructor(scene, hud) {
    this.scene = scene;
    this.hud = hud;
    this.timer = null;
    this.text = "";
    this.question = null;
    this.picked = 0;
    this.onKey = (event) => this.handleKey(event);
    // Quitting in the middle of a conversation must not leave anything behind
    const leave = () => {
      this.stopAsking();
      audio.setTalking(false);
    };
    scene.events.once("shutdown", leave);
    scene.events.once("destroy", leave);
  }

  say(entry) {
    const { speaker, text } = entry;
    this.stop();
    audio.setTalking(true);
    if (entry.options) {
      this.ask(entry);
      return;
    }
    const name = speaker.toUpperCase();
    this.text = text;
    this.hud.showDialogue(name, "");
    audio.startLine(name);
    let count = 0;
    this.timer = this.scene.time.addEvent({
      delay: LETTER_MS,
      repeat: text.length - 1,
      callback: () => {
        count++;
        if (count % CHARS_PER_SYLLABLE === 1 && text[count - 1] !== " ") audio.syllable(name, isShouted(text, count - 1));
        const isDone = count >= text.length;
        this.hud.setWords(text.slice(0, count), isDone);
        if (isDone) this.timer = null;
      },
    });
  }

  // ─── Choices ───────────────────────────────────────────────────────────────
  /** Lets the player decide what the Hero says. */
  ask(question) {
    this.question = question;
    this.askedAt = performance.now();
    this.picked = 0;
    this.hud.showChoices(question.options.map(([said]) => said), this.picked);
    audio.sfx("page");
    window.addEventListener("keydown", this.onKey, true);
  }

  /** The numbers answer at once. Up and down only move, and [ENTER] answers through `advanceDialogue`. */
  handleKey(event) {
    if (!this.scene.scene.isActive()) return; // the pause menu is open
    const count = this.question.options.length;
    const digit = Number(event.key);
    const way = { ArrowUp: -1, w: -1, W: -1, ArrowDown: 1, s: 1, S: 1 }[event.key] ?? 0;
    const isAnswer = digit >= 1 && digit <= count;
    if (!isAnswer && !way) return;
    event.preventDefault();
    event.stopPropagation(); // or a puzzle would find the key still waiting
    if (isAnswer) {
      this.picked = digit - 1;
      this.askedAt = 0;
      this.scene.advanceDialogue();
    } else {
      this.picked = (this.picked + way + count) % count;
      this.hud.markChoice(this.picked);
      audio.sfx("tick");
    }
  }

  /** The rest of a dialogue after the entry at `index`, with what the answer leads to. */
  goOn(entries, index) {
    if (!this.question) return entries;
    const next = answerTo(this.question, this.picked);
    this.stopAsking();
    audio.sfx("select");
    return [...entries.slice(0, index + 1), ...next, ...entries.slice(index + 1)];
  }

  stopAsking() {
    if (!this.question) return;
    this.question = null;
    window.removeEventListener("keydown", this.onKey, true);
    this.hud.hideChoices();
  }

  /** Shows the rest of a line at once. Returns false if all of it was there already. */
  finish() {
    if (this.question) return performance.now() - this.askedAt < THINKING_MS;
    if (!this.timer) return false;
    this.stop();
    this.hud.setWords(this.text);
    return true;
  }

  stop() {
    this.timer?.remove();
    this.timer = null;
  }

  end() {
    this.stop();
    this.stopAsking();
    audio.setTalking(false);
    this.hud.hideDialogue();
  }
}
