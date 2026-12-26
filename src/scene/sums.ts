/** Places and moments, for a scene. */
export type V3 = readonly [x: number, y: number, z: number];
/** Where something stands, how it is turned and how large it is: what `move`, `turn` and their like give. */
export type Place = Float32Array;

export const mul = (a: Place, b: Place): Place => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] =
        a[r]! * b[c * 4]! + a[4 + r]! * b[c * 4 + 1]! + a[8 + r]! * b[c * 4 + 2]! + a[12 + r]! * b[c * 4 + 3]!;
  return o;
};
/** So far along the line (x), up (y) and towards whoever looks (z). A person would be about 1.8 high. */
export const move = (x: number, y: number, z: number): Place =>
  new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
/** So many times as large. */
export const grow = (x: number, y = x, z = x): Place =>
  new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
/** Turned like a top, round what stands up. All angles are in radians. */
export const turn = (a: number): Place =>
  new Float32Array([Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1]);
/** Tipped up: what lies along the line stands on its near end after a quarter (`Math.PI / 2`). */
export const tip = (a: number): Place =>
  new Float32Array([Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
/** Rolled over, round the line: what stood up points to whoever looks after a quarter. */
export const roll = (a: number): Place =>
  new Float32Array([1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1]);
/** One after the other, the outermost first. */
export const all = (...m: Place[]): Place => m.reduce(mul, grow(1));

export const minus = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** From 0 to 1 between two moments, 0 before and 1 after. */
export const span = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
/** Sets off and arrives gently. */
export const soft = (x: number) => x * x * (3 - 2 * x);
/** Comes down and settles with a small bounce. */
export const settle = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - 2 ** (-9 * x) * Math.cos(x * 9.5));
