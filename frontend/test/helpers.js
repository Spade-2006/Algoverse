/** Whether a round is over, won or lost. */
export const isOver = ({ phase }) => phase === "done" || phase === "lost";

/** Plays a round to its end. `move` takes a state and gives the next one. */
export function playRound(state, move) {
  let next = state;
  for (let moves = 0; moves < 2000 && !isOver(next); moves++) next = move(next);
  return next;
}
