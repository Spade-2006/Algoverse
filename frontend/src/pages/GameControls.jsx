import { useEffect, useState } from "react";
import { pressKey } from "../game/controls";
import { gameEvents } from "../game/events/gameEvents";

const ARROWS = [["UP", "▲"], ["LEFT", "◀"], ["DOWN", "▼"], ["RIGHT", "▶"]];
const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

const SIDE_KEYS = ["Q", "H"]; // leaving, and the rules

const hasTouch = () => window.matchMedia("(pointer: coarse)").matches;

/** A button that presses a key. It never takes the focus, so the keyboard keeps working too. */
function KeyButton({ name, label, className = "" }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      className={`game-key ${className}`}
      onPointerDown={(event) => {
        event.preventDefault();
        pressKey(name);
      }}
    >
      {label || name}
    </button>
  );
}

/**
 * GameControls
 *
 * The menu button, and on a phone or a tablet a button for every key that means something at the
 * moment. The scenes report those keys: see game/keyReport.js. While something else is open it only
 * listens, because the keys are reported once, when they change.
 */
export default function GameControls({ isHidden }) {
  const [isTouch, setIsTouch] = useState(hasTouch);
  const [{ keys, isTyping, isSteering }, setReport] = useState({ keys: [], isTyping: false, isSteering: false });

  useEffect(() => {
    const query = window.matchMedia("(pointer: coarse)");
    const update = () => setIsTouch(query.matches);
    query.addEventListener("change", update);
    gameEvents.on("keys", setReport);
    return () => {
      query.removeEventListener("change", update);
      gameEvents.off("keys", setReport);
    };
  }, []);

  if (isHidden) return null;

  return (
    <>
      <KeyButton name="ESC" label="☰ Menu" className="game-key--menu" />
      {isTouch && (
        <>
          <div className="game-side">
            {keys.filter(({ key }) => SIDE_KEYS.includes(key)).map(({ key, label }) => <KeyButton key={key} name={key} label={label} />)}
          </div>
          <div className="game-keys" aria-label="Keys">
            {keys.filter(({ key }) => !SIDE_KEYS.includes(key)).map(({ key, label }) => <KeyButton key={key} name={key} label={label} />)}
          </div>
          {isTyping && (
            <div className="game-digits" aria-label="Numbers">
              {DIGITS.map((digit) => <KeyButton key={digit} name={digit} />)}
              <KeyButton name="BACKSPACE" label="⌫" />
            </div>
          )}
          {isSteering && (
            <div className="game-arrows" aria-label="Arrows">
              {ARROWS.map(([name, label]) => <KeyButton key={name} name={name} label={label} className={`game-key--${name.toLowerCase()}`} />)}
            </div>
          )}
          <p className="game-turn">Turn your phone sideways. The Grandmaster does not fit.</p>
        </>
      )}
    </>
  );
}
