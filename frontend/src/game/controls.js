/**
 * Every key in the game is written on the screen as "[E] Talk". This lets a mouse or a finger
 * press those words, and lets the hero walk to where the pointer is held.
 */
const NAMED_KEYS = {
  ENTER: ["Enter", 13], SPACE: [" ", 32], ESC: ["Escape", 27], BACKSPACE: ["Backspace", 8],
  LEFT: ["ArrowLeft", 37], UP: ["ArrowUp", 38], RIGHT: ["ArrowRight", 39], DOWN: ["ArrowDown", 40],
};
const PRESS_MS = 90; // long enough for the game to see the key go down before it comes up
const ARRIVED = 10;

/** Presses a key as the keyboard would, so that every quest works without knowing about it. */
export function pressKey(name) {
  const [key, keyCode] = NAMED_KEYS[name] ?? [name.toLowerCase(), name.toUpperCase().charCodeAt(0)];
  const send = (type) => {
    const event = new KeyboardEvent(type, { key, bubbles: true, cancelable: true });
    Object.defineProperty(event, "keyCode", { value: keyCode }); // Phaser reads this one
    window.dispatchEvent(event);
  };
  send("keydown");
  window.setTimeout(() => send("keyup"), PRESS_MS);
}

/** The keys in a line of help, each with its words: "[A] [D] Look" gives A, and D for "Look". */
export function keysIn(line) {
  return [...line.matchAll(/\[([A-Z0-9]+)\]([^[]*)/g)].map((match) => ({
    key: match[1], label: match[2].trim(), start: match.index, end: match.index + match[0].trimEnd().length,
  }));
}

/** The same keys as buttons: "[A] [D] Look" is a way to the left and a way to the right. */
export function buttonsIn(line) {
  const isPair = line.includes("[A] [D]");
  return keysIn(line).map(({ key, label }) => {
    if (isPair && key === "A") return { key, label: "◀" };
    if (isPair && key === "D") return { key, label: `${label} ▶` };
    return { key, label: label || key };
  });
}

/** Whether a line of help asks for the four arrow keys. */
export const asksForArrows = (line) => line.includes("[Arrows]");

/** Whether a line of help asks for a number. */
export const asksForDigits = (line) => /\[\d\] - \[\d\]/.test(line);

/** Makes a centred text in a fixed-width font answer to clicks on the keys in it. */
export function makeClickable(text) {
  text.setInteractive();
  const keyAt = (x, y) => {
    const lines = text.getWrappedText();
    const line = lines[Math.floor((y / text.height) * lines.length)] ?? "";
    const longest = Math.max(...lines.map((other) => other.length), 1);
    const { left = 0, right = 0 } = text.padding;
    const letter = (text.width - left - right) / longest;
    const column = Math.floor((x - left) / letter - (longest - line.length) / 2);
    return keysIn(line).find(({ start, end }) => column >= start && column < end);
  };
  text.on("pointermove", (pointer, x, y) => text.scene.input.setDefaultCursor(keyAt(x, y) ? "pointer" : "default"));
  text.on("pointerout", () => text.scene.input.setDefaultCursor("default"));
  text.on("pointerdown", (pointer, x, y) => {
    const found = keyAt(x, y);
    if (found) pressKey(found.key);
  });
}

/** Which way the hero should walk to reach the pointer: { x, y }, or null once they are there. */
export function wayToPointer(scene, player) {
  const pointer = scene.input.activePointer;
  if (!scene.isWalkingToPointer || !pointer.isDown) return null;
  const target = scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
  const [x, y] = [target.x - player.body.center.x, target.y - player.body.bottom];
  const distance = Math.hypot(x, y);
  return distance < ARRIVED ? null : { x: x / distance, y: y / distance };
}
