/**
 * Rules for the Crimson Mist Corridor (Plains of Origins, Quest 2).
 *
 * Nine slabs of mist, and a ward that covers three neighbours. The ward only
 * moves right, one slab at a time, and a slab it leaves goes dark again. The
 * ward adds what arrives by itself, but the player has to tell it what left. They
 * plant a single lantern at the calmest stretch so far: best = min(best, total),
 * and cross where the lantern stands.
 *
 * The first crossing shows which number leaves; on the second it has to be
 * remembered.
 */

export const SLAB_COUNT = 9;
export const WARD_SIZE = 3;
export const CROSSING_COUNT = 2;
export const WARD_STRENGTH = 2; // wrong numbers it takes to break the ward

const LAST_START = SLAB_COUNT - WARD_SIZE;

const randomMist = () => Math.floor(Math.random() * 9) + 1;

export function stretchTotal(mist, start) {
  return mist.slice(start, start + WARD_SIZE).reduce((sum, value) => sum + value, 0);
}

/** Totals of every stretch the ward can cover. */
export function allTotals(mist) {
  return Array.from({ length: LAST_START + 1 }, (_, start) => stretchTotal(mist, start));
}

export function calmestStart(mist) {
  const totals = allTotals(mist);
  return totals.indexOf(Math.min(...totals));
}

/** Every slide must change the total, or doing nothing would be a right answer. */
function isFair(mist) {
  const totals = allTotals(mist);
  const least = Math.min(...totals);
  const improvements = totals.filter((t, i) => i > 0 && t < Math.min(...totals.slice(0, i))).length;
  return totals.filter((t) => t === least).length === 1
    && improvements >= 2
    && totals.every((t, i) => i === 0 || t !== totals[i - 1]);
}

export function createCrossing(crossing = 0) {
  let mist;
  do {
    mist = Array.from({ length: SLAB_COUNT }, randomMist);
  } while (!isFair(mist));

  return {
    crossing,
    mist,
    start: 0,        // first slab under the ward
    total: stretchTotal(mist, 0), // of the last stretch that was measured
    lantern: 0,      // start of the stretch where the lantern stands: at first, all that was seen
    strength: WARD_STRENGTH,
    phase: "decide", // "decide" | "leaving" | "crossed" | "broken"
    mistake: null,
  };
}

/** Tells the ward which number has just left it. */
export function letGo(state, number) {
  const { phase, mist, start, total } = state;
  if (phase !== "leaving") return state;

  const leaving = mist[start - 1];
  const entering = mist[start + WARD_SIZE - 1];
  if (number === leaving) return { ...state, total: total - leaving + entering, phase: "decide", mistake: null };

  const strength = state.strength - 1;
  const staying = mist.slice(start, start + WARD_SIZE - 1);
  let mistake = "forgotten";
  if (number === entering) mistake = "arrived";
  else if (staying.includes(number)) mistake = "stayed";
  return { ...state, strength, mistake, phase: strength === 0 ? "broken" : "leaving" };
}

export function plantLantern(state) {
  return state.phase === "decide" ? { ...state, lantern: state.start } : state;
}

export const isLastStretch = (state) => state.start === LAST_START;

export function slideWard(state) {
  if (state.phase !== "decide" || isLastStretch(state)) return state;
  return { ...state, start: state.start + 1, phase: "leaving" };
}

/** Only possible once the whole corridor has been measured. */
export function cross(state) {
  if (state.phase !== "decide" || !isLastStretch(state)) return state;
  const isCalmest = state.lantern === calmestStart(state.mist);
  return { ...state, phase: isCalmest ? "crossed" : "broken", mistake: isCalmest ? null : "lantern" };
}

export function explainMistake({ mistake, mist, start, lantern }) {
  switch (mistake) {
    case "arrived":
      return "That one has only just arrived. It would be rude to send it away already.";
    case "stayed":
      return "That one is still under the ward. It is the one behind it that left. They looked very alike in the fog.";
    case "lantern":
      return `Your lantern stands on ${stretchTotal(mist, lantern)}. The ward showed you ${Math.min(...allTotals(mist))}, and you walked past it.`;
    default:
      return `It was ${mist[start - 1]}. It waved as it left. You did not wave back.`;
  }
}
