/**
 * Rules for the Crimson Mist Corridor (Plains of Origins, Quest 2).
 *
 * Nine slabs of mist, and a ward that covers three neighbours. The ward only
 * moves right, one slab at a time, and a slab it leaves goes dark again. The
 * player keeps the running total, and plants a single lantern at the calmest
 * stretch so far: best = min(best, total). They cross where the lantern stands.
 *
 * The first crossing shows which number leaves; on the second it has to be
 * remembered.
 */

export const SLAB_COUNT = 9;
export const WARD_SIZE = 3;
export const CROSSING_COUNT = 2;
export const WARD_STRENGTH = 2; // wrong totals it takes to break the ward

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
    total: null,     // last total the player got right
    lantern: null,   // start of the stretch where the lantern stands
    strength: WARD_STRENGTH,
    phase: "total",  // "total" | "decide" | "crossed" | "broken"
    mistake: null,
  };
}

/** Works out which step of the slide went wrong. */
function diagnose({ mist, start, total }, answer) {
  if (start === 0) return "first";
  const leaving = mist[start - 1];
  const entering = mist[start + WARD_SIZE - 1];
  if (answer === total + entering) return "kept-leaving";
  if (answer === total - leaving) return "ignored-entering";
  if (answer === total) return "unchanged";
  if (answer === total + leaving - entering) return "reversed";
  return "arithmetic";
}

export function submitTotal(state, answer) {
  if (state.phase !== "total") return state;

  if (answer === stretchTotal(state.mist, state.start)) {
    // The first stretch is the calmest by default: nothing else has been seen
    const lantern = state.start === 0 ? 0 : state.lantern;
    return { ...state, total: answer, lantern, phase: "decide", mistake: null };
  }

  const strength = state.strength - 1;
  return {
    ...state,
    strength,
    mistake: diagnose(state, answer),
    phase: strength === 0 ? "broken" : "total",
  };
}

export function plantLantern(state) {
  return state.phase === "decide" ? { ...state, lantern: state.start } : state;
}

export const isLastStretch = (state) => state.start === LAST_START;

export function slideWard(state) {
  if (state.phase !== "decide" || isLastStretch(state)) return state;
  return { ...state, start: state.start + 1, phase: "total" };
}

/** Only possible once the whole corridor has been measured. */
export function cross(state) {
  if (state.phase !== "decide" || !isLastStretch(state)) return state;
  const isCalmest = state.lantern === calmestStart(state.mist);
  return { ...state, phase: isCalmest ? "crossed" : "broken", mistake: isCalmest ? null : "lantern" };
}

export function explainMistake({ mistake, mist, start, total, lantern }) {
  const leaving = mist[start - 1];
  const entering = mist[start + WARD_SIZE - 1];

  switch (mistake) {
    case "first":
      return "Three slabs lie under the ward. Add all three. You will only have to do that once.";
    case "kept-leaving":
      return "You welcomed the new slab. You forgot to say goodbye to the old one.";
    case "ignored-entering":
      return "You let one slab go. Another took its place. It did not come weightless.";
    case "unchanged":
      return `The ward moved. You still say ${total}. Did nothing leave? Did nothing arrive?`;
    case "reversed":
      return "Backwards. What leaves is taken away. What arrives is added.";
    case "lantern":
      return `Your lantern stands on ${stretchTotal(mist, lantern)}. You measured ${Math.min(...allTotals(mist))} with your own hands, and walked past it.`;
    default:
      return `${leaving} left. ${entering} arrived. Nothing else changed. Count again.`;
  }
}
