/**
 * Transformers: a core rides in, coils jump on it, a crane lowers the tank and its lid, it turns once and rides out
 * while the next core comes in.
 */
import { scene, type Put } from "./engine";
import { belt, crane, evenly, machine, ON_BELT, plinth } from "./kit";
import { box, joined, many, turned } from "./shapes";
import { grow, move, type Place, settle, soft, span, tip, turn } from "./sums";

const ROUND = 13.5,
  /** How fast the coils come. */
  FEED = evenly(2.2, ROUND),
  LINE = evenly(1.6, ROUND);
/** Wire in so many turns: each one is seen. */
const wound = (inner: number, outer: number, high: number, turns: number) => {
  const edge: [number, number][] = [];
  for (let i = 0; i < turns; i++)
    for (let k = 0; k <= 5; k++)
      edge.push([outer - 0.05 + 0.05 * Math.sin((k / 5) * Math.PI), ((i + k / 5) / turns) * high]);
  return turned([[inner, 0], [outer - 0.05, 0], ...edge, [inner, high], [inner, 0]]);
};
const ribs: [number, number][] = [[0.17, 0]];
for (let i = 0; i < 5; i++) ribs.push([0.2, i * 0.16 + 0.03], [0.12, i * 0.16 + 0.11]);
const COIL = wound(0.36, 0.64, 1.5, 9),
  REEL = wound(0.36, 0.95, 0.8, 5),
  BUSHING = turned([...ribs, [0.09, 0.86], [0.06, 0.88], [0.06, 1.08], [0, 1.1]], 20),
  DRUM = turned(
    [
      [0, -1.05],
      [0.3, -1.05],
      [0.36, -0.97],
      [0.36, 0.97],
      [0.3, 1.05],
      [0, 1.05],
    ],
    32,
  ),
  PLATE = turned(
    [
      [2.75, 0],
      [2.75, 0.16],
      [2.66, 0.24],
      [0, 0.24],
    ],
    72,
  ),
  FEET = many(box(3.5, 0.16, 0.3, 0.04), [move(0, 0.08, -0.5), move(0, 0.08, 0.5)]),
  YOKE = box(3.3, 0.42, 0.62, 0.03),
  LIMBS = joined([
    [YOKE, move(0, 0.37, 0)],
    ...[-1.32, 0, 1.32].map((x) => [box(0.46, 1.62, 0.56, 0.03), move(x, 1.36, 0)] as const),
  ]),
  FIN = box(0.1, 1.7, 0.42, 0.04),
  TANK = joined([
    [box(4.2, 2.3, 1.75, 0.12), move(0, 1.25, 0)],
    ...[-1, 1].flatMap((s) => [1, 2, 3, 4, 5, 6, 7].map((i) => [FIN, move(-1.6 + i * 0.4, 1.2, s * 1.06)] as const)),
  ]),
  EDGES = joined([
    [box(4.34, 0.14, 1.9, 0.05), move(0, 2.36, 0)],
    ...[-1, 1].flatMap((s) => [-1.6, 1.6].map((x) => [FIN, move(x, 1.2, s * 1.06)] as const)),
  ]),
  LID = joined([
    [box(4.34, 0.16, 1.9, 0.05), move(0, 0.08, 0)],
    [DRUM, move(0, 0.78, -0.55), tip(Math.PI / 2)],
  ]),
  STAYS = many(box(0.12, 0.5, 0.2, 0.03), [move(-0.7, 0.36, -0.55), move(0.7, 0.36, -0.55)]),
  BUSHINGS = joined([-1.25, 0, 1.25].map((x) => [BUSHING, move(x, 0.16, 0.38), grow(1.15)] as const)),
  SHEETS = [5, 8].map((n) =>
    joined(
      [...Array(n).keys()].map(
        (i) => [box(2.8, 0.17, 2.7, 0.03), move((i % 2) * 0.07, 0.4 + i * 0.21, 0), turn((i % 3) * 0.02)] as const,
      ),
    ),
  ),
  REELS = [3, 1].map((n) =>
    joined(
      (
        [
          [-0.75, -0.7, 2],
          [0.75, -0.7, n],
          [-0.75, 0.8, 1],
          [0.75, 0.8, 2],
        ] as const
      ).flatMap(([x, z, high]) =>
        [...Array(high).keys()].map((i) => [REEL, move(x, 0.3 + i * 0.83, z), grow(0.74, 1, 0.74)] as const),
      ),
    ),
  ),
  /** How high the lid lies on the tank. */
  TOP = 2.43;

const core = (put: Put, ...at: Place[]) => {
  put(FEET, "deep", ...at);
  put(LIMBS, "steel", ...at);
};
const tank = (put: Put, ...at: Place[]) => {
  put(TANK, "main", ...at);
  put(EDGES, "deep", ...at);
};
const lid = (put: Put, ...at: Place[]) => {
  put(LID, "main", ...at);
  put(STAYS, "deep", ...at);
  put(BUSHINGS, "light", ...at);
};

export default scene({
  round: ROUND,
  held: 9.2,
  ring: [9.1, 10.9],
  draw(t, put) {
    // The line, the floor that turns, and the machines things come out of
    belt(put, t, { from: [-17, 0, 0], long: 14.2, speed: LINE });
    belt(put, t, { from: [2.8, 0, 0], long: 25, speed: LINE });
    belt(put, t, { from: [0, 0, -13], long: 10.2, along: "z", speed: FEED });
    machine(put, { long: 4.6, high: 3.7, wide: 2.7 }, move(-19, 0, 0));
    machine(put, { long: 2.6, high: 2.7, wide: 2.5 }, move(0, 0, -13.2), turn(-Math.PI / 2));
    const spin = turn(soft(span(t, 9.3, 10.8)) * 2 * Math.PI);
    put(PLATE, "light", move(0, 0.2, 0), spin);
    put(box(3.4, 0.2, 3.4, 0.05), "deep", move(0, 0.1, 0));

    // The one that is done rides on into the next round, and the next core sets out before this one ends
    const gone = (t < 5 ? t + ROUND : t) - 10.9,
      away = gone <= 0 ? 0 : gone < 1.4 ? 2 * gone * gone : 3.92 + 5.6 * (gone - 1.4),
      comes = (from: number) => -19 * (1 - span(from, -1.6, 1.7)) ** 2,
      closed = t > 5.9,
      work = [move(closed ? away : comes(t), ON_BELT, 0), spin];
    if (t > ROUND - 1.6) core(put, move(comes(t - ROUND), ON_BELT, 0));
    if (t < 5 && away < 24) {
      tank(put, move(away, ON_BELT, 0));
      lid(put, move(away, ON_BELT + TOP, 0));
    }

    // What is built now: three coils jump on the core, and its upper yoke comes down
    if (!closed) core(put, ...work);
    const early = t > 9 ? t - ROUND : t;
    if (early < 5.9) {
      [1.32, 0, -1.32].forEach((x, i) => {
        const from = 1.3 + i * 0.62,
          k = span(early, from, from + 0.85),
          land = span(early, from + 0.85, from + 1.35),
          squash = land > 0 && land < 1 ? 1 - 0.16 * Math.sin(land * Math.PI) : 1,
          wait = -3.4 - Math.max(0, (from - early) * FEED);
        if (wait < -13) return;
        const at =
          k <= 0
            ? move(0, ON_BELT, wait)
            : k < 1
              ? move(x * soft(k), ON_BELT + 0.12 + 0.35 * k + 3.3 * Math.sin(k * Math.PI), -3.4 * (1 - soft(k)))
              : move(x, ON_BELT + 0.5, 0);
        put(COIL, "warm", at, turn(k * 5), grow(2 - squash, squash, 2 - squash));
      });
      const y = span(early, 3.3, 4.1);
      if (y > 0)
        put(YOKE, "steel", ...work, move(0, 2.38 + 4.5 * (1 - settle(y)) * (1 - y), 0), grow(Math.min(1, y * 5)));
    }

    // The crane takes the tank, then the lid
    const Z = 6.4,
      HIGH = 6.7,
      trolley =
        Z * (1 - soft(span(t, 3.7, 4.7)) + soft(span(t, 6.1, 7)) - soft(span(t, 7.6, 8.4)) + soft(span(t, 9.6, 10.8))),
      dip = (from: number, down: number, up: number, high: number, end: number) =>
        (HIGH - end) * (soft(span(t, from, down)) - soft(span(t, up, high))),
      hook =
        HIGH -
        (HIGH - 3.1) * (1 - soft(span(t, 2.7, 3.6)) + soft(span(t, 11.4, 12.6))) -
        dip(4.7, 5.6, 5.9, 6.4, ON_BELT + 2.8) -
        dip(6.6, 7, 7, 7.5, 1.4) -
        dip(8.4, 9, 9.1, 9.7, ON_BELT + 3.63);
    crane(put, { from: -3, to: 8.9, half: 3.1, at: trolley, hook }, turn(-Math.PI / 2));

    // A tank and a lid wait on their place; new ones stand up when the last are gone
    plinth(put, 5.2, 3, move(0, 0, Z));
    if (closed) tank(put, ...work);
    else tank(put, t > 2.7 ? move(0, Math.min(hook - 2.8, 9), trolley) : move(0, 0.3, Z));
    const next = settle(span(t, 9.9, 10.9)),
      up = settle(span(t, 5, 5.8));
    if (next > 0.01) tank(put, move(0, 0.3, Z), grow(1, next, 1));
    if (t >= 9.05) lid(put, ...work, move(0, TOP, 0));
    else if (up > 0.01) lid(put, t < 7 ? move(0, 0.3, Z) : move(0, hook - 1.2, trolley), grow(1, up, 1));

    // The store round the line
    [-12.2, -8.4].forEach((x, i) => {
      plinth(put, 3.3, 3.3, move(x, 0, -6.2));
      put(SHEETS[i]!, "steel", move(x, 0, -6.2));
    });
    for (const x of [5.6, 9.4]) {
      plinth(put, 3.3, 3.3, move(x, 0, -6.2));
      put(REELS[x > 6 ? 1 : 0]!, "warm", move(x, 0, -6.2));
    }
    for (const x of [9.2, 14.4]) {
      plinth(put, 5.2, 3, move(x, 0, 6.4));
      tank(put, move(x, 0.3, 6.4));
      lid(put, move(x, 0.3 + TOP, 6.4));
    }
  },
});
