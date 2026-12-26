const MOST_TRIES = 100; // in case there is only one puzzle after all

/**
 * A round that was lost starts over with another puzzle, or its answers could be learned by heart.
 * This keeps the same puzzle from coming up twice in a row, where there are few to choose from.
 */
export function neverTwice(create) {
  let last = "";
  return (stage = 0) => {
    let state;
    let puzzle;
    let tries = 0;
    do {
      state = create(stage);
      puzzle = JSON.stringify(state);
    } while (puzzle === last && ++tries < MOST_TRIES);
    last = puzzle;
    return state;
  };
}
