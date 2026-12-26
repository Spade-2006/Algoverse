import { test } from "node:test";
import assert from "node:assert/strict";
import {
  STAGE_COUNT as TOLL_MAPS, cheapestOf, closeTown, createRoads, explainMistake as explainToll, goTo as goToTown, look as lookDownRoads, offerFor, priceOf as tollOf, write as writePrice,
} from "../src/game/puzzles/tollGates.js";
import {
  CIRCLE_PAYS, STAGE_COUNT as BOARDS, callCircle, circleIn, circlesThatPay, createRoads as createGenerousRoads, explainMistake as explainBoard, finish as finishBoard, goRound as goRoundAgain, isCheaper as isRoadCheaper, leave as leaveBoard, pricesOfTheGoat, write as writeBoard,
} from "../src/game/puzzles/generousRoad.js";
import {
  NO_NAME, STAGE_COUNT as WALLS, cheaperPairs, createTable, explainMistake as explainWall, finished, isCheaper as isPairCheaper, look as lookOnWall, openNext, partsOf, write as writeOnWall,
} from "../src/game/puzzles/tableOfTowns.js";
import { playRound } from "./helpers.js";
import {
  STAGE_COUNT as ROUNDS, createRounds, explainMistake as explainRound, firstTowns, giveUp, goBack, goOn, look as lookRound, oddTowns, roadsLeft, start as startRound, waysOn, wholeRound,
} from "../src/game/puzzles/lastRound.js";

// ─── The Table of Towns ─────────────────────────────────────────────────

const lookAtPair = (state, [row, column]) => ({ ...state, row, column });

/** Floyd-Warshall: writes down whatever is cheaper through the open town, then opens the next one. */
function fillWall(state) {
  const [pair] = cheaperPairs(state);
  return pair ? writeOnWall(lookAtPair(state, pair)) : openNext(state);
}

/** The lowest price from every town to every other, found by walking all the ways there are. */
function lowestOnWall({ table }) {
  return table.map((_, start) => {
    const lowest = table.map(() => null);
    const walk = (town, price, seen) => {
      if (lowest[town] === null || price < lowest[town]) lowest[town] = price;
      table[town].forEach((cost, next) => { if (cost !== null && !seen.includes(next)) walk(next, price + cost, [...seen, next]); });
    };
    walk(start, 0, [start]);
    return lowest;
  });
}

test("opening every town once gives the lowest price from everywhere to everywhere", () => {
  for (let run = 0; run < 300; run++) {
    const start = createTable(run % WALLS);
    const end = playRound(start, fillWall);
    assert.equal(end.phase, "done");
    assert.deepEqual(end.table, lowestOnWall(start));
    assert.ok(end.table.every((line, i) => line[i] === 0));
    assert.deepEqual({ ...finished(start), row: 0, column: 0 }, { ...end, row: 0, column: 0, written: [] });
  }
});

test("nobody can finish a wall by filling the gaps only, or by writing whatever there is", () => {
  const habits = {
    forgotten: (pairs, { table }) => pairs.filter(([row, column]) => table[row][column] === null),
    "not-cheaper": (pairs, state) => (pairs.length ? pairs : state.table.flatMap((line, row) => line.map((_, column) => [row, column]))
      .filter(([row, column]) => new Set([row, column, state.at]).size === 3 && partsOf(state, row, column) && !state.written.some(([a, b]) => a === row && b === column))),
  };
  for (let run = 0; run < 160; run++) {
    for (const [reason, choose] of Object.entries(habits)) {
      const end = playRound(createTable(run % WALLS), (state) => {
        const [pair] = choose(cheaperPairs(state), state);
        return pair ? writeOnWall(lookAtPair(state, pair)) : openNext(state);
      });
      assert.equal(end.slip?.reason, reason);
    }
  }
});

test("the prices to the town without a name were right all along, and no way leads out of it", () => {
  for (let run = 0; run < 100; run++) {
    const start = createTable(WALLS - 1);
    const last = start.isles.length - 1;
    assert.deepEqual(start.isles.flatMap(({ name }, i) => (name === NO_NAME ? [i] : [])), [last]);
    assert.ok(start.table[last].every((price, i) => (i === last ? price === 0 : price === null)));
    const end = playRound(start, fillWall);
    assert.deepEqual(end.table.map((line) => line[last]), start.table.map((line) => line[last]));
    assert.ok(start.table.every((line) => line[last] !== null));
    assert.deepEqual(end.written, [], "nothing gets cheaper through it");
  }
  for (let run = 0; run < 60; run++) assert.ok(createTable(run % (WALLS - 1)).isles.every(({ name }) => name !== NO_NAME));
});

test("every mistake on the wall ends the attempt, and the reason is true", () => {
  const seen = new Set();
  for (let run = 0; run < 1500; run++) {
    let state = createTable(run % WALLS);
    const pickAny = () => Math.floor(Math.random() * state.isles.length);
    while (state.phase === "looking") {
      const chance = Math.random();
      if (chance < 0.88) state = fillWall(state);
      else state = chance < 0.95 ? writeOnWall(lookAtPair(state, [pickAny(), pickAny()])) : openNext(state);
    }
    if (state.phase === "done") continue;
    const { row, column, at, slip, table } = state;
    assert.equal(slip.reason === "forgotten", isPairCheaper(state));
    const text = explainWall(state);
    assert.ok(!/undefined|null|NaN|____|- -|\+ -/.test(text), text);
    if (slip.reason === "forgotten") seen.add(table[row][column] === null ? "gap" : "dearer");
    else if (row === column) seen.add("itself");
    else if (row === at || column === at) seen.add("open town");
    else if (!partsOf(state, row, column)) seen.add("no way");
    else {
      const [there, onward] = partsOf(state, row, column);
      seen.add(there + onward === table[row][column] ? "same" : "worse");
      assert.ok(there + onward >= table[row][column]);
    }
  }
  assert.deepEqual([...seen].sort(), ["dearer", "gap", "itself", "no way", "open town", "same", "worse"]);
});

test("looking goes round the edge of the wall, and nothing moves once it is full", () => {
  const start = createTable(1);
  assert.deepEqual([lookOnWall(start, -1, 0).row, lookOnWall(lookOnWall(start, 0, -1), 0, -1).column], [4, 4]);
  const written = playRound({ ...start, written: [] }, (state) => (state.written.length ? { ...state, phase: "done" } : fillWall(state)));
  const again = { ...written, phase: "looking" };
  assert.equal(writeOnWall(again), again, "writing the same price twice changes nothing");
  const end = playRound(start, fillWall);
  for (const move of [writeOnWall, openNext, (state) => lookOnWall(state, 1, 0)]) assert.equal(move(end), end);
});

// ─── The Generous Road ──────────────────────────────────────────────────

const EVERY_BOARD_MOVE = [writeBoard, leaveBoard, goRoundAgain, finishBoard, callCircle];

/** Bellman-Ford: asks every road, and goes round again as long as something falls. */
function askEveryRoad(state) {
  if (state.phase === "asking") return isRoadCheaper(state) ? writeBoard(state) : leaveBoard(state);
  if (state.fell.length === 0) return finishBoard(state);
  return state.round < state.isles.length ? goRoundAgain(state) : callCircle(state);
}

/** The lowest price of every way to each town that visits no town twice, and what the best circle pays. */
function walkEveryWay({ isles, roads }) {
  const lowest = isles.map(() => Infinity);
  let circlePays = 0;
  const walk = (town, price, seen) => {
    if (seen[0] === 0) lowest[town] = Math.min(lowest[town], price);
    for (const road of roads.filter(({ from }) => from === town)) {
      if (road.to === seen[0]) circlePays = Math.max(circlePays, -(price + road.price));
      if (!seen.includes(road.to)) walk(road.to, price + road.price, [...seen, road.to]);
    }
  };
  isles.forEach((_, town) => walk(town, 0, [town]));
  return { lowest, circlePays };
}

test("going round until nothing falls ends with the lowest prices, or finds the circle that pays", () => {
  for (let run = 0; run < 200; run++) {
    const start = createGenerousRoads(run % BOARDS);
    const { lowest, circlePays } = walkEveryWay(start);
    const end = playRound(start, askEveryRoad);
    assert.equal(end.phase, "done");
    if (start.stage < BOARDS - 1) {
      assert.equal(circlePays, 0);
      assert.equal(end.circle, null);
      assert.deepEqual(end.prices, lowest);
      assert.equal(end.way.length, start.isles.length - 1);
    } else {
      assert.equal(circlePays, CIRCLE_PAYS);
      const paid = end.way.map(([a, b]) => start.roads.find(({ from, to }) => from === a && to === b).price);
      assert.equal(paid.reduce((sum, price) => sum - price, 0), CIRCLE_PAYS, "the circle shown is the one that pays");
    }
  }
});

test("whichever circle is found first, it pays what the story says", () => {
  const road = (from, to, price) => ({ from, to, price });
  assert.deepEqual(circlesThatPay({ roads: [road(0, 1, 1), road(1, 2, -5), road(2, 1, 3), road(2, 3, 1), road(3, 1, -2)] }), [2, 6]);
  for (let run = 0; run < 300; run++) assert.deepEqual([...new Set(circlesThatPay(createGenerousRoads(BOARDS - 1)))], [CIRCLE_PAYS]);
});

test("the goat's list from the Toll Gates gives a wrong price on every board that can be finished", () => {
  for (let run = 0; run < 150; run++) {
    const start = createGenerousRoads(run % (BOARDS - 1));
    assert.notDeepEqual(pricesOfTheGoat(start), walkEveryWay(start).lowest);
    assert.ok(start.roads.some(({ price }) => price < 0));
  }
});

test("a circle can be called as soon as the prices prove it, and never before", () => {
  let early = 0;
  for (let run = 0; run < 120; run++) {
    let state = createGenerousRoads(BOARDS - 1);
    while (state.phase !== "done") {
      if (state.phase === "between") {
        const called = callCircle(state);
        assert.equal(called.phase, circleIn(state.cameFrom) ? "done" : "lost");
        if (called.phase === "done" && state.round < state.isles.length) early++;
        if (state.round < 3) assert.equal(called.slip.reason, "no-circle");
      }
      state = askEveryRoad(state);
    }
    assert.equal(state.round, state.isles.length);
  }
  assert.ok(early > 0);
});

test("every wrong answer on the Generous Road ends the attempt, and the reason is true", () => {
  const seen = new Set();
  for (let run = 0; run < 1500; run++) {
    let state = createGenerousRoads(run % BOARDS);
    while (state.phase !== "done" && state.phase !== "lost") {
      const chance = state.phase === "between" ? 0.5 : 0.97;
      state = Math.random() < chance ? askEveryRoad(state) : EVERY_BOARD_MOVE[Math.floor(Math.random() * EVERY_BOARD_MOVE.length)](state);
    }
    if (state.phase === "done") continue;
    const { reason } = state.slip;
    seen.add(reason);
    if (reason === "not-cheaper") assert.ok(!isRoadCheaper(state));
    if (reason === "missed") assert.ok(isRoadCheaper(state));
    if (reason === "quiet") assert.equal(state.fell.length, 0);
    if (reason === "not-finished") assert.ok(state.fell.length > 0);
    if (reason === "for-ever") assert.equal(state.stage, BOARDS - 1);
    if (reason === "no-circle") assert.equal(circleIn(state.cameFrom), null);
    const text = explainBoard(state);
    assert.ok(!/undefined|null|NaN|Infinity|- -|\+ -/.test(text), text);
  }
  assert.deepEqual([...seen].sort(), ["for-ever", "missed", "no-circle", "not-cheaper", "not-finished", "quiet"]);
});

test("a road is asked once a round, and nothing moves once a board is over", () => {
  const start = createGenerousRoads(0);
  for (const move of [goRoundAgain, finishBoard, callCircle]) assert.equal(move(start), start, "the round is not over yet");
  let state = start;
  for (let i = 0; i < start.roads.length; i++) state = askEveryRoad(state);
  assert.equal(state.phase, "between");
  for (const move of [writeBoard, leaveBoard]) assert.equal(move(state), state);
  const end = playRound(state, askEveryRoad);
  EVERY_BOARD_MOVE.forEach((move) => assert.equal(move(end), end));
});

// ─── The Toll Gates ─────────────────────────────────────────────────────

const EVERY_TOLL_MOVE = [(s) => lookDownRoads(s, -1), (s) => lookDownRoads(s, 1), writePrice, closeTown, goToTown];
const withPicked = (state, picked) => ({ ...state, picked });

/** Dijkstra: writes down everything that got cheaper, then goes to the cheapest town on the list. */
function settleCheapest(state) {
  if (state.phase === "choosing") return goToTown(withPicked(state, cheapestOf(state)));
  const cheaper = state.isles[state.at].neighbours.find((town) => state.prices[town] === null || offerFor(state, town) < state.prices[town]);
  return cheaper === undefined ? closeTown(state) : writePrice(withPicked(state, cheaper));
}

/** The lowest price of every way to the goal, found by walking all of them. */
function lowestByTryingAll({ isles, roads, goal }) {
  let lowest = Infinity;
  const walk = (town, price, seen) => {
    if (town === goal) lowest = Math.min(lowest, price);
    else for (const next of isles[town].neighbours) if (!seen.includes(next)) walk(next, price + tollOf({ roads }, town, next), [...seen, next]);
  };
  walk(0, 0, [0]);
  return lowest;
}

test("the cheapest town on the list first always ends with the lowest price", () => {
  for (let run = 0; run < 240; run++) {
    const start = createRoads(run % TOLL_MAPS);
    const end = playRound(start, settleCheapest);
    assert.equal(end.phase, "done");
    assert.equal(end.prices[end.goal], lowestByTryingAll(start));
    assert.equal(end.way[0], end.goal);
    assert.equal(end.way.at(-1), 0);
    const paid = end.way.slice(1).reduce((sum, town, step) => sum + tollOf(end, town, end.way[step]), 0);
    assert.equal(paid, end.prices[end.goal], "the way back costs what the list says");
  }
});

test("on every map the fewest gates, the first price of the goal and never correcting a price are too dear", () => {
  for (let run = 0; run < 240; run++) {
    const start = createRoads(run % TOLL_MAPS);
    const lowest = lowestByTryingAll(start);
    let ring = [[0, 0]];
    while (!ring.some(([town]) => town === start.goal)) ring = ring.flatMap(([town, price]) => start.isles[town].neighbours.map((next) => [next, price + tollOf(start, town, next)]));
    assert.ok(Math.min(...ring.filter(([town]) => town === start.goal).map(([, price]) => price)) > lowest);

    const tooSoon = playRound(start, (s) => (s.phase === "choosing" && s.list.includes(s.goal) ? goToTown(withPicked(s, s.goal)) : settleCheapest(s)));
    assert.equal(tooSoon.slip.reason, "too-early");
    const stubborn = playRound(start, (s) => {
      if (s.phase === "choosing") return settleCheapest(s);
      const unknown = s.isles[s.at].neighbours.find((town) => s.prices[town] === null);
      return unknown === undefined ? closeTown(s) : writePrice(withPicked(s, unknown));
    });
    assert.equal(stubborn.slip.reason, "forgotten");
  }
});

test("a road that costs nothing is only on the last map", () => {
  for (let run = 0; run < 120; run++) {
    const { stage, roads, isFoggy } = createRoads(run % TOLL_MAPS);
    assert.equal(roads.filter(({ price }) => price === 0).length, stage === TOLL_MAPS - 1 ? 1 : 0);
    assert.equal(isFoggy, stage >= 2);
  }
});

test("a wrong price or a wrong town ends the attempt, and the reason is true", () => {
  const seen = new Set();
  for (let run = 0; run < 400; run++) {
    let state = createRoads(run % TOLL_MAPS);
    while (state.phase !== "done" && state.phase !== "lost") {
      // Hardly anybody goes to a dearer town by chance, so one run in ten does it on purpose
      const dearer = run % 10 === 3 && state.phase === "choosing" ? state.list.find((town) => state.prices[town] > state.prices[cheapestOf(state)]) : undefined;
      if (dearer !== undefined) state = goToTown(withPicked(state, dearer));
      else state = Math.random() < 0.8 ? settleCheapest(state) : EVERY_TOLL_MOVE[Math.floor(Math.random() * EVERY_TOLL_MOVE.length)](state);
    }
    if (state.phase === "done") continue;
    const { reason, town } = state.slip;
    seen.add(reason);
    if (reason === "not-cheaper") assert.ok(offerFor(state, town) >= state.prices[town]);
    else if (reason === "forgotten") assert.ok(state.prices[town] === null || offerFor(state, town) < state.prices[town]);
    else assert.ok(state.prices[town] > state.prices[cheapestOf(state)]);
    const text = explainToll(state);
    assert.ok(text.includes(state.isles[town].name) || town === state.goal);
    assert.ok(!/undefined|null|NaN/.test(text), text);
  }
  assert.deepEqual([...seen].sort(), ["forgotten", "not-cheaper", "too-early"]);
});

test("writing the same price twice changes nothing, and nothing moves once a map is over", () => {
  const start = createRoads(0);
  const town = start.isles[0].neighbours[0];
  const written = writePrice(withPicked(start, town));
  assert.equal(writePrice(written), written);
  assert.equal(goToTown(written), written, "the goat waits until the town is closed");
  const end = playRound(start, settleCheapest);
  EVERY_TOLL_MOVE.forEach((move) => assert.equal(move(end), end));
});

// ─── The Last Round ────────────────────────────────────────────────────────
const pickAny = (list) => list[Math.floor(Math.random() * list.length)];

/** The method: count, begin at the right town, take any open road, and go back only when stuck. */
function walkOn(state) {
  if (state.phase === "choosing") return oddTowns(state).length > 2 ? giveUp(state) : startRound(withPicked(state, pickAny(firstTowns(state))));
  const ways = waysOn(state, state.at);
  return ways.length === 0 ? goBack(state) : goOn(withPicked(state, pickAny(ways)));
}

test("whoever counts first walks every road once, and ends at the last door", () => {
  for (let run = 0; run < 240; run++) {
    const begin = createRounds(run % ROUNDS);
    const end = playRound(begin, walkOn);
    assert.equal(end.phase, "done");
    if (end.isImpossible) {
      assert.equal(oddTowns(begin).length, 4);
      continue;
    }
    const round = wholeRound(end);
    const name = (a, b) => [a, b].sort().join();
    assert.deepEqual(round.slice(1).map((town, i) => name(round[i], town)).sort(), begin.roads.map(([a, b]) => name(a, b)).sort());
    if (begin.lastDoor !== null) assert.equal(round.at(-1), begin.lastDoor);
  }
});

test("walking until you are stuck is not enough, and only one of the rounds is impossible", () => {
  for (let stage = 0; stage < ROUNDS; stage++) {
    let [stuck, walks] = [0, 0];
    for (let run = 0; run < 60; run++) {
      const begin = createRounds(stage);
      assert.equal(oddTowns(begin).length, [0, 2, 4, 2][stage]);
      assert.equal(begin.isFoggy, stage === 3);
      if (stage === 2) {
        begin.isles.forEach((_, town) => assert.equal(startRound(withPicked(begin, town)).phase, "lost"));
        continue;
      }
      assert.equal(giveUp(begin).phase, "lost");
      let walk = walkOn(begin);
      while (walk.phase === "walking" && waysOn(walk, walk.at).length > 0) walk = walkOn(walk);
      walks++;
      if (walk.phase !== "done") stuck++;
    }
    if (stage !== 2) assert.ok(stuck / walks > 0.15, `${stage}: ${stuck} of ${walks}`);
  }
});

test("every mistake on the last round is explained, and the reason is true", () => {
  const seen = new Set();
  for (let run = 0; run < 400; run++) {
    let state = createRounds(run % ROUNDS);
    // Hardly anybody picks the last door by chance, so one run in ten does it on purpose
    if (state.lastDoor !== null && run % 10 === 3) state = startRound(withPicked(state, state.lastDoor));
    while (state.phase === "choosing" || state.phase === "walking") {
      const move = Math.random();
      if (move < 0.6) state = walkOn(state);
      else if (state.phase === "choosing") state = Math.random() < 0.3 ? giveUp(state) : startRound(withPicked(state, pickAny(state.isles.map((_, i) => i))));
      else state = move < 0.9 ? lookRound(state, pickAny([-1, 1])) : goBack(state);
    }
    if (state.phase === "done") continue;
    const { reason, town } = state.slip;
    seen.add(reason);
    if (reason === "road-left") assert.ok(waysOn(state, town).length > 0);
    if (reason === "even-start") assert.ok(!oddTowns(state).includes(town));
    if (reason === "last-door-first") assert.equal(town, state.lastDoor);
    if (reason === "nobody-can") assert.ok(oddTowns(state).length > 2);
    if (reason === "somebody-can") assert.ok(oddTowns(state).length <= 2);
    const text = explainRound(state);
    assert.ok(!/undefined|null|NaN|\? | {2}/.test(text), text);
  }
  assert.deepEqual([...seen].sort(), ["even-start", "last-door-first", "nobody-can", "road-left", "somebody-can"]);
});

test("nothing moves once the last round is over", () => {
  const end = playRound(createRounds(1), walkOn);
  assert.equal(roadsLeft(end), 0);
  [startRound, giveUp, goOn, goBack, (s) => lookRound(s, 1)].forEach((move) => assert.equal(move(end), end));
});
