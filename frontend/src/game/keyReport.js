import { gameEvents } from "./events/gameEvents";
import { asksForArrows, asksForDigits, buttonsIn } from "./controls";

/** Tells the page which keys mean something now, so that it can show them as buttons on a phone. */
export class KeyReport {
  constructor() {
    this.last = "";
  }

  update(help, canType = false) {
    const isTyping = canType || asksForDigits(help);
    const signature = `${help}|${isTyping}`;
    if (signature === this.last) return;
    this.last = signature;
    const keys = buttonsIn(help).filter(({ key }) => !isTyping || !/^\d$/.test(key));
    gameEvents.emit("keys", { keys, isTyping, isSteering: asksForArrows(help) });
  }
}
