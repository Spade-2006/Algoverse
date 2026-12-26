import { audio } from "./audio/audioManager";

const LETTER_MS = 24;
const CHARS_PER_SYLLABLE = 3;

/** Whether the word at this place is all in capitals. */
const isShouted = (text, at) => /^[^a-z]*[A-Z]{2}[^a-z]*$/.test(text.slice(text.lastIndexOf(" ", at) + 1).split(" ")[0]);

/** Says one line after another, letter by letter, with the voice of whoever is speaking. */
export class Speech {
  constructor(scene, hud) {
    this.scene = scene;
    this.hud = hud;
    this.timer = null;
    this.text = "";
  }

  say({ speaker, text }) {
    this.stop();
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

  /** Shows the rest of a line at once. Returns false if all of it was there already. */
  finish() {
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
    this.hud.hideDialogue();
  }
}
