import { all, cross, minus, type Place, unit, type V3 } from "./sums";

/** A body: its triangles, and which way each corner looks. Make it once, outside `draw`, and put it as often as you like. */
export interface Shape {
  places: number[];
  out: number[];
}
/** A block by its middle and the way from there to three of its sides. */
const block = (middle: V3, ways: readonly [V3, V3, V3]): Shape => {
  const places: number[] = [],
    out: number[] = [];
  for (let axis = 0; axis < 3; axis++)
    for (const way of [-1, 1]) {
      const [n, u, v] = [ways[axis]!, ways[(axis + 1) % 3]!, ways[(axis + 2) % 3]!],
        spot = (a: number, b: number) => middle.map((m, i) => m + way * n[i]! + a * u[i]! + b * v[i]!),
        q = [spot(-1, -1), spot(1, -1), spot(1, 1), spot(-1, 1)];
      for (const k of [0, 1, 2, 0, 2, 3]) {
        places.push(...q[k]!);
        out.push(...unit([way * n[0], way * n[1], way * n[2]]));
      }
    }
  return { places, out };
};
/** A box whose corners are those of a ball. */
function rounded(w: number, h: number, d: number, r: number): Shape {
  const half: V3 = [w / 2, h / 2, d / 2],
    places: number[] = [],
    out: number[] = [],
    steps = [0, 1, 2, 3],
    row = (l: number) => [...steps.map((i) => -l + (r * i) / 3), ...steps.map((i) => l - r + (r * i) / 3)];
  for (let axis = 0; axis < 3; axis++)
    for (const way of [-1, 1]) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3],
        us = row(half[u]!),
        vs = row(half[v]!);
      const spot = (a: number, b: number) => {
        const p: [number, number, number] = [0, 0, 0];
        p[axis] = way * half[axis]!;
        p[u] = a;
        p[v] = b;
        const core = p.map((x, i) => Math.min(half[i]! - r, Math.max(r - half[i]!, x))) as [number, number, number],
          n = unit(minus(p, core));
        return [core.map((x, i) => x + n[i]! * r), n] as const;
      };
      for (let i = 0; i + 1 < us.length; i++)
        for (let j = 0; j + 1 < vs.length; j++) {
          const q = [
            spot(us[i]!, vs[j]!),
            spot(us[i + 1]!, vs[j]!),
            spot(us[i + 1]!, vs[j + 1]!),
            spot(us[i]!, vs[j + 1]!),
          ];
          for (const k of [0, 1, 2, 0, 2, 3]) {
            places.push(...q[k]![0]);
            out.push(...q[k]![1]);
          }
        }
    }
  return { places, out };
}
const boxes = new Map<string, Shape>();
/** A box round its middle: how long, how high, how deep, and how round its edges are (0: sharp, and much lighter to draw). The same sizes give the same shape, so it may be asked for inside `draw`. */
export function box(long: number, high: number, deep: number, round = 0.06): Shape {
  const r = Math.min(round, long / 2, high / 2, deep / 2),
    key = `${long} ${high} ${deep} ${r}`,
    had = boxes.get(key);
  if (had) return had;
  const made =
    r > 0
      ? rounded(long, high, deep, r)
      : block(
          [0, 0, 0],
          [
            [long / 2, 0, 0],
            [0, high / 2, 0],
            [0, 0, deep / 2],
          ],
        );
  boxes.set(key, made);
  return made;
}
/** What a lathe makes, standing up: points of [how far out, how high], turned round. A drum, a coil, a roll, an insulator. */
export function turned(line: readonly (readonly [out: number, high: number])[], around = 40): Shape {
  const places: number[] = [],
    out: number[] = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [r0, y0] = line[i]!,
      [r1, y1] = line[i + 1]!,
      l = Math.hypot(r1 - r0, y1 - y0) || 1,
      nr = (y1 - y0) / l,
      ny = (r0 - r1) / l;
    for (let k = 0; k < around; k++) {
      const [a, b] = [(k / around) * 2 * Math.PI, ((k + 1) / around) * 2 * Math.PI];
      for (const [r, y, g] of [
        [r0, y0, a],
        [r1, y1, a],
        [r1, y1, b],
        [r0, y0, a],
        [r1, y1, b],
        [r0, y0, b],
      ] as const) {
        places.push(r * Math.sin(g), y, r * Math.cos(g));
        out.push(nr * Math.sin(g), ny, nr * Math.cos(g));
      }
    }
  }
  return { places, out };
}
/** What a roll former makes: sheet folded along a line of [across, high], and so long from 0 on. An upright, a purlin, a cable tray. */
export function folded(line: readonly (readonly [across: number, high: number])[], thick: number, long: number): Shape {
  return joined(
    line.slice(1).map(([z1, y1], i) => {
      const [z0, y0] = line[i]!,
        l = Math.hypot(z1 - z0, y1 - y0) || 1,
        [z, y] = [(z1 - z0) / l, (y1 - y0) / l],
        half = (l + thick) / 2;
      return [
        block(
          [long / 2, (y0 + y1) / 2, (z0 + z1) / 2],
          [
            [long / 2, 0, 0],
            [0, y * half, z * half],
            [0, (z * thick) / 2, (-y * thick) / 2],
          ],
        ),
      ];
    }),
  );
}
/** Several shapes as one, each at its places: it is drawn in one go, so a rack with forty parts costs what a box does. All of it has one colour. */
export function joined(parts: readonly (readonly [shape: Shape, ...at: Place[]])[]): Shape {
  const places: number[] = [],
    out: number[] = [];
  for (const [shape, ...at] of parts) {
    const m = all(...at),
      // Where it is larger one way than the other, what looks out is tilted the other way.
      [x, y, z] = [0, 4, 8].map((c): V3 => [m[c]!, m[c + 1]!, m[c + 2]!]) as [V3, V3, V3],
      ways = [cross(y, z), cross(z, x), cross(x, y)] as const;
    for (let i = 0; i < shape.places.length; i += 3) {
      const [a, b, c] = [shape.places[i]!, shape.places[i + 1]!, shape.places[i + 2]!],
        [p, q, r] = [shape.out[i]!, shape.out[i + 1]!, shape.out[i + 2]!];
      for (let k = 0; k < 3; k++) places.push(m[k]! * a + m[4 + k]! * b + m[8 + k]! * c + m[12 + k]!);
      const n = unit([0, 1, 2].map((k) => ways[0][k]! * p + ways[1][k]! * q + ways[2][k]! * r) as unknown as V3);
      out.push(...n);
    }
  }
  return { places, out };
}
/** One shape at many places, as one. */
export const many = (shape: Shape, places: readonly Place[]): Shape => joined(places.map((at) => [shape, at]));
