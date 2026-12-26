import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import "./App.css";
import titleScreen from "../../assets/background/title-screen.webp";
import titleTaglineScroll from "../../assets/ui/title-tagline-scroll-wide.webp";
import AncientCodex from "./pages/AncientCodex";
import ExitConfirmation from "./pages/ExitConfirmation";
import IntroCutscene from "./pages/IntroCutscene";
import MainMenu from "./pages/MainMenu";
import NewGameConfirmation from "./pages/NewGameConfirmation";
import SettingsPanel, { DEFAULT_MASTER_VOLUME, DEFAULT_MUSIC_VOLUME, DEFAULT_SFX_VOLUME } from "./pages/SettingsPanel";
import StudioSplash from "./pages/StudioSplash";
import { audio } from "./game/audio/audioManager";
import { SaveManager } from "./services/saveManager";

// The game engine is big, so it loads while the title screen is already showing
const loadGameScreen = () => import("./pages/GameScreen");
const GameScreen = lazy(loadGameScreen);

function App() {
  const [showTitleScreen, setShowTitleScreen] = useState(false);
  const [isPromptVisible, setIsPromptVisible] = useState(true);
  const [showMainMenu, setShowMainMenu] = useState(false);
  const [isExitDialogOpen, setIsExitDialogOpen] = useState(false);
  const [shouldFocusExit, setShouldFocusExit] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [showFarewell, setShowFarewell] = useState(false);

  // Overlays
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [shouldFocusSettings, setShouldFocusSettings] = useState(false);
  const [isCodexOpen, setIsCodexOpen] = useState(false);
  const [shouldFocusCodex, setShouldFocusCodex] = useState(false);

  // New Journey / Cutscene / Game State
  const [isJourneyFading, setIsJourneyFading] = useState(false);
  const [showIntroCutscene, setShowIntroCutscene] = useState(false);
  const [showGameScreen, setShowGameScreen] = useState(false);
  const [showNewGameConfirm, setShowNewGameConfirm] = useState(false);

  // Persistent Settings
  const [masterVolume, setMasterVolume] = useState(() => SaveManager.loadSettings().masterVolume ?? DEFAULT_MASTER_VOLUME);
  const [musicVolume, setMusicVolume] = useState(() => SaveManager.loadSettings().musicVolume ?? DEFAULT_MUSIC_VOLUME);
  const [sfxVolume, setSfxVolume] = useState(() => SaveManager.loadSettings().sfxVolume ?? DEFAULT_SFX_VOLUME);

  // Save System & Progression State
  const [hasSave, setHasSave] = useState(() => SaveManager.hasSave());
  const [activeSaveData, setActiveSaveData] = useState(null);
  const [progressionState, setProgressionState] = useState({
    hasTriggeredSealedGate: false,
    hasCompletedGrandmasterIntro: false,
    hasCompletedBriefing: false,
    binaryPhysicalTrialCompleted: false,
    binaryCodeTrialCompleted: false,
    grandmasterPostTrialDone: false,
    gateUnlocked: false,
    plainsDiscovered: false,
  });

  // Save Settings when changed
  const updateMasterVolume = (val) => {
    setMasterVolume(val);
    SaveManager.saveSettings({ masterVolume: val, musicVolume, sfxVolume });
  };
  const updateMusicVolume = (val) => {
    setMusicVolume(val);
    SaveManager.saveSettings({ masterVolume, musicVolume: val, sfxVolume });
  };
  const updateSfxVolume = (val) => {
    setSfxVolume(val);
    SaveManager.saveSettings({ masterVolume, musicVolume, sfxVolume: val });
  };

  const resetVolumes = () => {
    setMasterVolume(DEFAULT_MASTER_VOLUME);
    setMusicVolume(DEFAULT_MUSIC_VOLUME);
    setSfxVolume(DEFAULT_SFX_VOLUME);
    SaveManager.saveSettings({}); // missing values fall back to the defaults
  };

  useEffect(() => {
    audio.setVolumes({ master: masterVolume, music: musicVolume, sfx: sfxVolume });
  }, [masterVolume, musicVolume, sfxVolume]);

  // Browsers block sound until the first click or key press
  useEffect(() => {
    const unlock = () => audio.unlock();
    const playClick = (event) => {
      if (event.target.closest?.("button")) audio.sfx("select");
    };
    // Moving through a menu, with the mouse or with the keys
    let hovered = null;
    const playHover = (event) => {
      const button = event.target.closest?.("button") ?? null;
      if (button && button !== hovered && event.pointerType === "mouse") audio.sfx("tick");
      hovered = button;
    };
    const playFocus = (event) => {
      if (event.target.matches?.("button:focus-visible")) audio.sfx("tick");
    };
    const handleVisibility = () => audio.setHidden(document.hidden);

    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    window.addEventListener("click", playClick, true);
    window.addEventListener("pointerover", playHover, true);
    window.addEventListener("focusin", playFocus, true);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
      window.removeEventListener("click", playClick, true);
      window.removeEventListener("pointerover", playHover, true);
      window.removeEventListener("focusin", playFocus, true);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const handleProgressionUpdate = useCallback((updates) => {
    setProgressionState((prev) => ({ ...prev, ...updates }));
    setHasSave(SaveManager.hasSave());
  }, []);

  const handleSplashDone = useCallback(() => {
    setShowTitleScreen(true);
    loadGameScreen().catch(() => {}); // tried again when the game starts
    audio.playMusic("title");
    audio.playAmbience("title");
  }, []);

  useEffect(() => {
    if (!showTitleScreen || !isPromptVisible) return undefined;
    const handleKeyDown = () => setIsPromptVisible(false);
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPromptVisible, showTitleScreen]);

  useEffect(() => {
    if (!isFadingOut) return undefined;
    const farewellTimer = window.setTimeout(() => {
      setShowFarewell(true);
    }, 800);
    return () => window.clearTimeout(farewellTimer);
  }, [isFadingOut]);

  // Journey fade to cutscene
  useEffect(() => {
    if (!isJourneyFading) return undefined;
    const journeyTimer = window.setTimeout(() => {
      setShowIntroCutscene(true);
    }, 800);
    return () => window.clearTimeout(journeyTimer);
  }, [isJourneyFading]);

  useEffect(() => {
    if (!showTitleScreen || isPromptVisible) return undefined;
    const menuTimer = window.setTimeout(() => {
      setShowMainMenu(true);
    }, 350);
    return () => window.clearTimeout(menuTimer);
  }, [isPromptVisible, showTitleScreen]);

  // ── New Journey Click Handler ──
  const handleNewJourneyClick = () => {
    if (SaveManager.hasSave()) {
      setShowNewGameConfirm(true);
    } else {
      startNewJourney();
    }
  };

  const startNewJourney = () => {
    SaveManager.deleteSave();
    setHasSave(false);
    setActiveSaveData(null);
    setProgressionState({
      hasTriggeredSealedGate: false,
      hasCompletedGrandmasterIntro: false,
      hasCompletedBriefing: false,
      binaryPhysicalTrialCompleted: false,
      binaryCodeTrialCompleted: false,
      grandmasterPostTrialDone: false,
      gateUnlocked: false,
      plainsDiscovered: false,
    });
    setIsJourneyFading(true);
  };

  // ── Continue Click Handler ──
  const handleContinueClick = () => {
    const loadedSave = SaveManager.loadGame();
    if (!loadedSave) {
      console.warn("[App] Continue clicked but no valid save data found.");
      setHasSave(false);
      return;
    }

    setActiveSaveData(loadedSave);
    setProgressionState(loadedSave.progression || {});
    setShowGameScreen(true);
  };

  // ── Quit to Title from GameScreen ──
  const handleQuitToTitle = () => {
    setShowGameScreen(false);
    setShowIntroCutscene(false);
    setIsJourneyFading(false);
    setActiveSaveData(null);
    setHasSave(SaveManager.hasSave());
  };

  if (showFarewell) {
    return (
      <main className="farewell-screen">
        <p>Until our paths cross again...</p>
      </main>
    );
  }

  // ── Phaser Gameplay Screen ──
  if (showGameScreen) {
    return (
      <Suspense fallback={<main className="farewell-screen"><p>Lighting the lanterns...</p></main>}>
      <GameScreen
        initialSaveData={activeSaveData}
        progressionState={progressionState}
        onProgressionUpdate={handleProgressionUpdate}
        onQuitToTitle={handleQuitToTitle}
        masterVolume={masterVolume}
        musicVolume={musicVolume}
        sfxVolume={sfxVolume}
        onMasterChange={updateMasterVolume}
        onMusicChange={updateMusicVolume}
        onSfxChange={updateSfxVolume}
        onResetVolumes={resetVolumes}
      />
      </Suspense>
    );
  }

  // ── Intro Cutscene Screen ──
  if (showIntroCutscene) {
    return (
      <IntroCutscene
        onComplete={() => {
          setShowIntroCutscene(false);
          setShowGameScreen(true);
        }}
      />
    );
  }

  if (showTitleScreen) {
    return (
      <main
        className="title-screen"
        aria-label="AlgoVerse title screen"
        onClick={isPromptVisible ? () => setIsPromptVisible(false) : undefined}
      >
        <img className="title-screen__background" src={titleScreen} alt="" />
        <div className="title-screen__vignette" aria-hidden="true" />
        <div className="title-screen__fog title-screen__fog--far" aria-hidden="true" />
        <div className="title-screen__fog title-screen__fog--near" aria-hidden="true" />
        <div className="title-screen__fireflies" aria-hidden="true">
          <span /><span /><span /><span /><span /><span /><span /><span /><span /><span />
        </div>
        <div className="title-screen__particles" aria-hidden="true">
          <span /><span /><span /><span /><span /><span /><span /><span />
        </div>
        <section className="title-screen__content">
          <h1>ALGOVERSE</h1>
          <p className="title-screen__tagline">
            <img src={titleTaglineScroll} alt="" />
            <span>Every Algorithm Tells a Story</span>
          </p>
          <button
            className={`title-screen__prompt${isPromptVisible ? "" : " title-screen__prompt--hidden"}`}
            type="button"
            tabIndex="-1"
          >
            PRESS ANY KEY
          </button>
          {showMainMenu && <div className="title-screen__divider" aria-hidden="true">✦</div>}
          {showMainMenu && (
            <MainMenu
              hasSave={hasSave}
              onExit={() => setIsExitDialogOpen(true)}
              restoreExitFocus={shouldFocusExit}
              onExitFocusRestored={() => setShouldFocusExit(false)}
              onSettings={() => setIsSettingsOpen(true)}
              restoreSettingsFocus={shouldFocusSettings}
              onSettingsFocusRestored={() => setShouldFocusSettings(false)}
              onCodex={() => setIsCodexOpen(true)}
              restoreCodexFocus={shouldFocusCodex}
              onCodexFocusRestored={() => setShouldFocusCodex(false)}
              onNewJourney={handleNewJourneyClick}
              onContinue={handleContinueClick}
            />
          )}
        </section>
        {(isFadingOut || isJourneyFading) && <div className="title-screen__exit-fade" aria-hidden="true" />}
        
        {/* New Game Overwrite Confirmation Modal */}
        {showNewGameConfirm && (
          <NewGameConfirmation
            onConfirm={() => {
              setShowNewGameConfirm(false);
              startNewJourney();
            }}
            onCancel={() => setShowNewGameConfirm(false)}
          />
        )}

        {isExitDialogOpen && (
          <ExitConfirmation
            onConfirm={() => {
              setIsExitDialogOpen(false);
              setIsFadingOut(true);
            }}
            onCancel={() => {
              setIsExitDialogOpen(false);
              setShouldFocusExit(true);
            }}
          />
        )}
        {isSettingsOpen && (
          <SettingsPanel
            masterVolume={masterVolume}
            musicVolume={musicVolume}
            sfxVolume={sfxVolume}
            onMasterChange={updateMasterVolume}
            onMusicChange={updateMusicVolume}
            onSfxChange={updateSfxVolume}
            onReset={resetVolumes}
            onBack={() => {
              setIsSettingsOpen(false);
              setShouldFocusSettings(true);
            }}
          />
        )}
        {isCodexOpen && (
          <AncientCodex
            progressionState={progressionState}
            onBack={() => {
              setIsCodexOpen(false);
              setShouldFocusCodex(true);
            }}
          />
        )}
      </main>
    );
  }

  return <StudioSplash onDone={handleSplashDone} />;
}

export default App;
