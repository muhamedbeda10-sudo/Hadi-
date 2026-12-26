import type { Put } from "./engine";
import { box, many, type Shape, turned } from "./shapes";
import { all, grow, move, type Place, roll, tip, turn, type V3 } from "./sums";

/** How high what rides on a belt stands over the floor. */
export const ON_BELT = 0.48;

/** From one roller of a belt to the next. */
export const STEP = 0.42;
/** The nearest speed at which a belt ends a round of so many seconds as it began it, so that no roller jumps. */
export const evenly = (speed: number, round: number) => (Math.round((speed * round) / STEP) * STEP) / round;

/** The parts of a belt of one size: each of one colour is one shape. */
const belts = new Map<string, Record<"sides" | "legs" | "cloth" | "rollers", Shape>>();
const beltOf = (long: number, wide: number) => {
  const key = `${long} ${wide}`,
    had = belts.get(key);
  if (had) return had;
  const edges = [-wide / 2 - 0.07, wide / 2 + 0.07],
    along = (from: number, step: number) =>
      [...Array(Math.max(0, Math.ceil((long - from) / step))).keys()].map((i) => from + i * step);
  const made = {
    sides: many(
      box(long, 0.22, 0.12, 0.05),
      edges.map((z) => move(long / 2, 0.42, z)),
    ),
    legs: many(
      box(0.14, 0.4, 0.14, 0),
      along(0.6, 2.4).flatMap((x) => edges.map((z) => move(x, 0.2, z))),
    ),
    cloth: many(box(long, 0.06, wide, 0), [move(long / 2, 0.44, 0)]),
    rollers: many(
      box(0.07, 0.025, wide - 0.2, 0),
      [...Array(Math.floor(long / STEP)).keys()].map((i) => move(i * STEP, 0.475, 0)),
    ),
  };
  belts.set(key, made);
  return made;
};
/** A belt from a place on, along the line (`x`) or towards whoever looks (`z`). `speed` is in lengths a second, below zero the other way; `evenly` finds one that suits the round. */
export function belt(
  put: Put,
  t: number,
  {
    from,
    long,
    along = "x",
    speed,
    wide = 1.7,
  }: { from: V3; long: number; along?: "x" | "z"; speed: number; wide?: number },
) {
  const place = [move(...from), turn(along === "x" ? 0 : -Math.PI / 2)],
    of = beltOf(long, wide);
  put(of.sides, "main", ...place);
  put(of.legs, "deep", ...place);
  put(of.cloth, "rubber", ...place);
  put(of.rollers, "steel", ...place, move((((t * speed) % STEP) + STEP) % STEP, 0, 0));
}
/** A closed machine with its mouth at the end of the line: what comes in comes out of one, so nothing appears in sight. */
export function machine(put: Put, { long, high, wide }: { long: number; high: number; wide: number }, ...at: Place[]) {
  put(box(long, high, wide, 0.14), "main", ...at, move(0, high / 2, 0));
  put(box(long * 0.7, 0.5, wide * 0.7, 0.1), "deep", ...at, move(0, high + 0.2, 0));
  put(box(0.06, high - 0.75, wide - 0.5, 0.03), "rubber", ...at, move(long / 2 + 0.01, (high - 0.75) / 2 + 0.4, 0));
}
/** A gantry over the line: two rails, a beam across at `at`, and a hook as high as `hook`. */
export function crane(
  put: Put,
  {
    from,
    to,
    half,
    at,
    hook,
    high = 7.1,
  }: { from: number; to: number; half: number; at: number; hook: number; high?: number },
  ...place: Place[]
) {
  for (const z of [-half, half]) {
    for (const x of [from + 0.3, to - 0.3]) {
      put(box(0.32, high, 0.32, 0.05), "light", ...place, move(x, high / 2, z));
      put(box(0.8, 0.14, 0.8, 0.04), "deep", ...place, move(x, 0.07, z));
    }
    put(box(to - from, 0.42, 0.34, 0.06), "light", ...place, move((from + to) / 2, high, z));
  }
  put(box(0.6, 0.4, half * 2 + 0.5, 0.08), "main", ...place, move(at, high + 0.4, 0));
  put(box(1, 0.5, 1.3, 0.1), "deep", ...place, move(at, high + 0.25, 0));
  for (const z of [-0.5, 0.5])
    put(box(0.045, 1, 0.045, 0), "deep", ...place, move(at, (high + hook) / 2, z), grow(1, high - hook, 1));
  put(box(0.24, 0.16, 1.5, 0.05), "warm", ...place, move(at, hook, 0));
}
const WHEEL = turned(
  [
    [0, 0],
    [0.34, 0],
    [0.34, 0.1],
    [0, 0.1],
  ],
  24,
);
const BOLTS = many(
  box(0.09, 0.09, 0.06, 0),
  [0, 1, 2].map((i) => all(move(0, 0, 0.12), tip((i * 2 * Math.PI) / 3), move(0.22, 0, 0))),
);
/** A wheel at the side of a machine with its three bolts: they show that it turns. */
export function wheel(put: Put, angle: number, ...at: Place[]) {
  put(WHEEL, "steel", ...at, roll(Math.PI / 2));
  put(BOLTS, "deep", ...at, tip(angle));
}
/** A low plinth, on which stock stands. */
export const plinth = (put: Put, long: number, deep: number, ...at: Place[]) =>
  put(box(long, 0.3, deep, 0.08), "light", ...at, move(0, 0.15, 0));
