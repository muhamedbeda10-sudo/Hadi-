import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as H from "../src";
import * as A from "../src/core/arranged";
import { wordPlace } from "../src/core/dates";
import * as S from "../src/core/sight";

const show = (ui: ReactElement, p: Partial<H.HadiConfig> = {}) =>
  render(
    <H.HadiProvider theme="light" {...p}>
      <H.ToastProvider>{ui}</H.ToastProvider>
    </H.HadiProvider>,
  );
beforeEach(() => localStorage.clear());
afterEach(() => vi.useRealTimers());

const YEAR: H.Sight = { first: "2026-12-01", months: 6, cut: "month" };

describe("the time in sight", () => {
  it("is cut finer step by step, and the month that was meant stays in it", () => {
    const steps = [YEAR];
    for (let n = S.into(YEAR, "2027-03-01"); n; n = S.into(n, "2027-03-01")) steps.push(n);
    expect(steps.map((s) => [s.cut, s.months])).toEqual([
      ["month", 6],
      ["half", 4],
      ["week", 2],
      ["day", 1],
    ]);
    expect(steps.every((s) => S.monthsOf(s).includes("2027-03-01"))).toBe(true);
    expect(steps.at(-1)!.first).toBe("2027-03-01");
  });
  it("has periods that hold every day once, also in a leap February", () => {
    for (const cut of S.CUTS) {
      const all = S.periodsOf({ first: "2028-01-01", months: 3, cut });
      expect(all[0]!.first).toBe("2028-01-01");
      expect(all.at(-1)!.last).toBe("2028-03-31");
      all.slice(1).forEach((p, i) => {
        expect(Date.parse(p.first) - Date.parse(all[i]!.last)).toBe(86_400_000);
      });
    }
    expect(S.periodsOf({ first: "2028-02-01", months: 1, cut: "day" })).toHaveLength(29);
  });
  it("is the same out of an address, and an address that does not fit is the whole", () => {
    const now = S.into(YEAR, "2027-02-01")!;
    expect(S.sightOf(S.written(now), YEAR)).toEqual(now);
    for (const said of ["", "2030-01.1.day", "2027-02.9.day", "2027-13.1.day", "2027-02.1.hour", "x.y.z"])
      expect(S.sightOf(said, YEAR)).toBe(YEAR);
  });
  it("goes aside no further than the whole has", () => {
    const now: H.Sight = { first: "2027-04-01", months: 2, cut: "week" };
    expect(S.beside(YEAR, now, 1)).toBeNull();
    expect(S.beside(YEAR, now, -1)!.first).toBe("2027-02-01");
  });
  it("makes only the steps the application has figures for", () => {
    expect(S.into(YEAR, "2027-01-01", ["month", "week"])!.cut).toBe("week");
  });
});

const Time = ({ onOpen }: { onOpen?: () => void }) => {
  const near = H.useNearer(YEAR),
    all = H.periodsOf(near.now);
  return (
    <H.Chart
      title="Made"
      labels={all.map((p) => p.first)}
      series={[
        { name: "In", values: all.map((_, i) => i) },
        { name: "Need", as: "line", values: all.map(() => 3) },
      ]}
      time={{ near, days: all.map((p) => p.first) }}
      onOpen={onOpen}
    />
  );
};
describe("Chart", () => {
  it("draws a line over bars on one axis, and says both for a label", () => {
    const { container } = show(<Time />);
    expect(container.querySelectorAll(".hd-plot .hd-line")).toHaveLength(1);
    expect(screen.getByRole("button", { name: /^2027-01-01: In 1.*Need 3/ })).toBeInTheDocument();
  });
  it("goes into a month by a press and comes out by the path; with rows to open the press opens them", async () => {
    const user = userEvent.setup(),
      first = show(<Time />);
    await user.click(screen.getByRole("button", { name: /^2027-02-01:/ }));
    expect(screen.getByRole("button", { name: /^2027-02-16:/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /All 6 months/ }));
    expect(screen.queryByRole("button", { name: /^2027-02-16:/ })).toBeNull();
    first.unmount();
    const opened = vi.fn();
    show(<Time onOpen={opened} />);
    await user.click(screen.getByRole("button", { name: /^2027-02-01:/ }));
    expect(opened).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: /^2027-02-16:/ })).toBeNull();
  });
  it("chooses a moment with the slider and by a press", async () => {
    const Moment = () => {
      const [at, setAt] = useState(0);
      return (
        <H.Chart
          title={`At ${at}`}
          kind="stacked"
          labels={["a", "b", "c"]}
          series={[{ name: "Wait", values: [3, 2, 1] }]}
          choose={{ at, onChange: setAt, label: "Which day" }}
        />
      );
    };
    show(<Moment />);
    fireEvent.change(screen.getByRole("slider", { name: "Which day" }), { target: { value: "2" } });
    expect(screen.getByText("At 2")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /^b:/ }));
    expect(screen.getByText("At 1")).toBeInTheDocument();
  });
  it("keeps every figure in its table, and a dash for what is not known", async () => {
    show(<H.Chart title="T" labels={["a", "b"]} series={[{ name: "N", values: [-4, null], alarm: true }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Show as a table" }));
    const cells = within(screen.getByRole("table")).getAllByRole("cell");
    expect(cells.map((c) => c.textContent)).toEqual(["-4", "—"]);
  });
});

describe("RingChart and LyingBars", () => {
  it("say each part and the whole, and gather the small ones", () => {
    show(
      <H.RingChart
        label="Parts"
        noun="orders"
        items={[30, 20, 10, 9, 8, 7, 6].map((value, i) => ({ label: `P${i}`, value }))}
      />,
    );
    expect(screen.getByText("90")).toBeInTheDocument();
    expect(screen.queryByText("P6")).toBeNull();
    expect(screen.getByText("13")).toBeInTheDocument();
  });
  it("write a dash for what is not known", () => {
    show(<H.LyingBars label="Who" unit="h" items={[{ label: "A", value: null }]} />);
    expect(screen.getByRole("list", { name: "Who" })).toHaveTextContent("A—");
  });
});

const flow = (onOpen = vi.fn()) => (
  <H.FlowChart
    title="Flow"
    columns={["When", "Where", "Whom"]}
    noun="orders"
    onOpen={onOpen}
    marked={{ rows: [1, 2], name: "Free" }}
    nodes={[
      { id: "w", column: 0, name: "This week" },
      { id: "s", column: 1, name: "Short", tone: "danger" },
      { id: "x", column: 1, name: "Nothing in it" },
      { id: "n", column: 2, name: "North" },
    ]}
    links={[
      { from: "w", to: "s", rows: [1, 2, 3] },
      { from: "s", to: "n", rows: [1, 2, 3] },
    ]}
  />
);
describe("figures that are not whole", () => {
  const ring = (values: (number | null)[]) =>
    show(<H.RingChart label="Ring" items={values.map((value, i) => ({ label: `Part ${i}`, value }))} />).container;
  it("gives no shares of a whole that is not known, and names what is missing from it", () => {
    for (const odd of [null, -10]) {
      const { textContent } = ring([30, odd, 10]);
      expect(textContent).not.toMatch(/%/);
      expect(textContent).not.toMatch(/40/);
      expect(textContent).toContain("Part 1");
      document.body.innerHTML = "";
    }
    expect(ring([30, 10]).textContent).toMatch(/75%/);
  });
  it("writes no figure over a bar that would be half of it", () => {
    const { container } = show(
      <H.Chart
        title="Stacked"
        kind="stacked"
        figures
        labels={["a", "b", "c", "d"]}
        series={[
          { name: "One", values: [5, 2, 4, null] },
          { name: "Two", values: [-3, null, 3, null] },
        ]}
      />,
    );
    expect([...container.querySelectorAll(".hd-plot-n")].map((x) => x.textContent)).toEqual(["", "", "7", ""]);
  });
  it("fits its frame, unless one goes into it or reads it name by name", () => {
    const labels = Array.from({ length: 180 }, (_, i) => `${i}`),
      wide = (p: Partial<H.ChartProps>) => {
        const { container, unmount } = show(
          <H.Chart title="Long" labels={labels} series={[{ name: "One", values: labels.map(Number) }]} {...p} />,
        );
        const w = Number(container.querySelector(".hd-hit")!.closest("svg")!.getAttribute("width"));
        unmount();
        return w;
      };
    expect(wide({ sees: 0 })).toBeGreaterThan(wide({}));
    expect(wide({ names: true })).toBeGreaterThan(wide({}));
  });
});

describe("FlowChart", () => {
  it("counts the things themselves, leaves out what is empty, and opens by the keyboard", async () => {
    const opened = vi.fn();
    show(flow(opened));
    expect(screen.queryByRole("button", { name: /Nothing in it/ })).toBeNull();
    screen.getByRole("button", { name: /^3 Short/ }).focus();
    await userEvent.keyboard("{Enter}");
    expect(opened).toHaveBeenCalledWith("s", [1, 2, 3]);
  });
  it("is the same as a table", async () => {
    show(flow());
    await userEvent.click(screen.getByRole("button", { name: "Show as a table" }));
    const row = screen.getByRole("row", { name: /North/ });
    expect(
      within(row)
        .getAllByRole("cell")
        .map((c) => c.textContent),
    ).toEqual(["3", "2", "3"]);
  });
});

describe("LinkMap", () => {
  it("leaves out a tie that leads nowhere, and lives with a circle", async () => {
    const opened = vi.fn();
    const { container } = show(
      <H.LinkMap
        title="Map"
        columns={[{ name: "From" }, { name: "To" }]}
        pieces={[
          { id: "a", column: 0, face: "A" },
          { id: "b", column: 1, face: "B", holds: true },
        ]}
        ties={[
          { from: "a", to: "b" },
          { from: "b", to: "a" },
          { from: "a", to: "gone" },
          { from: "a", to: "a" },
        ]}
        onOpen={opened}
      />,
    );
    expect(container.querySelectorAll(".hd-tie")).toHaveLength(2);
    await userEvent.click(screen.getByRole("button", { name: "A" }));
    expect(opened).toHaveBeenCalledWith("a");
  });
});

const rows = Array.from({ length: 300 }, (_, i) => `R${i}`);
const draw = (r: string) => ({
  name: r,
  dates: (
    <>
      <H.DateSpan from="2027-01-05" to="2027-01-20" label="Runs" />
      <H.DateDot day="2027-01-02" mark="d" label="Comes" />
      <H.DateDot day="2030-01-02" mark="far" label="Never seen" />
    </>
  ),
});
describe("DateRows", () => {
  it("draws only the rows in sight, and says how many there are", () => {
    const { container } = show(
      <H.DateRows
        label="Time"
        rows={rows}
        rowKey={(r) => r}
        time={YEAR}
        names={{ head: "Row" }}
        draw={draw}
        onOpen={() => {}}
      />,
    );
    expect(screen.getByRole("grid", { name: "Time" })).toHaveAttribute("aria-rowcount", "301");
    expect(container.querySelectorAll("[data-row]").length).toBeLessThan(60);
    expect(screen.queryByRole("button", { name: "Never seen" })).toBeNull();
  });
  it("opens a row, and a mark by its own name; the arrows go from row to row", async () => {
    const opened = vi.fn();
    show(
      <H.DateRows
        label="Time"
        rows={rows}
        rowKey={(r) => r}
        time={YEAR}
        names={{ head: "Row" }}
        draw={draw}
        onOpen={opened}
      />,
    );
    await userEvent.click(screen.getAllByRole("button", { name: "Comes" })[0]!);
    expect(opened).toHaveBeenLastCalledWith("R0", "d");
    screen.getByRole("button", { name: /^R0/ }).focus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(opened).toHaveBeenLastCalledWith("R1", "");
  });
  it("goes with the button into the month of today while its line is in sight, else into the first in sight", async () => {
    const wide = { left: 0, right: 1000, width: 1000, top: 0, bottom: 500, height: 500 };
    for (const [line, month] of [
      [700, "2027-09"],
      [1200, "2027-01"],
    ] as const) {
      const rects = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        return (this.matches(".hd-dates-now") ? { ...wide, left: line } : wide) as DOMRect;
      });
      const into = vi.fn(),
        now = { first: "2027-01-01", months: 12, cut: "month" } as const;
      const { unmount } = show(
        <H.DateRows
          label="Time"
          rows={rows}
          rowKey={(r) => r}
          time={now}
          near={{ whole: now, now, path: [now], deeper: true, into, out: () => {}, aside: () => {}, turned: null }}
          today="2027-09-10"
          names={{ head: "Row", wide: 0 }}
          draw={draw}
          onOpen={() => {}}
        />,
      );
      await userEvent.click(document.querySelector(".hd-where-ways > button:last-child")!);
      expect(into).toHaveBeenLastCalledWith(`${month}-01`);
      unmount();
      rects.mockRestore();
    }
  });
  it("leaves Escape to the dialog it stands in where nothing is said, and takes it where something is", async () => {
    for (const tell of [undefined, () => "Said"]) {
      const close = vi.fn();
      const { unmount } = show(
        <H.Dialog open title="Rows" onClose={close}>
          <H.DateRows
            label="Time"
            rows={rows}
            rowKey={(r) => r}
            time={YEAR}
            names={{ head: "Row" }}
            draw={draw}
            tell={tell}
            onOpen={() => {}}
          />
        </H.Dialog>,
      );
      screen.getByRole("button", { name: /^R0/ }).focus();
      await userEvent.keyboard("{ArrowDown}{Escape}");
      expect(close).toHaveBeenCalledTimes(tell ? 0 : 1);
      await userEvent.keyboard("{Escape}");
      expect(close).toHaveBeenCalledTimes(tell ? 1 : 2);
      unmount();
    }
  });
  it("names the days of a map by their number, in Arabic too", () => {
    show(
      <H.DateRows
        by="periods"
        label="Map"
        rows={["R"]}
        rowKey={(r) => r}
        time={{ first: "2027-02-01", months: 1, cut: "day" }}
        names={{ head: "Row" }}
        draw={() => ({ name: "R", dates: null })}
        onOpen={() => {}}
      />,
      { locale: "ar-EG" },
    );
    const last = document.querySelectorAll(".hd-dates-cut");
    expect(last).toHaveLength(28);
    expect(last[27]!.lastElementChild!.textContent).toBe("28");
  });
});

describe("Facing", () => {
  it("ticks the better figure in words too, ticks none where they are equal, and leaves out what neither has", () => {
    show(
      <H.Facing
        label="Two"
        a={{ name: "A" }}
        b={{ name: "B" }}
        verdict="A is earlier."
        facts={[
          { name: "Days", a: "6", b: "12", n: [6, 12], better: "less" },
          { name: "Same", a: "3", b: "3", n: [3, 3], better: "less" },
          { name: "Empty", a: null, b: null },
        ]}
      />,
    );
    expect(document.querySelectorAll("[data-better]")).toHaveLength(1);
    expect(screen.queryByText("Empty")).toBeNull();
    expect(screen.getByText("A is earlier.")).toBeInTheDocument();
  });
});

describe("the rows of a person's cards", () => {
  const full = (all: A.CardRow[]) => all.every((r) => r.cards.reduce((n, c) => n + c.span, 0) === A.WIDE);
  let base: A.CardRow[] = [];
  for (const [id, kind] of [
    ["a", "figure"],
    ["b", "figure"],
    ["c", "bars"],
    ["d", "ring"],
    ["e", "own"],
  ] as const)
    base = A.addCard(base, { id, of: id, kind });
  it("always fill the width, whatever is done", () => {
    expect(base.map((r) => r.cards.map((c) => c.id))).toEqual([["a", "b"], ["c", "d"], ["e"]]);
    let now = base;
    const ids = ["a", "b", "c", "d", "e"],
      nth = (i: number, n: number) => (i * 7 + 3) % n;
    for (let i = 0; i < 200; i++) {
      const id = ids[nth(i, 5)]!;
      now = [
        () => A.stepCard(now, id, i % 3 ? 1 : -1),
        () => A.widerCard(now, id, i % 2 ? 1 : -1),
        () => A.moveCard(now, id, { row: nth(i, now.length), at: i % 4 ? 0 : null, after: i % 2 === 0 }),
        () => A.turnCard(now, id, id === "e" ? "own" : "bars"),
      ][i % 4]!();
      expect(full(now)).toBe(true);
      expect(
        A.cardsOf(now)
          .map((c) => c.id)
          .sort(),
      ).toEqual(ids);
      expect(now.every((r) => r.cards.length <= A.BESIDE_MOST && r.cards.every((c) => c.span >= A.NARROWEST))).toBe(
        true,
      );
    }
  });
  it("leave what was there as it was, so that Undo is it", () => {
    const was = JSON.stringify(base);
    A.takeOff(base, "a");
    A.moveCard(base, "a", { row: 1, at: 0, after: false });
    A.heighten(base, 0, 400);
    expect(JSON.stringify(base)).toBe(was);
  });
  it("read anything that was kept without breaking", () => {
    for (const kept of [null, 5, "x", {}, [null], [{ cards: 3 }], [{ cards: [null, { id: "a" }] }]])
      expect(A.rowsOf(kept, () => true)).toEqual([]);
    expect(A.rowsOf(JSON.parse(JSON.stringify(base)), () => true)).toEqual(base);
    const odd = A.rowsOf([{ high: 99999, cards: [{ id: "a", of: "a", kind: "bars", span: 3 }] }], (of) => of === "a");
    expect(odd).toEqual([{ high: A.HIGH, cards: [{ id: "a", of: "a", kind: "bars", span: 12 }] }]);
  });
});

function Own() {
  const [value, setValue] = useState<H.CardRow[]>([]);
  return (
    <H.OwnDashboard
      value={value}
      onChange={setValue}
      cards={[
        { id: "late", title: "Late orders", figure: { value: "23" } },
        { id: "made", title: "Finished", data: { labels: ["w1", "w2"], series: [{ name: "n", values: [1, 2] }] } },
      ]}
    />
  );
}
describe("OwnDashboard", () => {
  it("opens the bar that was pressed where two labels are the same", () => {
    const opened: number[] = [];
    const { container } = show(
      <H.OwnDashboard
        cards={[
          {
            id: "days",
            title: "Days",
            data: {
              labels: ["Mon", "Tue", "Mon", "Tue"],
              series: [{ name: "Made", values: [1, 2, 3, 4] }],
              onOpen: (i) => void opened.push(i),
            },
          },
        ]}
        value={[{ high: 200, cards: [{ id: "one", of: "days", kind: "bars", span: 12 }] }]}
        onChange={() => {}}
      />,
    );
    container.querySelectorAll(".hd-hit").forEach((x) => fireEvent.click(x));
    expect(opened).toEqual([0, 1, 2, 3]);
  });
  it("begins with the cards to choose from, adds, takes off and takes that back", async () => {
    const user = userEvent.setup();
    show(<Own />);
    await user.click(screen.getByRole("button", { name: /Late orders/ }));
    expect(screen.getByText("23")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Arrange" }));
    await user.click(screen.getByRole("button", { name: "Take Late orders off" }));
    expect(document.querySelector(".hd-mine-card")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(document.querySelectorAll(".hd-mine-card")).toHaveLength(1);
  });
});

describe("Wall", () => {
  const wall = (onLeave = vi.fn()) => (
    <H.Wall
      name="t"
      every={10}
      onLeave={onLeave}
      pages={[
        { id: "a", label: "First", show: () => <p>one</p> },
        { id: "b", label: "Second", show: () => <p>two</p> },
      ]}
    />
  );
  it("turns by itself, holds when asked, and Escape leaves it once", () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const left = vi.fn();
    show(wall(left));
    expect(screen.getByText("one")).toBeInTheDocument();
    vi.advanceTimersByTime(10_100);
    return vi.waitFor(() => {
      expect(screen.getByText("two")).toBeInTheDocument();
      fireEvent.keyDown(document.body, { key: "Escape" });
      fireEvent.keyDown(document.body, { key: "Escape" });
      expect(left).toHaveBeenCalledOnce();
    });
  });
  it("shows what is there when what was kept has every page off, or is no choice at all", () => {
    localStorage.setItem("hadi:wall.t", JSON.stringify({ off: ["a", "b"], every: "x", theme: 3 }));
    show(wall());
    expect(screen.getByText("one")).toBeInTheDocument();
  });
  it("has a list that says how it is good that nothing is on it", () => {
    show(<H.WallRows heads={{ name: "Who", figure: "Held" }} rows={[]} empty="Nobody holds an order" />);
    expect(screen.getByText("Nobody holds an order")).toBeInTheDocument();
  });
});

describe("the word of a span", () => {
  const word = (
    at: [number, number],
    more: object,
    dots: [number, number][],
    taken: [number, number][] = [],
    spans: [number, number][] = [],
  ) => wordPlace(at, { wide: 1000, word: 60, near: false, ...more }, dots, taken, spans);
  it("stays behind the end where no dot lies on it", () => {
    expect(word([100, 300], {}, [])).toEqual({ at: "after" });
    expect(
      word([100, 300], {}, [
        [40, 64],
        [370, 394],
      ]),
    ).toEqual({ at: "after" });
  });
  it("goes inside when a dot lies there, behind the dots when it does not fit, and before the beginning last", () => {
    const dot: [number, number] = [310, 334];
    expect(word([100, 300], {}, [dot])).toEqual({ at: "in" });
    expect(word([260, 300], {}, [dot])).toEqual({ at: "after", by: 34 });
    expect(word([260, 300], {}, [dot, [380, 404]])).toEqual({ at: "after", by: 104 });
    expect(word([260, 300], { wide: 380 }, [dot])).toEqual({ at: "before", by: 6 });
    expect(word([260, 300], {}, [dot], [], [[350, 500]])).toEqual({ at: "before", by: 6 });
    expect(word([260, 300], { wide: 380 }, [dot, [240, 264]])).toEqual({ at: "before", by: 20 });
    expect(word([20, 60], { wide: 120 }, [[60, 84]])).toBeNull();
  });
  it("does not go onto another word or a mark", () => {
    const dot: [number, number] = [310, 334];
    expect(word([100, 300], {}, [dot], [[270, 283]])).toEqual({ at: "after", by: 34 });
    expect(word([260, 300], {}, [dot], [[340, 420]])).toEqual({ at: "after", by: 120 });
    expect(word([260, 300], { wide: 380 }, [dot], [[150, 230]])).toEqual({ at: "before", by: 110 });
  });
  it("does not go to the other side of another span, where it would read as the word of that one", () => {
    const dots: [number, number][] = [
      [310, 334],
      [380, 404],
    ];
    expect(word([260, 300], {}, dots, [], [[350, 376]])).toEqual({ at: "before", by: 6 });
    expect(
      word(
        [260, 300],
        {},
        [...dots, [240, 264]],
        [],
        [
          [350, 376],
          [215, 235],
        ],
      ),
    ).toBeNull();
  });
  it("stands above its own beginning where the row has no other place for it, and only where there is that room", () => {
    const at: [number, number] = [20, 60],
      dots: [number, number][] = [[60, 84]],
      place = (start: [number, number], wide: number, above?: [number, number][]) =>
        wordPlace(start, { wide, word: 60, near: false }, dots, [], [], above);
    expect(place(at, 120)).toBeNull();
    expect(place(at, 120, [])).toEqual({ at: "above", by: 0 });
    // Not cut by the far edge, not on the word of another span, and not in a row that is narrower than the word.
    expect(place([45, 60], 100, [])).toEqual({ at: "above", by: -5 });
    expect(place(at, 120, [[0, 30]])).toBeNull();
    expect(place([20, 60], 50, [])).toBeNull();
    // A free place in the line of the span comes first.
    expect(place(at, 1000, [])).toEqual({ at: "after", by: 24 });
  });
  it("leaves the inside of one near the edge for a dot that lies there", () => {
    expect(word([600, 900], { near: true }, [])).toEqual({ at: "in" });
    expect(word([600, 900], { near: true }, [[850, 874]])).toEqual({ at: "after" });
    expect(word([600, 960], { near: true }, [[900, 924]])).toEqual({ at: "before", by: 6 });
  });
});

describe("what is expected", () => {
  it("goes on dashed in the colour of the line before it, and says so in the names", () => {
    const { container } = render(
      <H.HadiProvider theme="light">
        <H.Chart
          title="The month"
          kind="line"
          labels={["1", "2", "3"]}
          target={{ value: 9, label: "Plan" }}
          series={[
            { name: "Finished", values: [1, 2, null] },
            { name: "Expected", expected: true, values: [1, 2, 4] },
            { name: "Last month", values: [1, 1, 1] },
          ]}
        />
      </H.HadiProvider>,
    );
    const lines = [...container.querySelectorAll(".hd-plot g[data-hue]:has(> .hd-line)")];
    expect(lines.map((g) => g.getAttribute("data-hue"))).toEqual(["ink", "ink", "2"]);
    expect(lines.map((g) => g.hasAttribute("data-expected"))).toEqual([false, true, false]);
    expect(container.querySelectorAll(".hd-legend [data-expected]")).toHaveLength(1);
    // The day that both hold is what happened.
    expect(lines[1]!.querySelectorAll("circle")).toHaveLength(2);
    const says = [...container.querySelectorAll(".hd-hit")].map((r) => r.getAttribute("aria-label"));
    expect(says[1]).toContain("Finished 2");
    expect(says[1]).not.toContain("Expected");
    expect(says[2]).toContain("Expected 4");
    // An earlier day on which it was right is told as well.
    expect(says[0]).toContain("Expected 1");
  });
  it("is told from what happened on bars too", () => {
    const { container } = render(
      <H.HadiProvider theme="light">
        <H.Chart
          title="The month"
          kind="stacked"
          labels={["1", "2"]}
          series={[
            { name: "Finished", values: [3, 2] },
            { name: "Expected", expected: true, values: [null, 2] },
          ]}
        />
      </H.HadiProvider>,
    );
    expect(container.querySelectorAll("rect[data-expected]")).toHaveLength(1);
    expect(container.querySelectorAll(".hd-legend [data-expected]")).toHaveLength(1);
  });
});
