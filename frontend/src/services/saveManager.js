/**
 * Centralized Save & Settings Manager for AlgoVerse.
 * Encapsulates versioned localStorage operations, defensive loading,
 * metadata extraction, and application settings persistence.
 */

const SAVE_KEY = "algoverse_save_v1";
const SETTINGS_KEY = "algoverse_settings_v1";
const DRAFTS_KEY = "algoverse_code_drafts_v1";
const SOLUTIONS_KEY = "algoverse_solutions_v1";
const ANSWERS_KEY = "algoverse_answers_v1";

// Quest 1 of the code is Quest 2 of the story, because the Dungeon came first
const QUESTS = Array.from({ length: 29 }, (_, i) => i + 1);

// Every progression flag that is persisted. A flag missing here is lost on reload.
const PROGRESSION_FLAGS = [
  ...QUESTS.flatMap((n) => [`quest${n}Discovered`, `quest${n}PhysicalSolved`, `quest${n}Solved`]),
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
  "twoPointersUnlocked",
  "slidingWindowUnlocked",
  "prefixSumUnlocked",
  "answerSearchUnlocked",
  "kadaneUnlocked",
  "templeDiscovered",
  "linkedListUnlocked",
  "fastSlowUnlocked",
  "stackUnlocked",
  "queueUnlocked",
  "monotonicStackUnlocked",
  "arborDiscovered",
  "depthFirstUnlocked",
  "breadthFirstUnlocked",
  "searchTreeUnlocked",
  "commonAncestorUnlocked",
  "heapUnlocked",
  "islesDiscovered",
  "graphBreadthFirstUnlocked",
  "graphTwoColoursUnlocked",
  "graphOrderUnlocked",
  "graphUnionFindUnlocked",
  "graphSpanningTreeUnlocked",
  "saltDiscovered",
  "graphDijkstraUnlocked",
  "graphBellmanFordUnlocked",
  "graphFloydWarshallUnlocked",
  "graphHierholzerUnlocked",
  "longWaterDiscovered",
  "stepTableUnlocked",
  "fewestCoinsUnlocked",
  "knapsackUnlocked",
  "commonSubsequenceUnlocked",
  "editDistanceUnlocked",
  "chapterEnded",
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
          ...Object.fromEntries(QUESTS.map((n) => [`quest${n}Data`, merged[`quest${n}Data`] || null])),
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
      localStorage.removeItem(ANSWERS_KEY);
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
   * What the player let the Hero say.
   *
   * @returns {Object} Map of choice name to the number of the answer, from 0
   */
  loadAnswers() {
    try {
      return JSON.parse(localStorage.getItem(ANSWERS_KEY)) || {};
    } catch {
      return {};
    }
  },

  saveAnswer(choice, picked) {
    try {
      localStorage.setItem(ANSWERS_KEY, JSON.stringify({ ...this.loadAnswers(), [choice]: picked }));
    } catch (err) {
      console.error("[SaveManager] Error saving an answer:", err);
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
