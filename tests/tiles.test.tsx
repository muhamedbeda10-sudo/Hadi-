import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as H from "../src";
import { subjectOf } from "../src/core/explains";
import { contrast, LOOK } from "../src/foundation/tokens.mjs";
import { INK } from "../gallery/looks";
const show = (ui: ReactElement, p: Partial<H.HadiConfig> = {}) =>
  render(
    <H.HadiProvider theme="light" {...p}>
      <H.ToastProvider>{ui}</H.ToastProvider>
    </H.HadiProvider>,
  );

afterEach(() => vi.useRealTimers());

describe("filled tabs", () => {
  const tabs: H.Tab[] = [
    { value: "a", label: "To look at", waits: 1200, icon: <svg data-testid="eye" /> },
    { value: "b", label: "Rows", count: 180, waits: 0 },
    { value: "c", label: "Papers", waits: "2 missing" },
  ];
  it("say a figure only where work waits, and move by the arrows as before", () => {
    const go = vi.fn();
    show(<H.Tabs look="filled" label="Records" tabs={tabs} value="a" onChange={go} />);
    expect(screen.getByRole("tab", { name: "To look at 1,200" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTestId("eye")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Rows" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Papers 2 missing" })).toBeInTheDocument();
    screen.getByRole("tab", { name: "To look at 1,200" }).focus();
    fireEvent.keyDown(screen.getByRole("tab", { name: "To look at 1,200" }), { key: "ArrowRight" });
    expect(go).toHaveBeenCalledWith("b");
  });
  it("keep the count in the usual look, and are links with `href`", () => {
    show(<H.Tabs label="Records" tabs={tabs.map((t) => ({ ...t, href: `#${t.value}` }))} value="b" />);
    expect(screen.getByRole("navigation", { name: "Records" })).toHaveAttribute("data-look", "line");
    expect(screen.getByRole("link", { name: /^Rows ?180$/ })).toHaveAttribute("aria-current", "page");
  });
  it("say nothing for a count that is nothing, and write a count that came as text like any other", () => {
    show(
      <H.Tabs
        look="filled"
        label="Records"
        value="a"
        tabs={["0", "", "1200"].map((waits, i) => ({ value: "abc"[i]!, label: `T${i}`, waits }))}
      />,
    );
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["T0", "T1", "T2 1,200"]);
  });
  it("are explained by their own word, without what waits there", () => {
    show(<H.Tabs look="filled" label="Records" tabs={tabs} value="a" />);
    const words = { Papers: { counts: "The sheets of a day" }, "To look at": { counts: "Rows with a question" } };
    expect(subjectOf(screen.getByRole("tab", { name: "Papers 2 missing" }), words)?.what.title).toBe("Papers");
    expect(subjectOf(screen.getByRole("tab", { name: /To look at/ }), words)?.what.title).toBe("To look at");
  });
});

describe("cards at the top of a page", () => {
  it("are sections named by their finding, with one figure and one button", () => {
    const open = vi.fn();
    show(
      <H.Tiles label="Decide first">
        <H.Tile
          size="tall"
          title="12 orders are late"
          note="The oldest 21 days"
          sign={<H.Sign name="core" />}
          figure={{ value: "160", label: "units left", tone: "danger", onOpen: open }}
          foot="Cutting holds 8"
          action={<H.Button>Call</H.Button>}
        />
        <H.Tile level={3} title="All is in" />
      </H.Tiles>,
    );
    const card = within(screen.getByRole("group", { name: "Decide first" })).getByRole("region", {
      name: "12 orders are late",
    });
    expect(card).toHaveAttribute("data-size", "tall");
    fireEvent.click(within(card).getByRole("button", { name: "160" }));
    expect(open).toHaveBeenCalledTimes(1);
    expect(card.querySelectorAll(".hd-sign")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 3, name: "All is in" })).toBeInTheDocument();
    // Nothing at the foot, no foot.
    expect(screen.getByRole("region", { name: "All is in" }).querySelector("footer")).toBeNull();
  });
  it("draws how far a line has come: past the whole, nothing, not known and no plan are four things", () => {
    show(
      <H.Gauges
        label="Plan"
        items={[
          { label: "Half", done: 50, of: 100 },
          { label: "Over", done: 150, of: 100 },
          { label: "None", done: 0, of: 100 },
          { label: "Unknown", done: null, of: 100 },
          { label: "No plan", done: 5, of: null },
          { label: "Share", done: 25 },
          { label: "Nearly", done: 2999, of: 3000, tone: "success" },
          { label: "Begun", done: 1, of: 3000, hue: 3 },
          { label: "No whole", done: 5, of: 0 },
        ]}
      />,
    );
    const seen = screen
      .getAllByRole("listitem")
      .map((li) => [
        li.querySelector("b")!.textContent,
        li.querySelector("[data-hue]")?.getAttribute("stroke-dasharray") ?? null,
        !!li.querySelector("small"),
      ]);
    expect(seen).toEqual([
      ["50%", "50.00 200", false],
      ["150%", "100.00 200", false],
      ["0%", null, false],
      ["—", null, false],
      ["—", null, true],
      ["25%", "25.00 200", false],
      // Nearly finished is not finished, and begun is not nothing.
      ["99.9%", "94.00 200", false],
      ["0.1%", "1.00 200", false],
      ["—", null, true],
    ]);
    expect([...document.querySelectorAll("[data-hue]")].map((e) => e.getAttribute("data-hue"))).toEqual([
      "0",
      "0",
      "0",
      "success",
      "3",
    ]);
  });
  it("draws no bar for nothing and for not known, whoever wrote the page", () => {
    show(
      <H.LyingBars
        label="Late"
        items={[
          { label: "a", value: 4 },
          { label: "b", value: 0 },
          { label: "c", value: null },
        ]}
      />,
    );
    expect([...document.querySelectorAll(".hd-lying-track > i")].map((i) => i.hasAttribute("data-none"))).toEqual([
      false,
      true,
      true,
    ]);
  });
  it("names what is missing, and fills its rows where it can", () => {
    const at = (n: number) => {
      const { unmount } = show(
        <H.Slots label="Papers" items={Array.from({ length: n }, (_, i) => ({ label: `P${i}`, done: i !== 1 }))} />,
      );
      const cols = screen.getByRole("list").style.getPropertyValue("--in-row"),
        missing = document.querySelectorAll("[data-missing]");
      expect(missing).toHaveLength(n > 1 ? 1 : 0);
      if (n > 1) expect(missing[0]).toHaveTextContent("P1, missing");
      unmount();
      return Number(cols);
    };
    expect([1, 6, 12, 14, 24, 27, 30, 31, 60].map(at)).toEqual([6, 6, 6, 7, 8, 9, 10, 8, 12]);
  });
  it("keeps its words readable over the light at its foot, whatever colour an application has", () => {
    const mix = (a: string, b: string, share: number) =>
      `#${[1, 3, 5]
        .map((i) =>
          Math.round(parseInt(a.slice(i, i + 2), 16) * share + parseInt(b.slice(i, i + 2), 16) * (1 - share))
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")}`;
    const low: string[] = [];
    for (const [name, look] of [
      ["hadi", {}],
      ["ink", INK],
    ] as const)
      for (const side of ["light", "dark"] as const) {
        const c = { ...LOOK[side], ...(look as H.AppLook)[side] } as Record<string, string>;
        for (const brand of [c.brand!, ...(side === "light" ? ["#12305e", "#8a1538"] : ["#ffd83d", "#9cc2ff"])]) {
          const lit = mix(brand, c.surface!, side === "light" ? 0.15 : 0.2);
          for (const word of ["text", "soft", "danger"])
            if (contrast(c[word]!, lit) < 4.5)
              low.push(`${name} ${side} ${brand} ${word} ${contrast(c[word]!, lit).toFixed(2)}`);
        }
      }
    expect(low).toEqual([]);
  });
});

describe("a card for any figure and any link", () => {
  const rest = (el: Element) => {
    vi.useFakeTimers();
    fireEvent.pointerMove(el, { pointerType: "mouse", clientX: 40, clientY: 40 });
    act(() => void vi.advanceTimersByTime(800));
  };
  it("opens over a figure and a link outside a table, and nothing where there is nothing to say", () => {
    show(
      <>
        <H.Figure
          value="342"
          label="finished"
          about={() => ({ title: "This month", facts: [{ label: "Days left", value: "6" }] })}
        />
        <H.About of={{ title: "WO-1042", counts: "Waits for coil" }}>
          <H.Link href="#x">an order</H.Link>
        </H.About>
        <H.About of={() => null}>
          <b>nothing</b>
        </H.About>
        <H.Explains />
      </>,
    );
    rest(screen.getByText("342"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Days left");
    fireEvent.keyDown(document.body, { key: "Escape" });
    screen.getByRole("link").focus();
    fireEvent.keyDown(screen.getByRole("link"), { key: "?" });
    expect(document.querySelector(".hd-meaning-said")).toHaveTextContent("Waits for coil");
    fireEvent.keyDown(document.body, { key: "Escape" });
    rest(screen.getByText("nothing"));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
  it("a figure that is given none any more says nothing, and one with `how` keeps to that", () => {
    const about = { title: "Old", facts: [{ label: "a", value: "1" }] },
      page = (p: Partial<H.FigureProps>) => (
        <H.HadiProvider theme="light">
          <H.Figure value="342" label="finished" {...p} />
        </H.HadiProvider>
      ),
      { rerender } = render(page({ about })),
      said = () => subjectOf(screen.getByText("342"), {})?.what.title;
    expect(said()).toBe("Old");
    rerender(page({}));
    expect(said()).toBeUndefined();
    rerender(page({ about, how: { counts: "All of them" } }));
    expect(said()).toBeUndefined();
  });
  it("marks a day under zero as missing", () => {
    const { container } = show(
      <H.MeaningCard
        of={{ title: "a", course: { label: "Left", names: ["1", "2"], values: [4, -3], bars: true, tone: "success" } }}
      />,
    );
    expect([...container.querySelectorAll("rect.hd-meaning-bars")].map((b) => b.getAttribute("data-tone"))).toEqual([
      "success",
      "danger",
    ]);
  });
  it("draws days as bars with the pace that is needed, and marks the last one that is known", () => {
    const { container } = show(
      <H.MeaningCard
        of={{
          title: "a",
          course: {
            label: "Made",
            names: ["1", "2", "3", "4"],
            values: [10, null, 0, 8],
            bars: true,
            held: { value: 40, label: "Needed 40" },
          },
        }}
      />,
    );
    const bars = [...container.querySelectorAll("rect.hd-meaning-bars")];
    expect(bars).toHaveLength(3);
    expect(bars.map((b) => b.hasAttribute("data-here"))).toEqual([false, false, true]);
    expect(container.querySelector("figcaption")).toHaveTextContent("Needed 40");
    // The line stands higher than the highest bar: the scale reaches it.
    const line = Number(container.querySelector("line[data-held]")!.getAttribute("y1"));
    for (const b of bars) expect(Number(b.getAttribute("y"))).toBeGreaterThan(line);
    expect(line).toBeGreaterThanOrEqual(0);
    // The figure stands over its own bar, at the edge too.
    const last = bars.at(-1)!,
      middle = Number(last.getAttribute("x")) + Number(last.getAttribute("width")) / 2;
    expect(Number(container.querySelector("text[data-here]")!.getAttribute("x"))).toBeCloseTo(middle);
    expect(bars.map((b) => b.getAttribute("data-tone"))).toEqual(["neutral", "neutral", "neutral"]);
    expect(container.querySelector(".hd-stroke")).toBeNull();
  });
  it("the figure of the highest bar stands over it and not on it", () => {
    const { container } = show(
      <H.MeaningCard
        of={{ title: "a", course: { label: "Made", names: ["1", "2"], values: [96, 112], bars: true } }}
      />,
    );
    const foot = Number(container.querySelector("text[data-here]")!.getAttribute("y"));
    expect(foot).toBeLessThan(Number(container.querySelector(".hd-meaning-bars[data-here]")!.getAttribute("y")));
    expect(foot).toBeGreaterThan(10);
  });
  it("the figure of a card at the top has a card of its own", () => {
    const { container } = show(
      <H.Tile
        title="Late"
        figure={{ value: "160", label: "units left", about: { counts: "What is left of them." } }}
      />,
    );
    expect(subjectOf(container.querySelector(".hd-figure")!, {})?.what).toMatchObject({
      counts: "What is left of them.",
    });
  });
  it("says which stage a thing stands in, and that all are done", () => {
    const said = (at: number) => {
      const { container, unmount } = show(
        <H.MeaningCard of={{ title: "a", stages: { names: ["Cut", "Bend", "Weld"], at } }} />,
      );
      const is = [
        container.querySelector(".hd-meaning-stages p")!.textContent,
        [...container.querySelectorAll(".hd-meaning-stages i")].map((i) => i.getAttribute("data-tone")),
      ];
      unmount();
      return is;
    };
    expect(said(1)).toEqual(["Bend2 of 3", ["success", "warning", null]]);
    expect(said(0)).toEqual(["Cut1 of 3", ["warning", null, null]]);
    expect(said(3)).toEqual(["Done3 of 3", ["success", "success", "success"]]);
  });
});
