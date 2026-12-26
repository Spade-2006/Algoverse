import grandmaster from "../../../assets/characters/grandmaster/grandmaster-idle.webp";
import hero from "../../../assets/sprites/player/player-spritesheet.webp";
import { audio } from "./audio/audioManager";
import { keysIn, pressKey } from "./controls";
import "./hud.css";

/**
 * Everything that is written on the screen during the game: dialogue, prompts, the scroll of an open
 * puzzle, title cards and the Old Book of hints. It is ordinary HTML over the game, so the letters stay
 * sharp at every zoom. The game's scenes and quests say what to show, and this file only shows it.
 */

const SPEAKER_COLORS = {
  GRANDMASTER: "#c99a2e", HERO: "#3f78a8", ECHO: "#8a5fc0", LEAVES: "#5b8f35", LANTERNS: "#d07d18", BIRD: "#3c87bd", DUCK: "#727a88",
  SIGNPOST: "#a56a2c", "RED POSTMASTER": "#b8392c", "BLUE POSTMASTER": "#2f5fb0", "A CLERK": "#b8557f", "ANOTHER CLERK": "#3f8f63",
  "CAPTAIN OF ELEVEN": "#b5602a", "CAPTAIN OF ONE": "#26857d", TOLLKEEPER: "#a8641f", GOAT: "#7d7468", HOST: "#6f8f24", ACCOUNTANT: "#3f7f58",
  NEIGHBOUR: "#b34f3c", "OTHER NEIGHBOUR": "#38788f", GOOSE: "#7b8490", COOPER: "#96632a", MAYBE: "#86664a", "THE DOOR": "#36759a", "???": "#4a4356",
};

const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

/** Turns "[D] Look" into a key that can be clicked, and its words. */
function writeKeys(parent, line) {
  parent.replaceChildren();
  const keys = keysIn(line);
  const before = keys.length ? line.slice(0, keys[0].start) : line;
  if (before.trim()) parent.append(element("span", "hud-words", before.trim()));
  for (const { key, label } of keys) {
    const cap = element("button", "hud-key", key);
    cap.type = "button";
    cap.tabIndex = -1;
    cap.dataset.key = key;
    const group = element("span", "hud-action");
    group.append(cap);
    if (label) group.append(element("span", "hud-words", label));
    parent.append(group);
  }
}

/** A line that is shown and hidden by the scenes, with the same names as a text of Phaser. */
class Line {
  constructor(parent, className) {
    this.node = element("div", className);
    this.node.hidden = true;
    parent.append(this.node);
    this.text = "";
    this.visible = false;
  }

  setText(text) {
    if (text === this.text) return this;
    this.text = text;
    if (/\[[A-Z0-9]+\]/.test(text)) writeKeys(this.node, text);
    else this.node.textContent = text;
    return this;
  }

  setVisible(isVisible) {
    if (isVisible === this.visible) return this;
    this.visible = isVisible;
    this.node.hidden = !isVisible;
    return this;
  }
}

const huds = new WeakMap();

/** "THE HALL OF WHISPERS" as "The Hall of Whispers": nobody can read this font in capitals. */
const SMALL_WORDS = new Set(["of", "the", "and", "in", "to", "a"]);
const inTitleCase = (title) => title.toLowerCase().split(" ")
  .map((word, i) => (i > 0 && SMALL_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1))).join(" ");

export class Hud {
  /** One for each game, whichever scene is running. */
  static of(scene) {
    const { game } = scene;
    if (!huds.has(game)) {
      const hud = new Hud(game.canvas.parentElement);
      huds.set(game, hud);
      audio.onEffect = (name) => hud.hear(name);
      game.events.once("destroy", () => {
        audio.onEffect = null;
        hud.root.remove();
      });
    }
    const hud = huds.get(game);
    hud.clear();
    hud.root.dataset.place = scene.scene.key;
    return hud;
  }

  constructor(parent) {
    this.root = element("div", "hud");
    parent.append(this.root);
    this.root.addEventListener("pointerdown", (event) => {
      const key = event.target.closest("[data-key]")?.dataset.key;
      if (!key) return;
      event.preventDefault();
      event.stopPropagation();
      pressKey(key);
    });

    this.prompt = new Line(this.root, "hud-prompt");
    this.message = new Line(this.root, "hud-message");
    this.notice = new Line(this.root, "hud-notice");

    this.scroll = element("div", "hud-scroll");
    this.scroll.append(this.scrollTitle = element("strong"), this.scrollAim = element("span"));
    this.scrollHelp = element("span", "hud-action");
    writeKeys(this.scrollHelp, "[H] Hints");
    this.scroll.append(this.scrollHelp);

    this.panel = element("div", "hud-panel");
    this.panelTop = element("div", "hud-panel__top");
    this.panelRound = element("span", "hud-panel__round");
    this.panelRunes = element("span", "hud-runes");
    this.panelFacts = element("span", "hud-facts");
    const rules = element("span", "hud-action");
    writeKeys(rules, "[H] Hints");
    this.panelTop.append(this.panelRound, this.panelRunes, this.panelFacts, rules);
    this.panelMain = element("div", "hud-panel__main");
    this.panelHelp = element("div", "hud-panel__help");
    this.panel.append(this.panelTop, this.panelMain, this.panelHelp);

    this.dialogue = element("div", "hud-dialogue");
    this.portrait = element("div", "hud-portrait");
    const words = element("div", "hud-dialogue__words");
    this.speaker = element("strong", "hud-speaker");
    this.line = element("p");
    this.next = element("div", "hud-dialogue__next");
    writeKeys(this.next, "[ENTER] Next [SPACE] Skip");
    this.choices = element("div", "hud-choices");
    this.choices.hidden = true;
    words.append(this.speaker, this.line, this.choices);
    this.dialogue.append(this.portrait, words, this.next);

    this.card = element("div", "hud-card");
    this.card.append(this.cardTitle = element("h2"), element("i"), this.cardWords = element("p"));

    this.book = element("div", "hud-book");
    this.root.append(this.scroll, this.panel, this.dialogue, this.card, this.book);
    this.clear();
  }

  clear() {
    this.hideChoices();
    this.prompt.setVisible(false);
    this.message.setVisible(false);
    this.notice.setVisible(false);
    clearTimeout(this.cardTimer);
    this.shown = "";
    this.owner = null;
    this.aimShown = "";
    for (const part of [this.scroll, this.panel, this.dialogue, this.card, this.book]) part.hidden = true;
  }

  // ─── The aim ───────────────────────────────────────────────────────────────
  /** `aim` is [title, what to do], or null. */
  showAim(aim) {
    this.scroll.hidden = !aim;
    if (!aim || this.aimShown === aim.join("|")) return;
    this.aimShown = aim.join("|");
    [this.scrollTitle.textContent, this.scrollAim.textContent] = aim;
  }

  // ─── An open puzzle ────────────────────────────────────────────────────────
  /**
   * `lines` are [title, main, help]. The first "2 OF 5" in the title becomes runes.
   * Only the `owner` of the panel can hide it again.
   */
  showPanel(owner, lines, color = 0xc49a30) {
    this.owner = owner;
    this.panel.hidden = false;
    const signature = lines.join("|");
    if (signature === this.shown) return;
    const isNewMain = lines[1] !== this.panelMain.textContent;
    this.shown = signature;
    const [title, main, help] = lines;
    this.panel.style.setProperty("--trim", `#${color.toString(16).padStart(6, "0")}`);

    const [round, ...facts] = title.split(/ {3,}/);
    const [, name, at, count] = round.match(/^(.*?) *(\d+) OF (\d+)$/) ?? [null, round, 0, 0];
    this.panelRound.textContent = at ? `${name} ${at}` : name;
    this.panelRunes.replaceChildren(...Array.from({ length: Number(count) }, (_, i) => element("i", i < at - 1 ? "is-done" : i === at - 1 ? "is-now" : "")));
    this.panelRunes.setAttribute("aria-label", at ? `${at} of ${count}` : "");
    this.panelFacts.replaceChildren(...facts.filter(Boolean).map((fact) => element("span", "", fact)));
    this.panelMain.textContent = main;
    writeKeys(this.panelHelp, help);
    if (isNewMain) this.replay(this.panelMain, "hud-pop");
  }

  hidePanel(owner) {
    if (this.owner !== owner) return;
    this.owner = null;
    this.shown = "";
    this.panel.hidden = true;
  }

  /** How much of the top of the screen the puzzle's window covers. */
  panelBottom() {
    return this.panel.hidden ? 0 : this.panel.offsetTop + this.panel.offsetHeight;
  }

  /** What can be heard can be seen too. */
  hear(name) {
    if (name === "wrong") this.react(false);
    if (name === "success" || name === "fanfare") {
      this.react(true);
      this.throwSparks(name === "fanfare" ? 70 : 26);
    }
  }

  throwSparks(count) {
    const shower = element("div", "hud-sparks");
    for (let i = 0; i < count; i++) {
      const spark = element("i");
      const angle = (i / count) * Math.PI * 2;
      const reach = 9 + (i % 5) * 4;
      spark.style.setProperty("--x", `${Math.cos(angle) * reach * 1.5}rem`);
      spark.style.setProperty("--y", `${Math.sin(angle) * reach}rem`);
      spark.style.setProperty("--wait", `${(i % 7) * 25}ms`);
      shower.append(spark);
    }
    this.root.append(shower);
    setTimeout(() => shower.remove(), 1600);
  }

  /** The puzzle's window glows green or shakes red. */
  react(isRight) {
    this.replay(this.panel, isRight ? "is-right" : "is-wrong");
  }

  replay(node, className) {
    node.classList.remove("hud-pop", "is-right", "is-wrong");
    void node.offsetWidth; // starts the animation again
    node.classList.add(className);
  }

  // ─── Dialogue ──────────────────────────────────────────────────────────────
  showDialogue(speaker, text) {
    const name = speaker.toUpperCase();
    if (this.dialogue.hidden || this.speaker.textContent !== name) {
      this.speaker.textContent = name;
      this.dialogue.style.setProperty("--speaker", SPEAKER_COLORS[name] ?? "#6b4526");
      this.portrait.className = `hud-portrait hud-portrait--${name.toLowerCase().replace(/[^a-z]+/g, "-")}`;
      const picture = { GRANDMASTER: grandmaster, HERO: hero }[name];
      this.portrait.style.backgroundImage = picture ? `url("${picture}")` : "";
      this.portrait.textContent = picture ? "" : name.replace(/^(THE|A|ANOTHER|OTHER) /, "").charAt(0);
      this.replay(this.portrait, "hud-pop");
    }
    this.dialogue.hidden = false;
    this.setWords(text);
  }

  setWords(text, isDone = true) {
    this.line.textContent = text;
    this.next.classList.toggle("is-ready", isDone);
  }

  /** What the Hero could say. Each one is a button for its number. */
  showChoices(answers, picked) {
    this.showDialogue("HERO", "");
    this.line.hidden = true;
    this.dialogue.classList.add("is-asking");
    this.choices.replaceChildren(...answers.map((answer, i) => {
      const button = element("button", "hud-choice");
      button.type = "button";
      button.tabIndex = -1;
      button.dataset.key = `${i + 1}`;
      button.append(element("b", "hud-key", `${i + 1}`), element("span", "", answer));
      return button;
    }));
    this.choices.hidden = false;
    this.markChoice(picked);
  }

  markChoice(picked) {
    [...this.choices.children].forEach((button, i) => button.classList.toggle("is-picked", i === picked));
  }

  hideChoices() {
    this.choices.hidden = true;
    this.line.hidden = false;
    this.dialogue.classList.remove("is-asking");
  }

  hideDialogue() {
    this.dialogue.hidden = true;
  }

  // ─── Title cards ───────────────────────────────────────────────────────────
  showCard(title, words) {
    clearTimeout(this.cardTimer);
    this.cardTitle.textContent = inTitleCase(title);
    this.cardWords.textContent = words;
    this.card.hidden = true;
    void this.card.offsetWidth;
    this.card.hidden = false;
    this.cardTimer = setTimeout(() => { this.card.hidden = true; }, 3900);
  }

  // ─── The Old Book ──────────────────────────────────────────────────────────
  /**
   * `page` is { title, rules, hints, opened, note }. The rules are lines of dialogue. `hints` are { name, text }, and a text is null while its
   * seal is closed. The keys 1 to 3 open them, and [H] or [Q] closes the book.
   */
  showBook(page) {
    const wasOpen = !this.book.hidden;
    this.book.hidden = !page;
    if (!page) return;
    const { title, rules, hints, opened, note } = page;
    // It unfolds once, and not again for every seal
    const paper = element("div", `hud-book__paper${wasOpen ? "" : " is-new"}`);
    const left = element("section", "hud-page");
    left.append(element("h3", "", title), ...rules.map(({ speaker, text }) => element("p", speaker === "Hero" ? "is-hero" : "", text)));
    const right = element("section", "hud-page");
    right.append(element("h3", "", "Three hints"));
    hints.forEach(({ name, text }, i) => {
      const row = element("div", `hud-hint${text ? " is-open" : i === opened ? " is-next" : ""}`);
      if (text) {
        row.append(element("strong", "", name), element("p", "", text));
      } else {
        const seal = element("button", "hud-seal", `${i + 1}`);
        seal.type = "button";
        seal.disabled = i !== opened;
        seal.dataset.key = `${i + 1}`;
        row.append(seal, element("span", "", i === opened ? `Break the seal: ${name.toLowerCase()}` : "Sealed until the one before is open"));
      }
      right.append(row);
    });
    if (note) right.append(element("small", "", note));
    const close = element("div", "hud-book__close");
    writeKeys(close, "[H] Close the book");
    right.append(close);
    paper.append(left, right);
    this.book.replaceChildren(paper);
  }
}
