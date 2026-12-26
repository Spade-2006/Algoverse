/** The page /sounds.html of the development server, where every sound can be heard. It is not part of the built game. */
import { audio } from "./game/audio/audioManager";
import { AMBIENCES, SOUND_GROUPS, VOICES } from "./game/audio/sounds";
import { TUNES } from "./game/audio/tunes";

const board = document.getElementById("board");
const wishes = document.getElementById("wishes");
const unwanted = new Set();
const players = [];
let playingAll = 0;

const nameOf = (id) => id.charAt(0).toUpperCase() + id.slice(1).toLowerCase().replaceAll("-", " ");

function addSound(section, id, play) {
  const row = document.createElement("div");
  row.className = "sound";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "play";
  button.textContent = nameOf(id);
  const listen = () => {
    audio.unlock();
    // A context that has just been made needs a moment before it runs
    setTimeout(play, audio.context.state === "running" ? 0 : 150);
    button.classList.add("is-playing");
    setTimeout(() => button.classList.remove("is-playing"), 500);
  };
  button.addEventListener("click", listen);

  const flag = document.createElement("button");
  flag.type = "button";
  flag.className = "flag";
  flag.textContent = "✗";
  flag.setAttribute("aria-label", `Change ${nameOf(id)}`);
  flag.setAttribute("aria-pressed", "false");
  flag.addEventListener("click", () => {
    if (!unwanted.delete(id)) unwanted.add(id);
    flag.setAttribute("aria-pressed", String(unwanted.has(id)));
    wishes.textContent = [...unwanted].join(", ") || "nothing yet";
  });
  row.append(button, flag);
  section.append(row);
  return { button, listen };
}

function addGroup(title) {
  const heading = document.createElement("h2");
  heading.textContent = title;
  const section = document.createElement("section");
  section.className = "sounds";
  board.append(heading, section);
  return section;
}

const music = addGroup("Music (goes on until Stop)");
for (const id of Object.keys(TUNES)) {
  addSound(music, id, () => {
    audio.playMusic(id);
    audio.setIntensity(1);
  });
}
const wins = addGroup("Winning, in the key of the music that plays");
for (const id of ["success", "fanfare"]) addSound(wins, id, () => audio.sfx(id));

for (const [title, sounds] of Object.entries(SOUND_GROUPS)) {
  const section = addGroup(title);
  for (const id of Object.keys(sounds)) players.push(addSound(section, id, () => audio.sfx(id)));
}

const voices = addGroup("Voices");
for (const id of Object.keys(VOICES)) players.push(addSound(voices, id, () => audio.babble(id, "x".repeat(80))));

const places = addGroup("Background of a place (goes on until Stop)");
for (const id of Object.keys(AMBIENCES)) addSound(places, `${id}-background`, () => audio.playAmbience(id));

document.getElementById("all").addEventListener("click", async () => {
  const turn = ++playingAll;
  for (const { button, listen } of players) {
    if (turn !== playingAll) return;
    button.scrollIntoView({ block: "nearest" });
    listen();
    await new Promise((resolve) => setTimeout(resolve, 1100));
  }
});

document.getElementById("quiet").addEventListener("click", () => {
  playingAll++;
  audio.playAmbience(null);
  audio.playMusic(null);
});
