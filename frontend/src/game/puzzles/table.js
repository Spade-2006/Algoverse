/**
 * Rules shared by the puzzles of the Long Water: a table is filled in one place at a time.
 *
 * The value of a place comes from places that are filled in already. The hero says from which.
 * That is right if no other choice gives a better value, so with two equal ones either will do.
 * Where there is only one way, it is written down without asking.
 *
 * A puzzle gives a plan: `places` in the order they are filled in, `optionsOf(state, place)` with
 * a list of { key, value, from }, and `isMost` if a larger value is better. `value` may be Infinity
 * for "it can't be done".
 */
const bestOf = (state, options) => {
  const values = options.map(({ value }) => value);
  return state.isMost ? Math.max(...values) : Math.min(...values);
};

/** The place that is filled in next. */
export const placeNow = ({ places, turn }) => places[turn];

/** From where the value of a place can come. By default the one that is filled in next. */
export const optionsAt = (state, place = placeNow(state)) => state.optionsOf(state, place);

function write(state, place, { key, value, from }) {
  const turn = state.turn + 1;
  return {
    ...state,
    values: { ...state.values, [place]: value },
    origins: { ...state.origins, [place]: { key, from } },
    turn,
    phase: turn === state.places.length ? "done" : "filling",
  };
}

/** Writes down every place for which there is only one way, until the hero is needed. */
function settle(state) {
  let next = state;
  while (next.phase === "filling") {
    const options = optionsAt(next);
    if (options.length > 1) return next;
    next = write(next, placeNow(next), options[0]);
  }
  return next;
}

export const beginTable = (plan, { given = {}, ...own }) => settle({
  ...own,
  ...plan,
  values: given,  // what is known for each place
  origins: {},    // where it came from: { key, from }
  turn: 0,
  phase: "filling",
  slip: null,
});

/** Says where the value of the next place comes from. */
export function choose(state, key) {
  if (state.phase !== "filling") return state;
  const options = optionsAt(state);
  const chosen = options.find((option) => option.key === key);
  if (!chosen) return state;
  const best = bestOf(state, options);
  if (chosen.value === best) return settle(write(state, placeNow(state), chosen));
  return { ...state, phase: "lost", slip: { reason: "not-best", place: placeNow(state), chosen, best: options.find(({ value }) => value === best) } };
}

/** From one place back to where everything began. */
export function wayBack({ origins }, place) {
  const way = [place];
  while (origins[way.at(-1)]?.from != null) way.push(origins[way.at(-1)].from);
  return way;
}

/** Plays a table to its end without a mistake. */
export function solveTable(start) {
  let state = start;
  while (state.phase === "filling") {
    const options = optionsAt(state);
    state = choose(state, options.find(({ value }) => value === bestOf(state, options)).key);
  }
  return state;
}
