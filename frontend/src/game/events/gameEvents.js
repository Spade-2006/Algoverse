/** How the game and the pages around it talk to each other. It must not import Phaser: the title screen would have to wait for it. */
class Events {
  constructor() {
    this.listeners = new Map();
  }

  on(name, listener) {
    this.listeners.set(name, [...(this.listeners.get(name) ?? []), listener]);
  }

  off(name, listener) {
    this.listeners.set(name, (this.listeners.get(name) ?? []).filter((one) => one !== listener));
  }

  emit(name, ...values) {
    (this.listeners.get(name) ?? []).forEach((listener) => listener(...values));
  }
}

export const gameEvents = new Events();
