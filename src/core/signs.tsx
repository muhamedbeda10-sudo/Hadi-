import { Fragment, type ReactNode } from "react";
import { cx } from "../foundation/hooks";

/** What a part of a sign is made of: `main` takes the application's own colour, `warm` is copper, wood or cloth, `steel` is metal, paper or stone. */
export type SignStuff = "main" | "warm" | "steel";
/** A point in the room of a sign: x runs right and down, y left and down, z up. The sheet shows about 12 to each side of the middle. */
export type SignPoint = readonly [x: number, y: number, z: number];

const n = (v: number) => Math.round(v * 100) / 100;
const at = ([x, y, z]: SignPoint): [number, number] => [n(16 + (x - y) * 0.866), n(16 + (x + y) * 0.5 - z)];
const line = (points: SignPoint[], close = true) =>
  `M${points.map((p) => at(p).join(" ")).join("L")}${close ? "Z" : ""}`;
const colour = (of: SignStuff, side: "top" | "left" | "right") => `var(--hd-sign-${of}-${side})`;
const face = (of: SignStuff, side: "top" | "left" | "right", points: SignPoint[]) => (
  <path d={line(points)} fill={colour(of, side)} />
);

/** A box from one corner to the other, for a sign. Three of its sides are seen. Draw what stands behind first. */
export function SignBox({ of, from, to }: { of: SignStuff; from: SignPoint; to: SignPoint }) {
  const [x, y, z] = from,
    [X, Y, Z] = to;
  return (
    <>
      {face(of, "left", [
        [x, Y, z],
        [X, Y, z],
        [X, Y, Z],
        [x, Y, Z],
      ])}
      {face(of, "right", [
        [X, y, z],
        [X, Y, z],
        [X, Y, Z],
        [X, y, Z],
      ])}
      {face(of, "top", [
        [x, y, Z],
        [X, y, Z],
        [X, Y, Z],
        [x, Y, Z],
      ])}
    </>
  );
}
/** A drum that stands, for a sign: the middle of its foot, how wide and how high. With `top` it narrows to that, as a cone does. */
export function SignDrum({
  of,
  foot,
  r,
  high,
  top = r,
}: {
  of: SignStuff;
  foot: SignPoint;
  r: number;
  high: number;
  top?: number;
}) {
  const [cx, low] = at(foot),
    up = low - high,
    [rx, ry, tx, ty] = [n(r * 1.2247), n(r * 0.7071), n(top * 1.2247), n(top * 0.7071)];
  // A strip of the mantle, from and to as shares of the half width.
  const side = (from: number, to: number, shade: "left" | "right") => {
    const dip = Math.sqrt(1 - from * from),
      dop = Math.sqrt(1 - to * to);
    return (
      <path
        d={`M${n(cx + from * tx)} ${n(up + ty * dip)}A${tx} ${ty} 0 0 0 ${n(cx + to * tx)} ${n(up + ty * dop)}L${n(cx + to * rx)} ${n(low + ry * dop)}A${rx} ${ry} 0 0 1 ${n(cx + from * rx)} ${n(low + ry * dip)}Z`}
        fill={colour(of, shade)}
      />
    );
  };
  return (
    <>
      {side(-1, 0.2, "left")}
      {side(0.15, 1, "right")}
      <ellipse cx={cx} cy={n(up)} rx={tx} ry={ty} fill={colour(of, "top")} />
    </>
  );
}
/** Turns of wire or rings round a drum, for a sign: each so high over its foot. */
export function SignTurns({ foot, r, at: highs }: { foot: SignPoint; r: number; at: number[] }) {
  const [cx, low] = at(foot),
    rx = n(r * 1.2247 - 0.4),
    ry = n(r * 0.7071);
  return (
    <path
      d={highs.map((h) => `M${n(cx - rx)} ${n(low - h)}A${rx} ${ry} 0 0 0 ${n(cx + rx)} ${n(low - h)}`).join("")}
      fill="none"
      stroke={colour("warm", "right")}
      strokeWidth={0.8}
    />
  );
}
/** A line, a pipe, a rope or a mark, for a sign. `missing` closes it and draws it dashed: what should stand there and does not. */
export function SignLine({
  through,
  of,
  wide = 1.4,
  missing,
}: {
  through: SignPoint[];
  /** A stuff, `ink` for a rope or a hole, `paper` for a mark on a colour. */
  of: SignStuff | "ink" | "paper";
  wide?: number;
  missing?: boolean;
}) {
  return (
    <path
      d={line(through, !!missing)}
      fill="none"
      stroke={of === "ink" || of === "paper" ? `var(--hd-sign-${of})` : colour(of, "left")}
      strokeWidth={wide}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={missing ? "2.4 2" : undefined}
    />
  );
}
/** A flat sheet on a sign, such as the face of a screen or a label: its corners in turn. */
export function SignSheet({ of, corners }: { of: SignStuff | "ink" | "paper"; corners: SignPoint[] }) {
  return <path d={line(corners)} fill={of === "ink" || of === "paper" ? `var(--hd-sign-${of})` : colour(of, "top")} />;
}

const Dot = ({ on, r, of }: { on: SignPoint; r: number; of: string }) => {
  const [cx, cy] = at(on);
  return <circle cx={cx} cy={cy} r={r} fill={`var(--hd-sign-${of})`} />;
};
const round = (i: number, of: number, r: number, z: number): SignPoint => [
  Math.cos((i * 2 * Math.PI) / of) * r,
  Math.sin((i * 2 * Math.PI) / of) * r,
  z,
];
/** Each sign with how far down its middle stands. */
const READY = {
  /** A machine of the trade as a whole: a tank with fins and three bushings. */
  transformer: [
    2.5,
    <>
      <SignBox of="main" from={[-7, -5, -7]} to={[7, 5, 5]} />
      {[-3, 0, 3].map((y) => (
        <path
          key={y}
          d={line(
            [
              [7, y, -4.6],
              [7, y, 2.4],
            ],
            false,
          )}
          stroke={colour("main", "top")}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
      ))}
      {[-4.4, 0, 4.4].map((x) => (
        <SignDrum key={x} of="steel" foot={[x, 0, 5]} r={1.5} high={5.4} />
      ))}
    </>,
  ],
  /** Material: wire on its reel. */
  reel: [
    -0.5,
    <>
      <SignDrum of="steel" foot={[0, 0, -8]} r={10} high={2} />
      <SignDrum of="warm" foot={[0, 0, -6]} r={7.4} high={10} />
      <SignTurns foot={[0, 0, -6]} r={7.4} at={[2, 4, 6]} />
      <SignDrum of="steel" foot={[0, 0, 4]} r={10} high={2} />
      <ellipse cx={16} cy={10} rx={2.9} ry={1.7} fill="var(--hd-sign-ink)" />
    </>,
  ],
  /** A plan: what is left, month after month, and what fills it again. */
  months: [
    2,
    <>
      {([14, 9.5, 5, 12] as const).map((high, i) => (
        <SignBox
          key={i}
          of={i === 3 ? "warm" : "main"}
          from={[-11.5 + i * 6, -3, -5]}
          to={[-7 + i * 6, 3, -5 + high]}
        />
      ))}
    </>,
  ],
  /** What is being put together: a core with three coils. */
  core: [
    1,
    <>
      <SignBox of="steel" from={[-11.5, -2.4, -8.5]} to={[11.5, 2.4, -6]} />
      {[-7.6, 0, 7.6].map((x) => (
        <Fragment key={x}>
          <SignDrum of="warm" foot={[x, 0, -6]} r={3.7} high={11} />
          <SignTurns foot={[x, 0, -6]} r={3.7} at={[2.8, 5.6, 8.4]} />
          <SignBox of="steel" from={[x - 1.7, -1.7, 5]} to={[x + 1.7, 1.7, 7]} />
        </Fragment>
      ))}
      <SignBox of="steel" from={[-11.5, -2.4, 6.4]} to={[11.5, 2.4, 9]} />
    </>,
  ],
  /** Shortage: four crates, and one is not there. */
  gap: [
    3,
    <>
      <SignBox of="main" from={[-9, -9, -4]} to={[-0.6, -0.6, 4.4]} />
      <SignBox of="main" from={[0.6, -9, -4]} to={[9, -0.6, 4.4]} />
      <SignBox of="main" from={[-9, 0.6, -4]} to={[-0.6, 9, 4.4]} />
      <SignLine
        of="warm"
        wide={1.5}
        missing
        through={[
          [0.9, 0.9, -4],
          [8.8, 0.9, -4],
          [8.8, 8.8, -4],
          [0.9, 8.8, -4],
        ]}
      />
    </>,
  ],
  /** What comes in: a crate on the hook of the crane. */
  lift: [
    5,
    <>
      <SignBox of="main" from={[-7, -7, -7]} to={[7, 7, 3]} />
      <SignLine
        of="warm"
        wide={2}
        through={[
          [0, 7, -7],
          [0, 7, 3],
          [0, -7, 3],
        ]}
      />
      <SignLine
        of="ink"
        through={[
          [-7, 7, 3],
          [0, 0, 15],
          [7, -7, 3],
        ]}
      />
      <SignLine
        of="ink"
        through={[
          [7, 7, 3],
          [0, 0, 15],
        ]}
      />
      <SignLine
        of="ink"
        wide={2.4}
        through={[
          [0, 0, 15],
          [0, 0, 19],
        ]}
      />
    </>,
  ],
  /** Reports: a plate with its lines and bars. */
  plate: [
    0,
    <>
      <SignBox of="steel" from={[-9.5, -1.6, -9]} to={[9.5, 1.2, 9]} />
      <SignSheet
        of="paper"
        corners={[
          [-7.6, 1.2, -7.2],
          [7.6, 1.2, -7.2],
          [7.6, 1.2, 7.2],
          [-7.6, 1.2, 7.2],
        ]}
      />
      <SignLine
        of="ink"
        wide={1.7}
        through={[
          [-5, 1.2, 4.6],
          [3, 1.2, 4.6],
        ]}
      />
      {(
        [
          [-4.6, 4],
          [0, 7],
          [4.6, 5],
        ] as const
      ).map(([x, high]) => (
        <SignLine
          key={x}
          of={x ? "main" : "warm"}
          wide={2.8}
          through={[
            [x, 1.2, -4.8],
            [x, 1.2, -4.8 + high],
          ]}
        />
      ))}
    </>,
  ],
  /** Tasks: a card with its tick. */
  card: [
    0.5,
    <>
      <SignBox of="main" from={[-10, -10, -3]} to={[10, 10, 0]} />
      <SignLine
        of="paper"
        wide={2.8}
        through={[
          [-4.5, 2.5, 0],
          [0.5, 5, 0],
          [3.5, -6, 0],
        ]}
      />
    </>,
  ],
  /** Data: files, one on the other. */
  files: [
    1,
    <>
      {(["steel", "main", "steel", "main"] as const).map((of, i) => (
        <SignBox key={i} of={of} from={[-9.5, -9.5, -8 + i * 4.2]} to={[9.5, 9.5, -5.8 + i * 4.2]} />
      ))}
    </>,
  ],
  /** Settings: a dial turned to one of its positions. */
  dial: [
    1,
    <>
      <SignDrum of="steel" foot={[0, 0, -4.5]} r={11.4} high={4.5} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Dot key={i} on={round(i, 6, 8.6, 0)} r={1} of="ink" />
      ))}
      <SignDrum of="main" foot={[0, 0, 0]} r={5.2} high={6} />
      <SignLine
        of="paper"
        wide={2}
        through={[
          [-1.5, 0.5, 6],
          [3.8, -1.2, 6],
        ]}
      />
    </>,
  ],
  /** The works as a whole: a hall with a saw-tooth roof. */
  works: [
    3,
    <>
      <SignBox of="steel" from={[-11, -6, -7]} to={[11, 6, 0]} />
      {[-11, -3.7, 3.6].map((x) => (
        <Fragment key={x}>
          {/* The glass looks to the right, the roof falls to the left. */}
          <SignSheet
            of="main"
            corners={[
              [x, -6, 0],
              [x, 6, 0],
              [x + 7.3, 6, 6],
              [x + 7.3, -6, 6],
            ]}
          />
          <path
            d={line([
              [x, 6, 0],
              [x + 7.3, 6, 0],
              [x + 7.3, 6, 6],
            ])}
            fill={colour("main", "left")}
          />
          <path
            d={line([
              [x + 7.3, -6, 0],
              [x + 7.3, 6, 0],
              [x + 7.3, 6, 6],
              [x + 7.3, -6, 6],
            ])}
            fill={colour("main", "right")}
          />
        </Fragment>
      ))}
      <SignSheet
        of="ink"
        corners={[
          [-3, 6, -7],
          [2, 6, -7],
          [2, 6, -2.4],
          [-3, 6, -2.4],
        ]}
      />
    </>,
  ],
  /** Production: a machine with its window and its lamp. */
  machine: [
    1.5,
    <>
      <SignBox of="steel" from={[-10, -6.5, -9]} to={[10, 6.5, -6]} />
      <SignBox of="main" from={[-9, -5.5, -6]} to={[9, 5.5, 6]} />
      <SignSheet
        of="ink"
        corners={[
          [-6.8, 5.5, -2.6],
          [2.6, 5.5, -2.6],
          [2.6, 5.5, 4],
          [-6.8, 5.5, 4],
        ]}
      />
      <SignLine
        of="warm"
        wide={1.6}
        through={[
          [-2, 5.5, 4],
          [-2, 5.5, 0.6],
        ]}
      />
      <SignSheet
        of="paper"
        corners={[
          [4.6, 5.5, 0],
          [7.2, 5.5, 0],
          [7.2, 5.5, 4],
          [4.6, 5.5, 4],
        ]}
      />
      <SignDrum of="warm" foot={[6, -2, 6]} r={1.3} high={4} />
    </>,
  ],
  /** A line of work: pieces on a conveyor. */
  line: [
    1,
    <>
      {[-9, 9].map((x) => (
        <SignBox key={x} of="steel" from={[x - 1.4, -3, -8]} to={[x + 1.4, 3, -2]} />
      ))}
      <SignBox of="steel" from={[-13, -4.4, -3]} to={[13, 4.4, -0.6]} />
      <SignBox of="main" from={[-11, -3, -0.6]} to={[-5, 3, 5.4]} />
      <SignBox of="warm" from={[-2.6, -3, -0.6]} to={[3.4, 3, 5.4]} />
      <SignBox of="main" from={[5.8, -3, -0.6]} to={[11.8, 3, 5.4]} />
    </>,
  ],
  /** Sending out: a truck with its load. */
  truck: [
    1,
    <>
      {[-7.6, 6.6].map((x) => (
        <Dot key={x} on={[x, 4.6, -5.6]} r={2.7} of="ink" />
      ))}
      <SignBox of="main" from={[-12.5, -4.4, -5]} to={[3.4, 4.4, 6]} />
      <SignBox of="steel" from={[3.9, -4.4, -5]} to={[11.4, 4.4, 2.6]} />
      <SignSheet
        of="ink"
        corners={[
          [11.4, -3.2, -1],
          [11.4, 3.2, -1],
          [11.4, 3.2, 1.8],
          [11.4, -3.2, 1.8],
        ]}
      />
      {[-7.6, 6.6].map((x) => (
        <Fragment key={x}>
          <Dot on={[x, 4.8, -5.6]} r={2.4} of="ink" />
          <Dot on={[x, 4.8, -5.6]} r={0.9} of="paper" />
        </Fragment>
      ))}
    </>,
  ],
  /** Stock: shelves with what lies on them. */
  shelves: [
    0.5,
    <>
      <SignBox of="steel" from={[-9.5, -4, -11]} to={[9.5, 4, -9.4]} />
      <SignBox of="main" from={[-8, -3, -9.4]} to={[-1, 3, -3.6]} />
      <SignBox of="warm" from={[1.4, -3, -9.4]} to={[8, 3, -5]} />
      <SignBox of="steel" from={[-9.5, -4, -1.6]} to={[9.5, 4, 0]} />
      <SignBox of="warm" from={[-8, -3, 0]} to={[-3, 3, 4]} />
      <SignBox of="main" from={[-0.6, -3, 0]} to={[8, 3, 5.8]} />
      {[-9.5, 9.5].map((x) => (
        <path
          key={x}
          d={line(
            [
              [x, 4, -11],
              [x, 4, 8],
            ],
            false,
          )}
          stroke={colour("steel", "right")}
          strokeWidth={1.4}
          strokeLinecap="round"
        />
      ))}
    </>,
  ],
  /** Quality: a dial gauge on its stand. */
  gauge: [
    1,
    <>
      <SignBox of="steel" from={[-8, -6, -10]} to={[8, 6, -7.4]} />
      <SignBox of="steel" from={[-1.2, -5, -7.4]} to={[1.2, -2.6, 2]} />
      <circle cx={16} cy={12.4} r={8.4} fill={colour("main", "right")} />
      <circle cx={15.4} cy={11.8} r={8.2} fill={colour("main", "left")} />
      <circle cx={15.4} cy={11.8} r={6.3} fill="var(--hd-sign-paper)" />
      <path d="M15.4 11.8L18.8 8.2" stroke={colour("warm", "left")} strokeWidth={1.7} strokeLinecap="round" />
      <circle cx={15.4} cy={11.8} r={1.3} fill="var(--hd-sign-ink)" />
      <path
        d="M10.6 11.8h1.2M15.4 7v1.2M19 11.8h1.2M12 15.2l.8-.8"
        stroke="var(--hd-sign-ink)"
        strokeWidth={1}
        strokeLinecap="round"
      />
    </>,
  ],
  /** Safety: a cone on the floor. */
  cone: [
    2,
    <>
      <SignBox of="steel" from={[-8.6, -8.6, -9]} to={[8.6, 8.6, -7]} />
      <SignDrum of="warm" foot={[0, 0, -7]} r={6.2} top={4.4} high={6} />
      <SignDrum of="steel" foot={[0, 0, -1]} r={4.4} top={3} high={4.6} />
      <SignDrum of="warm" foot={[0, 0, 3.6]} r={3} top={1.1} high={6.4} />
    </>,
  ],
  /** Maintenance: a nut on its bolt. */
  bolt: [
    2,
    <>
      <SignDrum of="steel" foot={[0, 0, -8]} r={11} high={2.4} />
      <SignDrum of="main" foot={[0, 0, -5.6]} r={7.6} high={5.4} />
      {[-0.55, 0.3].map((s) => (
        <path
          key={s}
          d={`M${n(16 + s * 9.3)} ${n(16.2 + 5.4 * Math.sqrt(1 - s * s))}v5.4`}
          stroke={colour("main", "top")}
          strokeWidth={1}
        />
      ))}
      <SignDrum of="steel" foot={[0, 0, -0.2]} r={3.8} high={8} />
      {[2, 4.4].map((h) => (
        <ellipse
          key={h}
          cx={16}
          cy={n(16.2 - h)}
          rx={4.5}
          ry={2.5}
          fill="none"
          stroke={colour("steel", "right")}
          strokeWidth={0.7}
          strokeDasharray="7.2 20"
          strokeDashoffset={-1.6}
        />
      ))}
    </>,
  ],
  /** Days: a calendar that stands. */
  calendar: [
    0.5,
    <>
      <SignBox of="steel" from={[-9.5, -2.4, -9]} to={[9.5, 1.6, 9]} />
      <SignSheet
        of="paper"
        corners={[
          [-9.5, 1.6, -9],
          [9.5, 1.6, -9],
          [9.5, 1.6, 4],
          [-9.5, 1.6, 4],
        ]}
      />
      <path
        d={line([
          [-9.5, 1.6, 4],
          [9.5, 1.6, 4],
          [9.5, 1.6, 9],
          [-9.5, 1.6, 9],
        ])}
        fill={colour("main", "left")}
      />
      {[0, 1].flatMap((row) =>
        [-6, -2, 2, 6].map((x) => (
          <Dot
            key={`${row}${x}`}
            on={[x, 1.6, 0.6 - row * 5]}
            r={1.25}
            of={row && x === 2 ? "warm-left" : "steel-left"}
          />
        )),
      )}
    </>,
  ],
  /** People: two who work together. */
  people: [
    1,
    <>
      {(
        [
          [5, -5, "steel"],
          [-4, 4, "main"],
        ] as const
      ).map(([x, y, of]) => (
        <Fragment key={of}>
          <SignDrum of={of} foot={[x, y, -9]} r={5.4} top={3.4} high={9.4} />
          <SignDrum of="warm" foot={[x, y, 1.4]} r={2.9} top={2.9} high={3.6} />
          <SignDrum of={of} foot={[x, y, 5]} r={3.4} top={2.4} high={1.6} />
        </Fragment>
      ))}
    </>,
  ],
  /** Cutting: a sheet with the parts laid out on it. */
  sheet: [
    0,
    <>
      <SignBox of="steel" from={[-11.5, -9, -2]} to={[11.5, 9, 0]} />
      <SignBox of="main" from={[-10, -7.5, 0]} to={[-1, 1.4, 1.8]} />
      <SignBox of="warm" from={[0.8, -7.5, 0]} to={[10, -1.6, 1.8]} />
      <SignBox of="main" from={[-10, 3, 0]} to={[2, 7.5, 1.8]} />
      <SignLine
        of="ink"
        wide={1.2}
        missing
        through={[
          [4, 0.4, 0],
          [10, 0.4, 0],
          [10, 7.5, 0],
          [4, 7.5, 0],
        ]}
      />
    </>,
  ],
} satisfies Record<string, [down: number, drawn: ReactNode]>;

/** The parts of a transformer, rendered in painted steel, copper and porcelain (scripts/signs/parts.py). Each is a picture of its own, 6 to 12 kB, named in depth.css and fetched where it is seen. */
const PARTS = ["core-frame", "top-cover", "tank", "cable-box", "mono-box", "arrester", "fins"] as const;
type Part = (typeof PARTS)[number];
const partOf = (name: SignName | undefined) => (PARTS as readonly string[]).includes(name ?? "");

export type SignName = keyof typeof READY | Part;
/** The names of the ready signs, such as for a choice among them. */
export const SIGNS = [...Object.keys(READY), ...PARTS] as SignName[];

export interface SignProps {
  /** One of the ready signs. The parts of a transformer (`tank`, `fins` and so on) are pictures in Hadi's green. */
  name?: SignName;
  /** The application's own model, out of `SignBox`, `SignDrum`, `SignTurns`, `SignLine` and `SignSheet`, in place of `name`. */
  children?: ReactNode;
  /** Moves the model down on its sheet, to bring its middle to the middle. */
  down?: number;
  /** Only where it stands alone, without words beside it. */
  label?: string;
  /** Its height and width in pixels, where the place has none for it. */
  size?: number;
  className?: string;
}
/** A small model of a thing from the application's own work, seen from one corner in one light. It names a page or a kind of thing, and never a state. */
export function Sign({ name, children, down, label, size, className }: SignProps) {
  const part = !children && partOf(name),
    [ready, drawn] = name && name in READY ? READY[name as keyof typeof READY] : [0, null];
  return (
    <svg
      className={cx("hd-sign", className)}
      viewBox="0 0 32 32"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-part={part ? name : undefined}
      style={size ? { inlineSize: size, blockSize: size } : undefined}
    >
      {!part && <g transform={`translate(0 ${down ?? ready})`}>{children ?? drawn}</g>}
    </svg>
  );
}
