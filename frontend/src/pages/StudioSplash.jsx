import { useEffect, useState } from "react";
import { audio } from "../game/audio/audioManager";

const NAME = "Spade Studios";
const SPLASH_MS = 3900;

/**
 * The first thing anybody sees and hears. Browsers keep a page silent until it is touched, so
 * the splash waits for one key or tap if it has to, and then plays with its own sound.
 */
export default function StudioSplash({ onDone }) {
  const [isWaiting, setIsWaiting] = useState(true);

  useEffect(() => {
    if (!isWaiting) return undefined;
    let isGone = false;
    const begin = () => {
      if (!isGone) setIsWaiting(false);
    };
    // Some browsers allow sound at once for a page that was visited often
    audio.unlock();
    const timer = window.setTimeout(() => {
      if (audio.isRunning()) begin();
    }, 150);
    window.addEventListener("keydown", begin);
    window.addEventListener("pointerdown", begin);
    return () => {
      isGone = true;
      window.clearTimeout(timer);
      window.removeEventListener("keydown", begin);
      window.removeEventListener("pointerdown", begin);
    };
  }, [isWaiting]);

  useEffect(() => {
    if (isWaiting) return undefined;
    audio.sfxWhenReady("studio");
    const timer = window.setTimeout(onDone, SPLASH_MS);
    return () => window.clearTimeout(timer);
  }, [isWaiting, onDone]);

  if (isWaiting) {
    return (
      <main className="splash-screen" aria-label="Spade Studios">
        <svg className="splash-screen__ember" viewBox="0 0 24 24" aria-hidden="true"><path d={SPADE} /></svg>
        <p className="splash-screen__wait">Press any key, or tap</p>
      </main>
    );
  }

  return (
    <main className="splash-screen" aria-label="Spade Studios splash screen">
      <div className="splash-screen__credit">
        <div className="splash-screen__crest" aria-hidden="true">
          <i className="splash-screen__rays" />
          <svg viewBox="0 0 24 24"><path d={SPADE} /></svg>
          {Array.from({ length: 14 }, (_, i) => <b key={i} style={{ "--turn": `${(i * 360) / 14}deg`, "--far": `${7 + (i % 3) * 2.4}rem` }} />)}
        </div>
        <h1 aria-label={NAME}>
          {[...NAME].map((letter, i) => <span key={i} aria-hidden="true" style={{ "--at": i }}>{letter === " " ? "\u00a0" : letter}</span>)}
        </h1>
        <p>presents</p>
      </div>
    </main>
  );
}

/** A spade in whole pixels, 24 to a side. */
const SPADE = "M11 1h2v2h2v2h2v2h2v2h2v3h1v5h-2v2h-6v2h1v2h2v1H7v-1h2v-2h1v-2H4v-2H2v-5h1V9h2V7h2V5h2V3h2z";
