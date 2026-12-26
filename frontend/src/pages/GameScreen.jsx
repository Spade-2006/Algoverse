import { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { createGameConfig } from "../game/config/gameConfig";
import { audio } from "../game/audio/audioManager";
import { gameEvents } from "../game/events/gameEvents";
import { SaveManager } from "../services/saveManager";
import CodeTrialOverlay from "./CodeTrialOverlay";
import PauseMenu from "./PauseMenu";
import AncientCodex from "./AncientCodex";
import SettingsPanel from "./SettingsPanel";
import GameControls from "./GameControls";

/**
 * GameScreen
 *
 * Hosts the Phaser game instance and all in-game overlays (Code Trial, Pause Menu,
 * Ancient Codex, Settings).
 *
 * CRITICAL LIFECYCLE RULE:
 * The Phaser Game instance must be created ONCE on mount and destroyed ONCE on unmount.
 * Never recreate the Phaser Game instance when React progression state updates.
 */
function GameScreen({
  initialSaveData = null,
  progressionState = {},
  onProgressionUpdate,
  onQuitToTitle,
  masterVolume,
  musicVolume,
  sfxVolume,
  onMasterChange,
  onMusicChange,
  onSfxChange,
  onResetVolumes,
}) {
  const gameContainerRef = useRef(null);
  const gameInstanceRef = useRef(null);
  const onProgressionUpdateRef = useRef(onProgressionUpdate);

  // Keep callback reference fresh without causing useEffect re-runs
  useEffect(() => {
    onProgressionUpdateRef.current = onProgressionUpdate;
  }, [onProgressionUpdate]);

  const [isCodeTrialOpen, setIsCodeTrialOpen] = useState(false);
  const [activeChallengeId, setActiveChallengeId] = useState("binary-search");

  // In-Game Menu States
  const [isPauseMenuOpen, setIsPauseMenuOpen] = useState(false);
  const [isCodexOpen, setIsCodexOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [saveToastMessage, setSaveToastMessage] = useState(null);

  const [codexNotice, setCodexNotice] = useState(false);

  const toastTimerRef = useRef(null);
  const codexNoticeTimerRef = useRef(null);
  const pausedScenesRef = useRef([]);
  const lastSaveResultRef = useRef(null);

  // Initialize Phaser Game ONCE on component mount
  useEffect(() => {
    if (!gameContainerRef.current) return undefined;

    const config = createGameConfig(gameContainerRef.current, initialSaveData);
    const game = new Phaser.Game(config);
    gameInstanceRef.current = game;

    // Open Code Trial overlay listener
    const handleOpenCodeTrial = (data) => {
      if (data && data.challengeId) {
        setActiveChallengeId(data.challengeId);
      } else {
        setActiveChallengeId("binary-search");
      }
      setIsCodeTrialOpen(true);
    };

    // Scenes close the overlay themselves once a trial is passed
    const handleCloseCodeTrialEvent = () => setIsCodeTrialOpen(false);

    // Progression state sync listener
    const handleProgressionUpdate = (updates) => {
      if (onProgressionUpdateRef.current) {
        onProgressionUpdateRef.current(updates);
      }
    };

    // Autosave listener from Phaser scenes
    const handleAutosave = (data) => {
      if (!data) return;
      lastSaveResultRef.current = SaveManager.saveGame(data.progression, data.world);
      if (onProgressionUpdateRef.current && data.progression) {
        onProgressionUpdateRef.current(data.progression);
      }
    };

    // Passing a trial always adds a page to the Codex
    const handleTrialPassed = () => {
      setCodexNotice(true);
      clearTimeout(codexNoticeTimerRef.current);
      codexNoticeTimerRef.current = setTimeout(() => setCodexNotice(false), 9000);
    };

    gameEvents.on("code-trial-passed", handleTrialPassed);
    gameEvents.on("open-code-trial", handleOpenCodeTrial);
    gameEvents.on("close-code-trial", handleCloseCodeTrialEvent);
    gameEvents.on("progression-update", handleProgressionUpdate);
    gameEvents.on("autosave", handleAutosave);

    const handlePlainsArrived = () => {
      handleProgressionUpdate({ plainsDiscovered: true });
    };
    window.addEventListener("algoverse:plains-arrived", handlePlainsArrived);

    return () => {
      gameEvents.off("code-trial-passed", handleTrialPassed);
      clearTimeout(codexNoticeTimerRef.current);
      gameEvents.off("open-code-trial", handleOpenCodeTrial);
      gameEvents.off("close-code-trial", handleCloseCodeTrialEvent);
      gameEvents.off("progression-update", handleProgressionUpdate);
      gameEvents.off("autosave", handleAutosave);
      window.removeEventListener("algoverse:plains-arrived", handlePlainsArrived);
      audio.playMusic("title");
      audio.playAmbience("title");
      game.destroy(true);
      gameInstanceRef.current = null;
    };

    // Empty dependency array ensures Phaser instance is instantiated ONCE on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // While an overlay is open the keyboard belongs to it. Otherwise Phaser keeps
  // reacting to keys and blocks Enter/Space from activating overlay buttons.
  const isOverlayOpen = isCodeTrialOpen || isPauseMenuOpen || isCodexOpen || isSettingsOpen;
  useEffect(() => {
    const game = gameInstanceRef.current;
    if (!game?.input?.keyboard) return;
    game.input.keyboard.enabled = !isOverlayOpen;
    if (isOverlayOpen) {
      game.scene.getScenes(true).forEach((s) => s.input.keyboard?.resetKeys());
    }
  }, [isOverlayOpen]);

  // Global ESC Key Handler for Pause Menu
  // ESC opens the Pause Menu here; PauseMenu itself handles ESC to close. ESC NEVER skips story, dialogue, or cutscenes.
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== "Escape") return;

      // Open overlays handle ESC themselves
      if (isOverlayOpen) {
        return;
      }

      // Ignore ESC temporarily if a critical world transition is actively fading
      const game = gameInstanceRef.current;
      if (!game) return;
      const runningScenes = game.scene.scenes.filter((s) => s.sys.isActive());
      if (runningScenes.length === 0 || runningScenes.some((s) => s.isTransitioningToPlains || s.isTransitioning)) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      // Remember which scenes we paused: resuming any other scene would wake
      // one that was never started or has already shut down.
      runningScenes.forEach((s) => s.scene.pause());
      pausedScenesRef.current = runningScenes;
      setIsPauseMenuOpen(true);
      audio.sfx("open");
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOverlayOpen]);

  const handleCloseCodeTrial = () => {
    setIsCodeTrialOpen(false);
    gameEvents.emit("close-code-trial");
  };

  const handleResumeGame = () => {
    setIsPauseMenuOpen(false);
    audio.sfx("close");
    pausedScenesRef.current.forEach((s) => s.scene.resume());
    pausedScenesRef.current = [];
  };

  const showSaveToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setSaveToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setSaveToastMessage(null);
    }, 2500);
  };

  const handleManualSave = () => {
    // The paused scene holds the up-to-date progression and position, so let it
    // write the save through the same path as an autosave.
    lastSaveResultRef.current = null;
    pausedScenesRef.current.forEach((s) => s.triggerAutosave?.());

    const saved = !!lastSaveResultRef.current?.success;
    showSaveToast(saved ? "PROGRESS SAVED" : "SAVE FAILED");
    return saved;
  };

  const handleSaveAndQuit = () => {
    if (!handleManualSave()) return; // stay in the game rather than lose progress
    if (gameInstanceRef.current) {
      gameInstanceRef.current.destroy(true);
      gameInstanceRef.current = null;
    }
    if (onQuitToTitle && typeof onQuitToTitle === "function") {
      onQuitToTitle();
    }
  };

  return (
    <div className="game-screen-wrapper" style={{ position: "relative", width: "100%", height: "100vh" }}>
      <div
        ref={gameContainerRef}
        className="game-screen"
        aria-label="AlgoVerse Gameplay Screen"
      />

      <GameControls isHidden={isOverlayOpen} />

      {/* Code Trial Overlay */}
      {isCodeTrialOpen && (
        <CodeTrialOverlay challengeId={activeChallengeId} onClose={handleCloseCodeTrial} />
      )}

      {codexNotice && !isOverlayOpen && (
        <p className="codex-notice" role="status">
          📖 A new page in the Ancient Codex. Press Esc to read it.
        </p>
      )}

      {/* In-Game Pause Menu */}
      {isPauseMenuOpen && !isCodexOpen && !isSettingsOpen && (
        <PauseMenu
          onResume={handleResumeGame}
          onSave={handleManualSave}
          onCodex={() => setIsCodexOpen(true)}
          onSettings={() => setIsSettingsOpen(true)}
          onSaveAndQuit={handleSaveAndQuit}
          saveMessage={saveToastMessage}
        />
      )}

      {/* Ancient Codex opened from Pause Menu */}
      {isCodexOpen && (
        <AncientCodex
          progressionState={progressionState}
          onBack={() => setIsCodexOpen(false)}
        />
      )}

      {/* Settings Panel opened from Pause Menu */}
      {isSettingsOpen && (
        <SettingsPanel
          masterVolume={masterVolume}
          musicVolume={musicVolume}
          sfxVolume={sfxVolume}
          onMasterChange={onMasterChange}
          onMusicChange={onMusicChange}
          onSfxChange={onSfxChange}
          onReset={onResetVolumes}
          onBack={() => setIsSettingsOpen(false)}
        />
      )}
    </div>
  );
}

export default GameScreen;
