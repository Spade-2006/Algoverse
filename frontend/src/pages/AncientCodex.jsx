import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { audio } from "../game/audio/audioManager";
import { CODEX_REGIONS } from "../codex/codexEntries";
import { SaveManager } from "../services/saveManager";
import CodeTrialOverlay from "./CodeTrialOverlay";

const LANGUAGES = [
  { id: "cpp", label: "C++" },
  { id: "java", label: "Java" },
  { id: "python", label: "Python" },
  { id: "javascript", label: "JavaScript" },
];

const languageLabel = (id) => LANGUAGES.find((l) => l.id === id)?.label ?? id;

/** Worked example: one row of cells per step. */
function Trace({ trace }) {
  return (
    <figure className="codex-trace">
      <figcaption>{trace.caption}</figcaption>
      {trace.rows.map((row, step) => (
        <div key={step} className="codex-trace__step">
          <div className="codex-trace__cells" aria-hidden="true">
            {trace.values.map((value, i) => (
              <span
                key={i}
                className={`codex-trace__cell${row.marks[i] ? " codex-trace__cell--marked" : ""}${row.out.includes(i) ? " codex-trace__cell--out" : ""}`}
              >
                <small>{row.marks[i] ?? ""}</small>
                <span>{value}</span>
              </span>
            ))}
          </div>
          <p>{step + 1}. {row.note}</p>
        </div>
      ))}
    </figure>
  );
}

/** Reference code per language, plus the code the player passed with. */
function CodeSection({ entry, ownSolution }) {
  const [tab, setTab] = useState(ownSolution ? "own" : "cpp");
  const code = tab === "own" ? ownSolution.code : entry.code[tab];

  return (
    <>
      <div className="codex-tabs" role="group" aria-label="Choose code to show">
        {ownSolution && (
          <button type="button" aria-pressed={tab === "own"} onClick={() => setTab("own")}>
            Your code
          </button>
        )}
        {LANGUAGES.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === "own" && (
        <p className="codex-entry__own-note">
          The {languageLabel(ownSolution.language)} you passed the trial with.
        </p>
      )}
      <pre className="codex-code" tabIndex={0}>{code.trim()}</pre>
    </>
  );
}

function List({ items, ordered = false }) {
  const Tag = ordered ? "ol" : "ul";
  return <Tag>{items.map((item) => <li key={item}>{item}</li>)}</Tag>;
}

function EntryPage({ entry, ownSolution, onPractice }) {
  return (
    <article className="codex-entry" aria-labelledby="codex-entry-title">
      <p className="codex-entry__quest">{entry.quest}</p>
      <h3 id="codex-entry-title">{entry.title}</h3>
      <p className="codex-entry__memory">{entry.memory}</p>
      <dl className="codex-entry__cost">
        <div><dt>Time</dt><dd>{entry.time}</dd></div>
        <div><dt>Space</dt><dd>{entry.space}</dd></div>
      </dl>

      <h4>Core idea</h4>
      <p>{entry.idea}</p>
      <h4>Watch it work</h4>
      <Trace trace={entry.trace} />
      <h4>The method</h4>
      <List items={entry.steps} ordered />
      <h4>Use it when</h4>
      <List items={entry.useWhen} />
      <h4>Common mistakes</h4>
      <List items={entry.pitfalls} />
      <h4>Code</h4>
      <CodeSection entry={entry} ownSolution={ownSolution} />
      <button type="button" className="codex-entry__practice" onClick={onPractice}>
        {ownSolution ? "Take the Code Trial again" : "Take the Code Trial yourself"}
      </button>
    </article>
  );
}

/**
 * AncientCodex
 *
 * Full-screen book: contents on the left page, the chosen entry on the right.
 * Used from both the Main Menu and the Pause Menu. Content lives in
 * codex/codexEntries.js.
 *
 * Props:
 *   onBack           – called when the player closes the Codex
 *   progressionState – progression flags from an active game session, if any
 */
function AncientCodex({ onBack, progressionState }) {
  const progression = useMemo(() => {
    const merged = { ...SaveManager.loadGame()?.progression };
    for (const [flag, value] of Object.entries(progressionState || {})) {
      if (value) merged[flag] = value;
    }
    return merged;
  }, [progressionState]);
  const [solutions, setSolutions] = useState(() => SaveManager.loadSolutions());
  const [isPractising, setIsPractising] = useState(false);

  const closePractice = useCallback(() => {
    setSolutions(SaveManager.loadSolutions());
    setIsPractising(false);
  }, []);

  const allEntries = CODEX_REGIONS.flatMap((region) => region.entries);
  const unlocked = allEntries.filter((entry) => entry.isUnlocked(progression));

  // Open on the newest page
  const [selectedId, setSelectedId] = useState(unlocked.at(-1)?.id ?? null);
  const selected = unlocked.find((entry) => entry.id === selectedId);

  const contentsRef = useRef(null);
  const backRef = useRef(null);
  const pageRef = useRef(null);

  useEffect(() => {
    const current = contentsRef.current?.querySelector('[aria-current="page"]');
    (current ?? backRef.current)?.focus();
  }, []);

  useEffect(() => {
    audio.sfx("page");
    if (pageRef.current) pageRef.current.scrollTop = 0;
  }, [selectedId]);

  useEffect(() => {
    if (isPractising) return undefined; // the keys belong to the trial
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onBack();
        return;
      }

      // Up/Down move through the contents while focus is on that page
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (!step || !contentsRef.current?.contains(document.activeElement)) return;
      event.preventDefault();
      const buttons = [...contentsRef.current.querySelectorAll("button")];
      const next = (buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length;
      buttons[next].focus();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPractising, onBack]);

  return (
    <div className="codex-backdrop">
      <div className="codex-dust" aria-hidden="true">
        <span /><span /><span /><span /><span /><span />
      </div>

      <div className="codex-book" role="dialog" aria-modal="true" aria-labelledby="codex-title">
        <div className="codex-book__page codex-book__page--left" ref={contentsRef}>
          <h2 id="codex-title" className="codex-book__title">Ancient Codex</h2>
          <p className="codex-book__progress">
            {unlocked.length} of {allEntries.length} pages recovered
          </p>

          <nav className="codex-contents" aria-label="Codex contents">
            {CODEX_REGIONS.map((region) => {
              const isKnown = region.isKnown(progression);
              return (
                <section key={region.id} className={isKnown ? "" : "codex-contents__sealed"}>
                  <h3>{region.name}</h3>
                  {!isKnown && <p>🔒 A region you have not reached.</p>}
                  {isKnown && (
                    <ul>
                      {region.entries.map((entry) => (
                        <li key={entry.id}>
                          {entry.isUnlocked(progression) ? (
                            <button
                              type="button"
                              aria-current={entry.id === selectedId ? "page" : undefined}
                              onClick={() => setSelectedId(entry.id)}
                            >
                              {entry.title}
                            </button>
                          ) : (
                            <span className="codex-contents__locked">🔒 {entry.quest}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </nav>

          <button ref={backRef} type="button" className="codex-book__back-btn" onClick={onBack}>
            <span aria-hidden="true">◄</span> Back
          </button>
        </div>

        <div className="codex-book__spine" aria-hidden="true"><span /></div>

        <div className="codex-book__page codex-book__page--right" ref={pageRef}>
          {selected ? (
            <EntryPage
              key={`${selected.id}-${solutions[selected.id]?.code ?? ""}`}
              entry={selected}
              ownSolution={solutions[selected.id]}
              onPractice={() => setIsPractising(true)}
            />
          ) : (
            <div className="codex-empty">
              <p aria-hidden="true">✦</p>
              <p>These pages are blank.</p>
              <p>Pass a Code Trial and what you learned will be written here.</p>
            </div>
          )}
        </div>
      </div>

      {isPractising && <CodeTrialOverlay challengeId={selected.id} onClose={closePractice} isPractice />}
    </div>
  );
}

export default AncientCodex;
