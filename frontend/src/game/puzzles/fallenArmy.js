/**
 * Rules for the Fallen Army (Plains of Origins, Quest 5).
 *
 * A rank is a row of soldiers, some of whom weaken the line they stand in. The
 * player walks past once. At each soldier they keep their line or start a new
 * one, then leave the banner where it is or plant it on the line they have. The
 * banner must end on the strongest unbroken line.
 *
 * The first rank adds up for the player. The second hides everything but the
 * soldier in front of them, so they must carry two numbers: this line, and the
 * best one. In the last, every soldier is a weakness, and someone must still be
 * chosen.
 */
import { neverTwice } from "./fresh.js";

const RANKS = [
  { soldiers: 7, isHidden: false },
  { soldiers: 9, isHidden: true },
  { soldiers: 5, isHidden: true, isAllWeak: true },
];
export const RANK_COUNT = RANKS.length;

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomStrength = () => randomInt(1, 9) * (Math.random() < 0.5 ? -1 : 1);

/** Every unbroken line with the greatest strength, as { start, end, strength }. */
export function strongestLines(strengths) {
  let best = [];
  strengths.forEach((_, start) => {
    let strength = 0;
    for (let end = start; end < strengths.length; end++) {
      strength += strengths[end];
      if (best.length === 0 || strength > best[0].strength) best = [];
      if (best.length === 0 || strength === best[0].strength) best.push({ start, end, strength });
    }
  });
  return best;
}

/** Whether no shortcut finds the answer: see the tests for the ones ruled out. */
function isFair(strengths, isAllWeak) {
  const lines = strongestLines(strengths);
  const [{ start, end }] = lines;
  const last = strengths.length - 1;
  if (lines.length > 1 || start === 0 || end === last) return false;
  if (isAllWeak) return true;

  const hasWeakSoldier = strengths.slice(start, end + 1).some((s) => s < 0);
  const growsLater = strengths.slice(end + 1).some((s) => s > 0);
  return hasWeakSoldier && growsLater;
}

export const createRank = neverTwice((rank) => {
  const { soldiers, isHidden, isAllWeak = false } = RANKS[rank];
  let strengths;
  do {
    strengths = Array.from({ length: soldiers }, () => (isAllWeak ? -randomInt(1, 9) : randomStrength()));
  } while (!isFair(strengths, isAllWeak));

  return {
    rank,
    strengths,
    isHidden,
    index: 0,            // the soldier the player is standing at
    lineStart: 0,
    line: strengths[0],  // strength of the player's line, which ends at `index`
    banner: null,        // { start, end, strength }
    phase: "banner",     // "choose" | "banner" | "held" | "lost"
    slip: null,          // the first wrong step: { kind, index, line, banner }
  };
});

const withSlip = (state, kind) =>
  state.slip ?? { kind, index: state.index, line: state.line, banner: state.banner?.strength };

/** Keeps the line and adds this soldier to it, or starts a new line with them. */
export function chooseLine(state, isKept) {
  if (state.phase !== "choose") return state;
  const { line, index, strengths, lineStart } = state;
  let { slip } = state;
  if (isKept && line < 0) slip = withSlip(state, "dragged");
  if (!isKept && line > 0) slip = withSlip(state, "dropped");

  return {
    ...state,
    slip,
    lineStart: isKept ? lineStart : index,
    line: (isKept ? line : 0) + strengths[index],
    phase: "banner",
  };
}

/** Plants the banner on this line, or leaves it, and moves to the next soldier. */
export function marchOn(state, isPlanting) {
  if (state.phase !== "banner") return state;
  const { line, index, strengths, lineStart } = state;
  const best = state.banner?.strength ?? -Infinity;
  let { slip } = state;
  if (isPlanting && line < best) slip = withSlip(state, "lowered");
  if (!isPlanting && line > best) slip = withSlip(state, "missed");

  const banner = isPlanting ? { start: lineStart, end: index, strength: line } : state.banner;
  if (index < strengths.length - 1) return { ...state, slip, banner, index: index + 1, phase: "choose" };

  // Only the result counts: a slip that did no harm is forgiven
  const isHeld = banner?.strength === strongestLines(strengths)[0].strength;
  return { ...state, slip, banner, phase: isHeld ? "held" : "lost" };
}

export function explainMistake({ slip, banner, strengths }) {
  if (!banner) return "You planted the banner nowhere. A line of no one is very peaceful, but it does not hold back mist.";

  const soldier = slip.index + 1;
  switch (slip.kind) {
    case "dragged":
      return `Before soldier ${soldier}, your line stood at ${slip.line}, and you kept it. Soldier ${soldier} had ${strengths[slip.index]}, and was better off without you.`;
    case "dropped":
      return `Before soldier ${soldier}, your line stood at ${slip.line}, and you sent it home. That was still help. One does not turn down help.`;
    case "lowered":
      return `You moved the banner from a line of ${slip.banner} to a line of ${slip.line}. The banner was embarrassed.`;
    default:
      return `At soldier ${soldier} your line stood at ${slip.line}, the best you had seen, and the banner stayed put. It cannot move itself. I have watched it try.`;
  }
}
