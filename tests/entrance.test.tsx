import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Entrance, HadiProvider, Logo, LogoOpens, type LogoPart } from "../src";
import {
  box,
  folded,
  grow,
  joined,
  many,
  move,
  type Place,
  type Put,
  type Scene,
  scene,
  tip,
  turn,
} from "../src/scene";
import { STEP } from "../src/scene/kit";
import racks from "../src/scene/racks";
import transformers from "../src/scene/transformers";
import { SignInPage } from "../src/templates";

const PARTS: LogoPart[] = [
  { draw: <path d="M0 0h9v9z" fill="#123456" />, dark: <path d="M0 0h9v9z" fill="#abcdef" />, to: [-1, 0] },
  { draw: <path d="M9 9h9v9z" fill="#654321" /> },
];
const stop = vi.fn(),
  sent = vi.fn(),
  play = vi.fn<Scene["play"]>();
const it2 = { ...racks, play };
const door = (come: () => Promise<{ default: Scene }> = async () => ({ default: it2 })) =>
  render(
    <HadiProvider>
      <Entrance scene={come} logo={<Logo name="" parts={PARTS} />}>
        <SignInPage title="Plant" brand={<Logo name="" parts={PARTS} />} onSignIn={sent} />
      </Entrance>
    </HadiProvider>,
  );
const state = () => document.querySelector<HTMLElement>(".hd-entrance")!.dataset.scene,
  inPlace = () => document.querySelector(".hd-entrance-logo .hd-logo");
beforeEach(() => {
  play.mockReset().mockReturnValue(stop);
  stop.mockReset();
  sent.mockReset();
});
afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, "connection");
});

describe("Entrance", () => {
  it("lets a person in before anything of the scene is there, and keeps what was typed when it comes", async () => {
    let come = (_: { default: Scene }) => {};
    door(() => new Promise((r) => (come = r)));
    await userEvent.type(screen.getByLabelText("User name"), "ann");
    await userEvent.type(screen.getByLabelText("Password"), "x{Enter}");
    expect(sent).toHaveBeenCalledWith("ann", "x");
    expect(state()).toBe("comes");
    await new Promise((r) => setTimeout(r, 80));
    come({ default: it2 });
    await waitFor(() => expect(state()).toBe("drawn"));
    expect(screen.getByLabelText<HTMLInputElement>("User name").value).toBe("ann");
    expect(inPlace()).toBeNull();
  });
  it.each([
    ["the computer cannot draw it", async () => ({ default: { ...racks, play: () => null } })],
    ["it does not come", () => Promise.reject(new Error("no net"))],
    [
      "it breaks",
      async () => ({
        default: {
          ...racks,
          play: () => {
            throw new Error("no shader");
          },
        },
      }),
    ],
  ])("the logo stands in its place where %s", async (_, come) => {
    door(come);
    await waitFor(() => expect(state()).toBe("none"));
    expect(inPlace()).not.toBeNull();
    expect(document.querySelector("canvas")).toBeNull();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
  });
  it("fetches nothing for whoever saves their data", async () => {
    Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true });
    const come = vi.fn(async () => ({ default: it2 }));
    door(come);
    await waitFor(() => expect(state()).toBe("none"));
    expect(come).not.toHaveBeenCalled();
  });
  it("puts the logo there when the computer takes the picture back", async () => {
    door();
    await waitFor(() => expect(state()).toBe("drawn"));
    document.querySelector("canvas")!.dispatchEvent(new Event("webglcontextlost"));
    await waitFor(() => expect(inPlace()).not.toBeNull());
    expect(stop).toHaveBeenCalledOnce();
  });
  it("draws no more once somebody is in, and does not begin when they were quicker", async () => {
    const first = door();
    await waitFor(() => expect(state()).toBe("drawn"));
    first.unmount();
    expect(stop).toHaveBeenCalledOnce();
    play.mockClear();
    door().unmount();
    await new Promise((r) => setTimeout(r, 120));
    expect(play).not.toHaveBeenCalled();
  });
  it("says where the way in stands, on either side", async () => {
    let told: Parameters<Scene["play"]>[0] | undefined;
    play.mockImplementation((s) => {
      told = s;
      return stop;
    });
    const at = (left: number, right: number) => ({
      left,
      right,
      top: 0,
      bottom: 100,
      width: right - left,
      height: 100,
    });
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return (this.classList.contains("hd-signin") ? at(...where) : at(0, 1000)) as DOMRect;
    });
    let where: [number, number] = [600, 1000];
    door();
    await waitFor(() => expect(told).toBeDefined());
    expect(told!.covered()).toBeCloseTo(0.4);
    where = [0, 400];
    expect(told!.covered()).toBeCloseTo(-0.4);
  });
});

/** jsdom knows no animations, so React listens there for the older name. */
const ended = (e: Element) =>
  ["animationend", "webkitAnimationEnd"].forEach((n) => fireEvent(e, new Event(n, { bubbles: true })));

describe("Logo", () => {
  it("keeps the drawing and its colours, and names itself once", () => {
    render(
      <HadiProvider>
        <Logo name="Plant" parts={PARTS} box="0 0 64 32" size={40} />
      </HadiProvider>,
    );
    const logo = screen.getByRole("img", { name: "Plant" });
    expect(logo).toHaveAttribute("width", "80");
    expect([...logo.querySelectorAll("path")].map((p) => p.getAttribute("fill"))).toEqual([
      "#123456",
      "#abcdef",
      "#654321",
    ]);
    expect(logo.querySelectorAll("[data-part]")).toHaveLength(1);
    expect(logo).toHaveAttribute("data-moves", "lives");
  });
  it("comes into its place once, and then lives; work that begins meanwhile ends the coming", () => {
    const { rerender } = render(<Logo name="Plant" parts={PARTS} opens />);
    const logo = screen.getByRole("img", { name: "Plant" });
    expect(logo).toHaveAttribute("data-moves", "opens");
    const parts = [{ playState: "finished" }, { playState: "running" }];
    Object.assign(logo, { getAnimations: () => parts });
    ended(logo.querySelector("g")!);
    expect(logo).toHaveAttribute("data-moves", "opens");
    parts[1]!.playState = "finished";
    ended(logo.querySelector("g")!);
    expect(logo).toHaveAttribute("data-moves", "lives");
    rerender(<Logo key="2" name="Plant" parts={PARTS} opens />);
    rerender(<Logo key="2" name="Plant" parts={PARTS} opens moves="works" />);
    expect(screen.getByRole("img")).toHaveAttribute("data-moves", "works");
    rerender(<Logo key="2" name="Plant" parts={PARTS} opens />);
    expect(screen.getByRole("img")).toHaveAttribute("data-moves", "lives");
  });
  it("lives at once where its coming was over before the page came alive, or where nothing moves", () => {
    const all = [{ playState: "finished" }];
    Object.assign(Element.prototype, { getAnimations: () => all });
    try {
      render(<Logo name="Late" parts={PARTS} opens />);
      expect(screen.getByRole("img", { name: "Late" })).toHaveAttribute("data-moves", "lives");
      all[0]!.playState = "running";
      render(<Logo name="In time" parts={PARTS} opens />);
      expect(screen.getByRole("img", { name: "In time" })).toHaveAttribute("data-moves", "opens");
    } finally {
      Reflect.deleteProperty(Element.prototype, "getAnimations");
    }
  });
  it("takes the application's own movements for every part but those that stay", () => {
    const wave = "wave 5.5s calc(var(--n) * 90ms) infinite";
    render(
      <Logo name="Plant" parts={[...PARTS, { draw: <path d="M0 30h9" />, stays: true }]} motion={{ lives: wave }} />,
    );
    const moving = screen.getByRole("img").querySelectorAll<SVGGElement>("[data-part]");
    expect(moving).toHaveLength(2);
    expect(moving[1]!.style.getPropertyValue("--hd-logo-lives")).toBe(wave);
    expect(moving[1]!.style.getPropertyValue("--hd-logo-works")).toBe("");
    // Hadi's own movement for what is left out goes along `to`: a part without one rises a little.
    expect(moving[1]!.style.getPropertyValue("--y")).toBe("-0.6");
  });
  it("takes a picture too", () => {
    render(<Logo name="Plant" src="/a.svg" darkSrc="/b.svg" moves="still" />);
    expect(screen.getByRole("img", { name: "Plant" }).querySelectorAll("img")).toHaveLength(2);
  });
  it("says that the application opens, and says nothing while it only lies over it", () => {
    const { rerender } = render(<LogoOpens name="المصنع" parts={PARTS} />, {
      wrapper: ({ children }) => <HadiProvider locale="ar-EG">{children}</HadiProvider>,
    });
    expect(screen.getByRole("status")).toHaveTextContent("يفتح المصنع");
    rerender(<LogoOpens over name="المصنع" parts={PARTS} />);
    expect(screen.queryByRole("status")).toBeNull();
    const over = document.querySelector(".hd-opens-over")!;
    fireEvent.animationEnd(over);
    fireEvent(over, new Event("webkitAnimationEnd", { bubbles: true }));
    expect(document.querySelector(".hd-opens")).toBeNull();
    rerender(<LogoOpens name="المصنع" parts={PARTS} />);
    expect(screen.getByRole("status")).toHaveTextContent("يفتح المصنع");
  });
  it("moves nothing where less movement is asked for", () => {
    const css = readFileSync("src/styles/entrance.css", "utf8"),
      calm = css.replace(/@media ?\(prefers-reduced-motion: ?no-preference\) ?\{[\s\S]*?\n(?=@keyframes)/, "");
    expect(css.match(/animation: ?(?:hd-|var\(--hd-logo-)/g)!.length).toBeGreaterThan(3);
    expect(calm).not.toMatch(/animation:(?!none)/);
  });
});

/** What stands there at one moment. */
const stands = (it: Scene, t: number) => {
  const all: { shape: object; at: Place }[] = [];
  const put: Put = (shape, _, ...at) => all.push({ shape, at: joinedPlace(at) });
  it.draw(t, put);
  return all;
};
const joinedPlace = (at: Place[]) => {
  // Where three corners of a thing come to: enough to know its place.
  const probe = joined([[{ places: [0, 0, 0, 1, 0, 0, 0, 1, 0], out: [1, 0, 0, 1, 0, 0, 1, 0, 0] }, ...at]]);
  return new Float32Array(probe.places);
};
describe.each([
  ["racks", racks],
  ["transformers", transformers],
])("the scene of %s", (_, it2) => {
  it("runs from its last moment into its first: nothing jumps", () => {
    const [last, first] = [stands(it2, it2.round - 0.001), stands(it2, 0.001)];
    // A belt whose rollers went on by exactly one looks as it did.
    const near = (d: number) => Math.min(Math.abs(d), Math.abs(Math.abs(d) - STEP)),
      far = (a: Place, b: Place) => Math.max(...a.map((v, i) => near(v - b[i]!)));
    // What stays far behind or beside the picture may come and go.
    const seen = (at: Place) => Math.abs(at[0]!) < 16 && at[2]! > -12 && at[2]! < 20;
    for (const [from, to] of [
      [last, first],
      [first, last],
    ] as const)
      for (const { shape, at } of from.filter((x) => seen(x.at)))
        expect(Math.min(...to.filter((x) => x.shape === shape).map((x) => far(x.at, at)))).toBeLessThan(0.1);
  });
  it("stays light: few things to draw, and every number is one", () => {
    for (let t = 0; t < it2.round; t += 0.1) {
      const all = stands(it2, t);
      expect(all.length).toBeLessThan(200);
      expect(all.every(({ at }) => at.every(Number.isFinite))).toBe(true);
    }
    expect(it2.held).toBeLessThan(it2.round);
  });
  it("makes its shapes once", () => {
    const shapes = new Set<object>();
    for (let t = 0; t < it2.round; t += 0.05) for (const { shape } of stands(it2, t)) shapes.add(shape);
    expect(shapes.size).toBeLessThan(140);
  });
});
describe("shapes of a scene", () => {
  const wide = (s: { places: number[] }, axis: number) => {
    const all = s.places.filter((_, i) => i % 3 === axis);
    return [Math.min(...all), Math.max(...all)].map((v) => Math.round(v * 1000) / 1000);
  };
  it("have the size that was asked for", () => {
    expect([0, 1, 2].map((a) => wide(box(3, 2, 1), a))).toEqual([
      [-1.5, 1.5],
      [-1, 1],
      [-0.5, 0.5],
    ]);
    expect(box(3, 2, 1)).toBe(box(3, 2, 1));
    expect(box(1, 1, 1, 0).places).toHaveLength(108);
    const tray = folded(
      [
        [-1, 1],
        [-1, 0],
        [1, 0],
        [1, 1],
      ],
      0.1,
      5,
    );
    expect(wide(tray, 0)).toEqual([0, 5]);
    expect(wide(tray, 2)).toEqual([-1.05, 1.05]);
  });
  it("stand up on the end that was near, and look out also when they are drawn longer", () => {
    expect(wide(joined([[box(2, 0.2, 0.2, 0), tip(Math.PI / 2), move(1, 0, 0)]]), 1)).toEqual([0, 2]);
    const long = many(box(1, 1, 1, 0), [grow(4, 1, 1), move(9, 0, 0)]);
    expect(long.places).toHaveLength(216);
    const slope = joined([[box(1, 1, 1, 0), grow(4, 1, 1), turn(Math.PI / 4)]]);
    for (let i = 0; i < slope.out.length; i += 3) expect(Math.hypot(...slope.out.slice(i, i + 3))).toBeCloseTo(1);
  });
  it("gives nothing where the browser has no way to draw", () => {
    const canvas = document.createElement("canvas");
    canvas.getContext = () => null;
    expect(scene({ round: 1, held: 0, draw: () => {} }).play({ canvas, paint: vi.fn(), covered: () => 0 })).toBeNull();
  });
});
