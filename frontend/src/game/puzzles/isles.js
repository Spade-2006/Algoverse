/**
 * Small islands and the bridges between them, for the puzzles of the Paper Isles.
 *
 * They lie on a grid of 6 by 3, a bridge joins only close neighbours, and no two bridges
 * cross. A lake can be in several pieces, with no bridge between them.
 */

const COLUMNS = 6;
const ROWS = 3;
export const NAMES = ["Mill", "Elm", "Duck", "Hook", "Bell", "Moss", "Fig", "Rope", "Salt", "Pea", "Crab", "Tin", "Hen", "Owl"];

export const random = (n) => Math.floor(Math.random() * n);
export const pickOne = (list) => list[random(list.length)];
const areClose = ([x1, y1], [x2, y2]) => Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2)) === 1;

export function shuffle(list) {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

/** Whether two bridges between neighbouring cells would cross in the middle. */
function areCrossing(cells, [a, b], [c, d]) {
  const middle = (i, j) => `${cells[i][0] + cells[j][0]},${cells[i][1] + cells[j][1]}`;
  return middle(a, b) === middle(c, d);
}

/**
 * Grows a group of joined islands on free cells, and adds their bridges. Returns false if it gets stuck.
 * If `isEven` is true, every circle has an even number of islands. If it is false, at least one is odd.
 */
function growPiece({ count, extra, isEven }, cells, bridges, free) {
  const first = cells.length;
  const sides = { [first]: true }; // the two ends of a bridge are on different sides, until a circle is closed
  cells.push(free.splice(random(free.length), 1)[0]);
  const addBridge = (bridge) => {
    if (bridges.some((other) => areCrossing(cells, bridge, other))) return false;
    bridges.push(bridge);
    return true;
  };
  for (let tries = 0; cells.length < first + count; tries++) {
    if (tries > 60) return false;
    const from = first + random(cells.length - first);
    const next = shuffle(free).find((cell) => areClose(cell, cells[from]));
    if (!next) continue;
    cells.push(next);
    if (addBridge([from, cells.length - 1])) {
      free.splice(free.indexOf(next), 1);
      sides[cells.length - 1] = !sides[from];
    } else cells.pop();
  }
  let spare = [];
  for (let a = first; a < cells.length; a++) {
    for (let b = a + 1; b < cells.length; b++) if (areClose(cells[a], cells[b])) spare.push([a, b]);
  }
  spare = shuffle(spare);
  const isOdd = ([a, b]) => sides[a] === sides[b];
  if (isEven === true) spare = spare.filter((bridge) => !isOdd(bridge));
  if (isEven === false) spare.unshift(...spare.filter(isOdd).slice(0, 1));
  let added = 0;
  for (const bridge of new Set(spare)) if (added < extra && addBridge(bridge)) added++;
  return added === extra;
}

/** A random lake. Each piece has `count` islands, and `extra` bridges that close a circle (see growPiece). */
export function growLake(pieces) {
  for (;;) {
    const cells = [];
    const bridges = [];
    const free = Array.from({ length: COLUMNS * ROWS }, (_, i) => [i % COLUMNS, Math.floor(i / COLUMNS)]);
    if (pieces.every((piece) => growPiece(piece, cells, bridges, free))) return { cells, bridges };
  }
}

/** Gives each cell a name, and its neighbours from left to right. */
export function nameIsles({ cells, bridges }, names = NAMES) {
  const mixed = shuffle(names);
  return cells.map(([column, row], i) => ({
    column, row, name: mixed[i],
    neighbours: bridges
      .filter((bridge) => bridge.includes(i))
      .map(([a, b]) => (a === i ? b : a))
      .sort((a, b) => cells[a][0] - cells[b][0] || cells[a][1] - cells[b][1]),
  }));
}

/** The neighbour to look at next: -1 for left, 1 for right. `from` may be null. */
export function nextNeighbour({ neighbours }, from, step) {
  const place = neighbours.indexOf(from);
  if (place < 0) return step > 0 ? neighbours[0] : neighbours.at(-1);
  return neighbours[(place + step + neighbours.length) % neighbours.length];
}
