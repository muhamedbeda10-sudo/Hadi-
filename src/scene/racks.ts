/**
 * Storage systems: coils run through a roll former and come out as uprights, two and two. A crane stands them up,
 * beams jump on, pallets follow, the rack turns once and rides out while the next uprights come.
 */
import { type Put, scene, type Stuff } from "./engine";
import { belt, crane, evenly, machine, ON_BELT, plinth, wheel } from "./kit";
import { box, folded, joined, many, type Shape, turned } from "./shapes";
import { grow, move, type Place, roll, settle, soft, span, tip, turn } from "./sums";

const ROUND = 12.4,
  /** How far one pair of beams, and one pallet, stands behind the other on its belt. */
  BEAM_GAP = 0.98,
  LOAD_GAP = 1.47,
  /** An upright: how high, in how many pieces it leaves the press, how far the two of a frame stand apart. */
  HIGH = 4.2,
  PIECES = 6,
  PIECE = HIGH / PIECES,
  DEEP = 0.55,
  /** Where the press ends and an upright begins. */
  EXIT = -8,
  /** Where the three frames of a rack stand, and its floors. */
  FRAMES = [2.9, 0, -2.9],
  FLOORS = [0.55, 1.8, 3.05],
  QUARTER = Math.PI / 2;

/** The section of an upright, folded so far: 0 is flat sheet, 1 is done. Its face stays at one height. */
const section = (k: number): [number, number][] => {
  const a = k * QUARTER,
    [across, down] = [0.16 + 0.28 * Math.cos(a), 0.28 - 0.28 * Math.sin(a)];
  return [
    [-across - 0.09, down],
    [-across, down],
    [-0.16, 0.28],
    [0.16, 0.28],
    [across, down],
    [across + 0.09, down],
  ];
};
/** Where the stands of the roll former are. */
const STAND_AT = [0, 1, 2, 3, 4, 5].map((i) => i - 15.2),
  /** Between two stands the sheet is folded one step further. */
  SHEET = joined(STAND_AT.map((x, i) => [folded(section(i / 5), 0.035, 1.02), move(x, 0, 0)] as const)),
  ENTERS = folded(section(0), 0.035, 2.2),
  UPRIGHT = folded(section(1), 0.035, PIECE),
  SLOTS = many(
    box(0.13, 0.02, 0.07, 0),
    [0.13, 0.36, 0.59].flatMap((x) => [-0.08, 0.08].map((z) => move(x, 0.295, z))),
  ),
  WHOLE = many(
    UPRIGHT,
    [...Array(PIECES).keys()].map((i) => move(i * PIECE, 0, 0)),
  ),
  WHOLE_SLOTS = many(
    SLOTS,
    [...Array(PIECES).keys()].map((i) => move(i * PIECE, 0, 0)),
  ),
  /** Lying like the uprights: bars across and between them. */
  BRACE = joined([
    ...[0.3, 1.5, 2.7, 3.9].map((x) => [box(0.07, 0.07, 2 * DEEP, 0), move(x, 0.14, 0)] as const),
    ...[0.9, 2.1, 3.3].map(
      (x, i) =>
        [box(Math.hypot(1.2, 2 * DEEP - 0.1), 0.06, 0.06, 0), move(x, 0.14, 0), turn((i % 2 ? 1 : -1) * 0.7)] as const,
    ),
  ]),
  FEET = many(box(0.5, 0.06, 0.5, 0), [move(0, 0.03, -DEEP), move(0, 0.03, DEEP)]),
  /** The two beams of a floor, with the plates that hook into the uprights. */
  BEAMS = joined(
    [-DEEP, DEEP].flatMap((z) => [
      [box(2.56, 0.26, 0.12, 0), move(0, 0, z)] as const,
      ...[-1.28, 1.28].map((x) => [box(0.05, 0.44, 0.22, 0), move(x, 0.02, z)] as const),
    ]),
  ),
  PALLETS = joined(
    [-0.62, 0.62].flatMap((x) => [
      [box(1.1, 0.05, 1.2, 0), move(x, 0.16, 0)] as const,
      ...[-0.5, 0, 0.5].map((z) => [box(1.1, 0.12, 0.12, 0), move(x, 0.07, z)] as const),
    ]),
  ),
  CARTONS = joined([
    ...[-0.89, -0.35, 0.35, 0.89].flatMap((x) =>
      [-0.27, 0.27].map((z) => [box(0.5, 0.36, 0.5, 0), move(x, 0.37, z)] as const),
    ),
    ...[-0.89, -0.35, 0.89].flatMap((x) =>
      [-0.27, 0.27].map((z) => [box(0.5, 0.32, 0.5, 0), move(x, 0.72, z)] as const),
    ),
  ]),
  /** A coil of sheet lying on its side, with the band that holds it. */
  COIL = turned(
    [
      [0.5, -0.5],
      [1.24, -0.5],
      [1.3, -0.44],
      [1.3, 0.44],
      [1.24, 0.5],
      [0.5, 0.5],
      [0.5, -0.5],
    ],
    48,
  ),
  ROLL = turned(
    [
      [0, -1.05],
      [0.13, -1.05],
      [0.13, -0.98],
      [0.2, -0.95],
      [0.2, 0.95],
      [0.13, 0.98],
      [0.13, 1.05],
      [0, 1.05],
    ],
    20,
  ),
  /** What holds the coil and the rolls. */
  FORMER = joined([
    ...[-1.3, 1.3].map((z) => [box(0.5, 2.3, 0.2, 0.06), move(-17.4, 1.15, z)] as const),
    ...STAND_AT.flatMap((x) => [
      [box(0.5, 0.16, 2.5, 0.05), move(x, 1.72, 0)] as const,
      ...[-1.16, 1.16].map((z) => [box(0.42, 1.5, 0.18, 0.05), move(x, 0.95, z)] as const),
    ]),
  ]),
  ROLLS = joined(
    STAND_AT.flatMap((x) => [0.51, 0.06].map((y) => [ROLL, move(x, ON_BELT + y, 0), roll(QUARTER)] as const)),
  ),
  PLATE = turned(
    [
      [3.45, 0],
      [3.45, 0.16],
      [3.36, 0.24],
      [0, 0.24],
    ],
    72,
  );

/** A frame lying with its foot at 0, its bars grown so far. */
const frame = (put: Put, bars: number, ...at: Place[]) => {
  for (const s of [-1, 1])
    for (const [shape, of] of [
      [WHOLE, "main"],
      [WHOLE_SLOTS, "rubber"],
    ] as const)
      put(shape, of, ...at, move(0, 0, s * DEEP));
  if (bars > 0.01) put(BRACE, "steel", ...at, grow(1, 1, bars));
};
/** The three frames of a rack that stands, the two with their faces to the front and the back. */
const upright = (put: Put, x: number, ...at: Place[]) => {
  frame(put, 1, ...at, move(x + 0.15, 0, 0), tip(QUARTER));
  put(FEET, "steel", ...at, move(x, 0, 0));
};
const load = (put: Put, ...at: Place[]) => {
  put(PALLETS, "warm", ...at);
  put(CARTONS, "card", ...at);
};
const BAYS = [1.45, -1.45],
  /** Each floor of each bay: where it is, and when its beams and its pallets leave the belt. */
  CELLS = BAYS.flatMap((x, bay) =>
    FLOORS.map((y, floor) => ({
      x,
      y,
      beams: [2.85, 4.7][bay]! + floor * 0.4,
      load: [5.1, 6.4][bay]! + floor * 0.42,
    })),
  );
/** How many have left a belt by now: it goes on by one as each jumps off. The belt stands full, and moves only then. */
const left = (t: number, times: number[]) => times.reduce((n, at) => n + soft(span(t, at, at + 0.38)), 0);
const BEAM_TIMES = CELLS.map((c) => c.beams),
  LOAD_TIMES = CELLS.map((c) => c.load);
/** Racks that are done, each of one colour in one: with one place empty, or full. */
const done = (empty?: number) => {
  const kept: [Shape, Stuff, ...Place[]][] = [];
  const put: Put = (shape, of, ...at) => kept.push([shape, of, ...at]);
  for (const x of FRAMES) upright(put, x);
  CELLS.forEach(({ x, y }, i) => {
    put(BEAMS, "warm", move(x, y, 0));
    if (i !== empty) load(put, move(x, y + 0.13, 0));
  });
  return [...new Set(kept.map(([, of]) => of))].map(
    (of) => [of, joined(kept.filter((k) => k[1] === of).map(([shape, , ...at]) => [shape, ...at] as const))] as const,
  );
};
const FULL = done(),
  STORE = [done(4), done(2)];
const rack = (put: Put, it: ReturnType<typeof done>, ...at: Place[]) => {
  for (const [of, shape] of it) put(shape, of, ...at);
};
/** When each pair of uprights begins to leave the press, is cut off, and stands. */
const PAIRS = [-0.9, 0.9, 2.7].map((from) => ({ from, cut: from + 1.5, stands: from + 2.5 }));

export default scene({
  round: ROUND,
  held: 8,
  ring: [8.4, 10.2],
  wide: 10.4,
  draw(t, put) {
    // The coils, the roll former and the press
    const early = t > 9 ? t - ROUND : t,
      ran = PAIRS.reduce((sum, { from, cut }) => sum + HIGH * span(early, from, cut), 0);
    // The coil and the wheels make whole turns in a round, so that they stand at its end as at its beginning.
    const turns = (ran / (PAIRS.length * HIGH)) * 2 * Math.PI;
    for (const z of [-DEEP, DEEP]) {
      put(COIL, "steel", move(-17.4, ON_BELT + 1.6, z), tip(-turns * 2), roll(QUARTER));
      put(box(0.1, 0.03, 1.02, 0), "main", move(-17.4, ON_BELT + 1.6, z), tip(-turns * 2), move(0, 1.31, 0));
      put(ENTERS, "steel", move(-17.4, ON_BELT, z));
      put(SHEET, "steel", move(0, ON_BELT, z));
    }
    put(box(0.5, 0.5, 2.6, 0.1), "deep", move(-17.4, ON_BELT + 1.6, 0));
    put(FORMER, "main");
    put(ROLLS, "light");
    put(box(6.6, 0.34, 2.5, 0.06), "deep", move(-12.4, 0.17, 0));
    for (const x of STAND_AT) wheel(put, -turns * 4, move(x, ON_BELT + 0.61, 1.25));
    machine(put, { long: 1.6, high: 2.2, wide: 2.8 }, move(EXIT - 0.8, 0, 0));

    // The floor that turns, and what comes from behind and from the front
    const spin = turn(soft(span(t, 8.5, 10.1)) * 2 * Math.PI);
    belt(put, t, { from: [-7.9, 0, 0], long: 4.3, speed: evenly(2.8, ROUND) });
    belt(put, t, { from: [3.6, 0, 0], long: 25, speed: evenly(1.6, ROUND) });
    belt(put, left(t, BEAM_TIMES) * BEAM_GAP, { from: [0, 0, -13], long: 9.2, along: "z", speed: 1, wide: 2.5 });
    belt(put, left(t, LOAD_TIMES) * LOAD_GAP, { from: [0, 0, 3.8], long: 24, along: "z", speed: -1, wide: 2.3 });
    machine(put, { long: 2.6, high: 2.7, wide: 3.6 }, move(0, 0, -13.4), turn(-QUARTER));
    put(PLATE, "light", move(0, 0.2, 0), spin);
    put(box(4.6, 0.2, 4.6, 0.05), "deep", move(0, 0.1, 0));

    // The rack that is done rides on into the next round
    const gone = (t < 5 ? t + ROUND : t) - 10.2,
      away = gone <= 0 ? 0 : gone < 1.4 ? 2 * gone * gone : 3.92 + 5.6 * (gone - 1.4);
    if (t < 5 && away < 26) rack(put, FULL, move(away, ON_BELT, 0));
    // Every pallet is in: from here on it is one thing.
    const whole = t > 8.3;
    const work = [move(t > 9 ? away : 0, ON_BELT, 0), spin];

    if (whole) rack(put, FULL, ...work);

    // Uprights: out of the press piece by piece, cut, stood up by the crane
    let [reach, hook] = [-5.9, 5.6];
    PAIRS.forEach(({ from, cut, stands }, i) => {
      const s = from < 0 && t > 9 ? early : t,
        out = HIGH * span(s, from, cut),
        k = soft(span(s, cut + 0.1, stands)),
        x = FRAMES[i]!;
      if (s < cut)
        for (let n = 0; n < PIECES; n++) {
          const front = out - n * PIECE;
          if (front > 0)
            for (const z of [-DEEP, DEEP]) {
              put(UPRIGHT, "main", move(EXIT + front - PIECE, ON_BELT, z));
              put(SLOTS, "rubber", move(EXIT + front - PIECE, ON_BELT, z));
            }
        }
      else if (k < 1) {
        const foot = EXIT + (x + 0.15 - EXIT) * k,
          up = ON_BELT + 0.75 * Math.sin(k * Math.PI);
        frame(put, settle(span(s, cut, cut + 0.5)), move(foot, up, 0), tip(k * QUARTER));
      } else if (!whole) upright(put, x, ...work);
      // The crane comes down for it, goes with its upper end, and lets go
      const near = soft(span(s, cut - 0.55, cut)) - soft(span(s, stands, stands + 0.45));
      if (near > 0) {
        const end = [
          EXIT + (x + 0.15 - EXIT) * k + 3.9 * Math.cos(k * QUARTER),
          ON_BELT + 0.4 + 0.75 * Math.sin(k * Math.PI) + 3.9 * Math.sin(k * QUARTER),
        ] as const;
        reach += (end[0] - reach) * near;
        hook += (end[1] - hook) * near;
      }
    });
    crane(put, { from: -9.6, to: 6.8, half: 3.55, at: reach, hook });

    // Beams come from behind, pallets from the front, each to its floor
    for (const { x, y, beams, load: loads } of whole ? [] : CELLS) {
      const b = span(t, beams, beams + 0.85),
        hop = soft(b);
      if (b > 0)
        put(
          BEAMS,
          "warm",
          ...(b < 1
            ? [move(x * hop, ON_BELT + 0.13 + (y - 0.13) * settle(b) + 1.6 * Math.sin(b * Math.PI), -3.9 * (1 - hop))]
            : [...work, move(x, y, 0)]),
        );
      const l = span(t, loads, loads + 0.95),
        [rise, slide] = [soft(span(l, 0, 0.62)), soft(span(l, 0.3, 1))];
      if (l > 0)
        load(
          put,
          ...(l < 1
            ? [move(x * rise, ON_BELT + (y + 0.13) * rise + 0.12 * Math.sin(rise * Math.PI), 4.5 * (1 - slide))]
            : [...work, move(x, y + 0.13, 0)]),
        );
    }
    // Those that wait, of this round and of the next
    const [beamsLeft, loadsLeft] = [left(t, BEAM_TIMES), left(t, LOAD_TIMES)];
    for (let k = 0; k < 24; k++) {
      const [round, cell] = [Math.floor(k / 6) * ROUND, CELLS[k % 6]!],
        [beams, loads] = [(k - beamsLeft) * BEAM_GAP, (k - loadsLeft) * LOAD_GAP];
      if (t <= cell.beams + round && beams < 9) put(BEAMS, "warm", move(0, ON_BELT + 0.13, -3.9 - beams));
      if (t <= cell.load + round && loads < 22) load(put, move(0, ON_BELT, 4.5 + loads));
    }

    // The store round the line
    rack(put, STORE[0]!, move(9.4, 0, -6.6));
    rack(put, STORE[1]!, move(16.4, 0, -6.6));
    plinth(put, 5.4, 3.2, move(-8.6, 0, -6.4));
    for (const [x, y] of [
      [-10, 1.5],
      [-7.3, 1.5],
      [-8.65, 3.72],
    ] as const)
      for (const z of [-DEEP, DEEP]) put(COIL, "steel", move(x, y + 0.1, -6.4 + z), roll(QUARTER));
    for (const x of [8.4, 12.6]) {
      plinth(put, 3.4, 2.4, move(x, 0, 6.2));
      for (let i = 0; i < (x > 10 ? 2 : 4); i++) put(BEAMS, "warm", move(x, 0.45 + i * 0.3, 6.2 + (i % 2) * 0.05));
    }
  },
});
