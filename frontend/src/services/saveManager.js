/**
 * Centralized Save & Settings Manager for AlgoVerse.
 * Encapsulates versioned localStorage operations, defensive loading,
 * metadata extraction, and application settings persistence.
 */

const SAVE_KEY = "algoverse_save_v1";
const SETTINGS_KEY = "algoverse_settings_v1";
const DRAFTS_KEY = "algoverse_code_drafts_v1";
const SOLUTIONS_KEY = "algoverse_solutions_v1";

// Every progression flag that is persisted. A flag missing here is lost on reload.
const PROGRESSION_FLAGS = [
  "hasTriggeredSealedGate",
  "hasCompletedGrandmasterIntro",
  "hasCompletedBriefing",
  "binaryPhysicalTrialCompleted",
  "binaryCodeTrialCompleted",
  "grandmasterPostTrialDone",
  "gateUnlocked",
  "plainsDiscovered",
  "hasSeenPlainsIntro",
  "hasInspectedBarrier",
  "quest1Discovered",
  "quest1PhysicalSolved",
  "quest1Solved",
  "twoPointersUnlocked",
  "quest2Discovered",
  "quest2PhysicalSolved",
  "quest2Solved",
  "slidingWindowUnlocked",
  "quest3Discovered",
  "quest3PhysicalSolved",
  "quest3Solved",
  "prefixSumUnlocked",
  "quest4Discovered",
  "quest4PhysicalSolved",
  "quest4Solved",
  "answerSearchUnlocked",
  "quest5Discovered",
  "quest5PhysicalSolved",
  "quest5Solved",
  "kadaneUnlocked",
  "templeDiscovered",
  "quest6Discovered",
  "quest6PhysicalSolved",
  "quest6Solved",
  "linkedListUnlocked",
  "quest7Discovered",
  "quest7PhysicalSolved",
  "quest7Solved",
  "fastSlowUnlocked",
  "quest8Discovered",
  "quest8PhysicalSolved",
  "quest8Solved",
  "stackUnlocked",
  "quest9Discovered",
  "quest9PhysicalSolved",
  "quest9Solved",
  "queueUnlocked",
  "quest10Discovered",
  "quest10PhysicalSolved",
  "quest10Solved",
  "monotonicStackUnlocked",
  "arborDiscovered",
  "quest11Discovered",
  "quest11PhysicalSolved",
  "quest11Solved",
  "depthFirstUnlocked",
  "quest12Discovered",
  "quest12PhysicalSolved",
  "quest12Solved",
  "breadthFirstUnlocked",
  "quest13Discovered",
  "quest13PhysicalSolved",
  "quest13Solved",
  "searchTreeUnlocked",
  "quest14Discovered",
  "quest14PhysicalSolved",
  "quest14Solved",
  "commonAncestorUnlocked",
  "quest15Discovered",
  "quest15PhysicalSolved",
  "quest15Solved",
  "heapUnlocked",
  "islesDiscovered",
  "quest16Discovered",
  "quest16PhysicalSolved",
  "quest16Solved",
  "graphBreadthFirstUnlocked",
  "quest17Discovered",
  "quest17PhysicalSolved",
  "quest17Solved",
  "graphTwoColoursUnlocked",
  "quest18Discovered",
  "quest18PhysicalSolved",
  "quest18Solved",
  "graphOrderUnlocked",
  "quest19Discovered",
  "quest19PhysicalSolved",
  "quest19Solved",
  "graphUnionFindUnlocked",
  "quest20Discovered",
  "quest20PhysicalSolved",
  "quest20Solved",
  "graphSpanningTreeUnlocked",
  "saltDiscovered",
  "quest21Discovered",
  "quest21PhysicalSolved",
  "quest21Solved",
  "graphDijkstraUnlocked",
  "quest22Discovered",
  "quest22PhysicalSolved",
  "quest22Solved",
  "graphBellmanFordUnlocked",
  "quest23Discovered",
  "quest23PhysicalSolved",
  "quest23Solved",
  "graphFloydWarshallUnlocked",
];

export const DEFAULT_SETTINGS = {
  masterVolume: 70,
  musicVolume: 70,
  sfxVolume: 70,
};

export const SaveManager = {
  /**
   * Save game progression and world state.
   * Flags a scene doesn't report keep their previously saved value, so saving in
   * one region never erases progress made in another.
   *
   * @param {Object} progressionState - High-level game progression flags
   * @param {Object} worldState - World data (scene key, player position)
   * @returns {Object} Result { success: boolean, error?: string, saveData?: Object }
   */
  saveGame(progressionState = {}, worldState = {}) {
    try {
      const merged = { ...this.loadGame()?.progression, ...progressionState };

      const saveData = {
        version: 1,
        savedAt: Date.now(),

        progression: {
          ...Object.fromEntries(PROGRESSION_FLAGS.map((flag) => [flag, !!merged[flag]])),
          quest1Data: merged.quest1Data || null,
          quest2Data: merged.quest2Data || null,
          quest3Data: merged.quest3Data || null,
          quest4Data: merged.quest4Data || null,
          quest5Data: merged.quest5Data || null,
          quest6Data: merged.quest6Data || null,
          quest7Data: merged.quest7Data || null,
          quest8Data: merged.quest8Data || null,
          quest9Data: merged.quest9Data || null,
          quest10Data: merged.quest10Data || null,
          quest11Data: merged.quest11Data || null,
          quest12Data: merged.quest12Data || null,
          quest13Data: merged.quest13Data || null,
          quest14Data: merged.quest14Data || null,
          quest15Data: merged.quest15Data || null,
          quest16Data: merged.quest16Data || null,
          quest17Data: merged.quest17Data || null,
          quest18Data: merged.quest18Data || null,
          quest19Data: merged.quest19Data || null,
          quest20Data: merged.quest20Data || null,
          quest21Data: merged.quest21Data || null,
          quest22Data: merged.quest22Data || null,
          quest23Data: merged.quest23Data || null,
        },

        world: {
          scene: worldState.scene || "DungeonScene",
          player: {
            x: typeof worldState.player?.x === "number" && !isNaN(worldState.player.x) ? Math.round(worldState.player.x) : null,
            y: typeof worldState.player?.y === "number" && !isNaN(worldState.player.y) ? Math.round(worldState.player.y) : null,
          },
        },
      };

      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
      return { success: true, saveData };
    } catch (err) {
      console.error("[SaveManager] Error saving game to localStorage:", err);
      return { success: false, error: err.message };
    }
  },

  /**
   * Defensive load of saved game data.
   * Returns null if missing, corrupt, or incompatible.
   *
   * @returns {Object|null} Restored save data object or null
   */
  loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;

      const data = JSON.parse(raw);

      // Validate version & schema shape defensively
      if (
        !data ||
        typeof data !== "object" ||
        data.version !== 1 ||
        !data.progression ||
        typeof data.progression !== "object" ||
        !data.world ||
        typeof data.world !== "object"
      ) {
        console.warn("[SaveManager] Save data missing required fields or incompatible version:", data);
        return null;
      }

      return data;
    } catch (err) {
      console.error("[SaveManager] Error parsing save data from localStorage:", err);
      return null;
    }
  },

  /**
   * Check if a valid save file exists.
   *
   * @returns {boolean}
   */
  hasSave() {
    return this.loadGame() !== null;
  },

  /**
   * Delete saved game data.
   *
   * @returns {boolean}
   */
  deleteSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(DRAFTS_KEY);
      localStorage.removeItem(SOLUTIONS_KEY);
      return true;
    } catch (err) {
      console.error("[SaveManager] Error deleting save data:", err);
      return false;
    }
  },

  /**
   * Get metadata summary of the current save file.
   *
   * @returns {Object|null} { savedAt, scene, progression }
   */
  getSaveMetadata() {
    const data = this.loadGame();
    if (!data) return null;
    return {
      savedAt: data.savedAt,
      scene: data.world.scene,
      progression: data.progression,
    };
  },

  /**
   * Load unfinished code for a challenge.
   *
   * @param {string} challengeId
   * @returns {Object} Map of language id to source code
   */
  loadDrafts(challengeId) {
    try {
      return JSON.parse(localStorage.getItem(DRAFTS_KEY))?.[challengeId] || {};
    } catch {
      return {};
    }
  },

  /**
   * Keep unfinished code so closing the editor never loses it.
   *
   * @param {string} challengeId
   * @param {Object} drafts - Map of language id to source code
   */
  saveDrafts(challengeId, drafts) {
    try {
      const all = JSON.parse(localStorage.getItem(DRAFTS_KEY)) || {};
      localStorage.setItem(DRAFTS_KEY, JSON.stringify({ ...all, [challengeId]: drafts }));
    } catch (err) {
      console.error("[SaveManager] Error saving code drafts:", err);
    }
  },

  /**
   * Load the player's own passing solutions, for the Ancient Codex.
   *
   * @returns {Object} Map of challenge id to { language, code }
   */
  loadSolutions() {
    try {
      return JSON.parse(localStorage.getItem(SOLUTIONS_KEY)) || {};
    } catch {
      return {};
    }
  },

  /** Record the code that passed a trial. The latest pass wins. */
  saveSolution(challengeId, language, code) {
    try {
      const all = this.loadSolutions();
      all[challengeId] = { language, code };
      localStorage.setItem(SOLUTIONS_KEY, JSON.stringify(all));
    } catch (err) {
      console.error("[SaveManager] Error saving solution:", err);
    }
  },

  /**
   * Save application/audio settings separately from game save.
   *
   * @param {Object} settings
   */
  saveSettings(settings) {
    try {
      const merged = { ...DEFAULT_SETTINGS, ...settings };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    } catch (err) {
      console.error("[SaveManager] Error saving settings:", err);
    }
  },

  /**
   * Load application/audio settings.
   *
   * @returns {Object} { masterVolume, musicVolume, sfxVolume }
   */
  loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  },
};
