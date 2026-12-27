import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { StrictMode, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as H from "../src";

// While a table only scrolls, a row that stays keeps the cells it had. Whatever else happens to it, no cell may show an older figure.
interface Row {
  id: string;
  name: string;
  n: number;
  plan: number;
  line: string;
  due: string;
}
const rowsOf = (seed = 0): Row[] =>
  Array.from({ length: 14 }, (_, i) => ({
    id: `WO-${i}`,
    name: `Tank ${(i * 7) % 14}`,
    n: (i * 37 + seed) % 100,
    plan: 100 + i,
    line: "ABC"[i % 3]!,
    due: `2026-12-${10 + i}`,
  }));
const columnsOf = (now: string, about: string): H.Column<Row>[] => [
  { id: "id", header: "Order", value: (r) => r.id, pinned: true, width: 120 },
  { id: "line", header: "Line", value: (r) => r.line, pinned: true, width: 80 },
  { id: "name", header: "Name", value: (r) => r.name, now: now === "name" },
  { id: "n", header: "Done", kind: "number", value: (r) => r.n, bar: {}, now: now === "n", group: "Figures" },
  {
    id: "plan",
    header: "Plan",
    kind: "number",
    value: (r) => r.plan,
    applies: (r) => r.line !== "B",
    group: "Figures",
  },
  { id: "due", header: "Due", kind: "date", value: (r) => r.due },
  { id: "told", header: "Told", value: (r) => r.id, cell: (r) => <em>{`${about} ${r.n}`}</em> },
];
interface Setting {
  rows: Row[];
  now: string;
  about: string;
  locale: "en" | "ar";
  textSize: "usual" | "large";
  openKey: string | null;
}
let kept = new Map<string, unknown>();
const store = { read: (k: string) => kept.get(k), write: (k: string, v: unknown) => void kept.set(k, v) };
const table = (s: Setting) => (
  <StrictMode>
    <H.HadiProvider theme="light" locale={s.locale} textSize={s.textSize} store={store}>
      <H.DataTable
        name="cells"
        label="Orders"
        rows={s.rows}
        rowKey={(r) => r.id}
        columns={columnsOf(s.now, s.about)}
        openKey={s.openKey}
        onOpen={() => {}}
        bulk={() => null}
      />
    </H.HadiProvider>
  </StrictMode>
);
/** What an element says, with its attributes in the order of the alphabet: one that was added later stands last. */
const plain = (el: Element): string =>
  `${el.tagName} ${[...el.attributes]
    .map((a) => `${a.name}=${a.value}`)
    .filter((a) => a !== "style=")
    .sort()
    .join(" ")} [${[...el.childNodes].map((n) => (n instanceof Element ? plain(n) : n.textContent)).join("|")}]`;
const cellsIn = (box: Element) =>
  [...box.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("[data-column]")].map(plain));

afterEach(() => {
  cleanup();
  kept = new Map();
  vi.unstubAllGlobals();
});

describe("the cells of a table are those of a table drawn anew", () => {
  it.each([1, 2, 3])(
    "after any run of changes (%i)",
    (seed) => {
      let turn = seed * 7919;
      const pick = (n: number) => ((turn = (turn * 48271) % 2147483647) >> 7) % n;
      let s: Setting = { rows: rowsOf(), now: "", about: "a", locale: "en", textSize: "usual", openKey: null };
      const { container, rerender } = render(table(s)),
        again = (next: Partial<Setting>) => rerender(table((s = { ...s, ...next })));
      const heads = () => [...container.querySelectorAll<HTMLElement>("thead tr:last-child th[data-column]")];
      const steps: Record<string, () => void> = {
        tick: () => fireEvent.click(container.querySelectorAll("tbody input")[pick(3)]!),
        sort: () => fireEvent.click(heads()[pick(heads().length)]!.querySelector(".hd-th-sort")!),
        wider: () => {
          const grip = heads()[pick(heads().length)]!.querySelector(".hd-grip")!;
          fireEvent.keyDown(grip, { key: "ArrowRight" });
        },
        figure: () => again({ rows: s.rows.map((r, i) => (i === pick(14) ? { ...r, n: pick(400) } : r)) }),
        // The same objects with another figure in them, as some applications do.
        inPlace: () => {
          s.rows[pick(14)]!.n = pick(300);
          again({ rows: [...s.rows] });
        },
        same: () => {
          s.rows[pick(14)]!.n = pick(300);
          again({});
        },
        anew: () => again({ rows: rowsOf(pick(90)) }),
        now: () => again({ now: ["", "name", "n"][pick(3)]! }),
        about: () => again({ about: "abc"[pick(3)]! }),
        words: () => again({ locale: s.locale === "en" ? "ar" : "en" }),
        size: () => again({ textSize: s.textSize === "usual" ? "large" : "usual" }),
        open: () => again({ openKey: `WO-${pick(14)}` }),
      };
      const names = Object.keys(steps),
        met = new Set<string>();
      for (let i = 0; i < 60; i++) {
        const name = names[pick(names.length)]!;
        met.add(name);
        steps[name]!();
        const fresh = render(table(s));
        expect(cellsIn(container), `step ${i}: ${name}`).toEqual(cellsIn(fresh.container));
        fresh.unmount();
      }
      expect(met.size).toBe(names.length);
    },
    30_000,
  );
  it("a column that is hidden or moved, and one that comes back", () => {
    const s: Setting = { rows: rowsOf(), now: "", about: "a", locale: "en", textSize: "usual", openKey: null };
    const { container } = render(table(s)),
      same = () => {
        const fresh = render(table(s));
        expect(cellsIn(container)).toEqual(cellsIn(fresh.container));
        fresh.unmount();
      };
    fireEvent.click(within(container).getByRole("button", { name: "Columns" }));
    for (const act of [
      () => fireEvent.click(screen.getByRole("checkbox", { name: "Done" })),
      () => fireEvent.click(screen.getByRole("button", { name: "Move to the start: Due" })),
      () => fireEvent.click(screen.getByRole("checkbox", { name: "Done" })),
    ]) {
      act();
      expect(container.querySelectorAll("tbody tr:first-child [data-column]").length).toBeGreaterThan(5);
      same();
    }
  });
  it("under a provider that changes alone, over a table the page does not draw again", () => {
    const still = (
        <H.DataTable
          label="Orders"
          rows={rowsOf()}
          rowKey={(r) => r.id}
          columns={columnsOf("", "a")}
          onOpen={() => {}}
          bulk={() => null}
        />
      ),
      under = (locale: "en" | "ar", textSize: "usual" | "large") => (
        <H.HadiProvider theme="light" locale={locale} textSize={textSize}>
          {still}
        </H.HadiProvider>
      ),
      { container, rerender } = render(under("en", "usual"));
    for (const [locale, size] of [
      ["ar", "usual"],
      ["ar", "large"],
      ["en", "large"],
    ] as const) {
      rerender(under(locale, size));
      const fresh = render(under(locale, size));
      expect(cellsIn(container)).toEqual(cellsIn(fresh.container));
      fresh.unmount();
    }
  });
  it("on a phone that is turned, a column no longer stays in place", () => {
    let narrow = false;
    const heard = new Set<() => void>();
    vi.stubGlobal("matchMedia", (q: string) => ({
      get matches() {
        return q.includes("max-width: 640px") && narrow;
      },
      addEventListener: (_: string, f: () => void) => heard.add(f),
      removeEventListener: (_: string, f: () => void) => heard.delete(f),
    }));
    const { container } = render(
      table({ rows: rowsOf(), now: "", about: "a", locale: "en", textSize: "usual", openKey: null }),
    );
    const second = () => container.querySelector<HTMLElement>('tbody [data-column="line"]')!.style.insetInlineStart;
    expect(second()).toBe("160px");
    narrow = true;
    act(() => heard.forEach((f) => f()));
    expect(second()).toBe("");
  });
});
describe("what a row keeps", () => {
  const list = rowsOf().slice(0, 4);
  it("is not made again where only the table's own state changes", () => {
    const cell = vi.fn((r: Row) => r.name),
      columns: H.Column<Row>[] = [{ id: "id", header: "Order", value: (r) => r.id, cell }];
    const Page = () => (
      <H.DataTable label="Orders" rows={list} rowKey={(r) => r.id} columns={columns} bulk={() => null} />
    );
    render(
      <H.HadiProvider theme="light">
        <Page />
      </H.HadiProvider>,
    );
    const first = cell.mock.calls.length;
    fireEvent.click(screen.getByRole("checkbox", { name: "Choose row: WO-0" }));
    expect(screen.getByRole("checkbox", { name: "Choose row: WO-0" })).toBeChecked();
    expect(cell).toHaveBeenCalledTimes(first);
  });
  it("one row that stands twice, and rows that are words alone, are each drawn", () => {
    render(
      <H.HadiProvider theme="light">
        <H.DataTable
          label="Twice"
          rows={[list[0]!, list[1]!, list[0]!]}
          rowKey={(r) => r.id}
          columns={[{ id: "id", header: "Order", value: (r) => r.id }]}
        />
        <H.DataTable
          label="Words"
          rows={["a", "b"]}
          rowKey={(r) => r}
          columns={[{ id: "w", header: "Word", value: (r) => r }]}
        />
      </H.HadiProvider>,
    );
    expect(screen.getAllByText("WO-0")).toHaveLength(2);
    expect(screen.getByText("b")).toBeInTheDocument();
  });
  it("opens with the page's own function of now, and a field in a cell keeps what was typed", () => {
    const told: string[] = [];
    const Page = () => {
      const [n, setN] = useState(0);
      return (
        <>
          <button onClick={() => setN(n + 1)}>More</button>
          <H.DataTable
            label="Orders"
            rows={list}
            rowKey={(r) => r.id}
            bulk={() => null}
            onOpen={(r) => told.push(`${r.id} ${n}`)}
            columns={[
              { id: "id", header: "Order", value: (r) => r.id },
              { id: "note", header: "Note", value: () => "", cell: (r) => <input aria-label={`Note ${r.id}`} /> },
            ]}
          />
        </>
      );
    };
    render(
      <H.HadiProvider theme="light">
        <Page />
      </H.HadiProvider>,
    );
    fireEvent.change(screen.getByLabelText("Note WO-1"), { target: { value: "wait" } });
    fireEvent.click(screen.getByText("More"));
    fireEvent.click(screen.getByRole("checkbox", { name: "Choose row: WO-0" }));
    fireEvent.click(screen.getByRole("button", { name: "WO-1" }));
    expect(told).toEqual(["WO-1 1"]);
    expect(screen.getByLabelText("Note WO-1")).toHaveValue("wait");
  });
  it("a long list that scrolls makes the cells of the rows that come, and of no other", async () => {
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(440);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(900);
    const many = Array.from({ length: 400 }, (_, i) => ({ ...list[0]!, id: `WO-${i}`, n: i })),
      made: string[] = [];
    render(
      <H.HadiProvider theme="light">
        <H.DataTable
          label="Orders"
          fill
          rows={many}
          rowKey={(r) => r.id}
          columns={[
            {
              id: "id",
              header: "Order",
              value: (r) => r.id,
              cell: (r) => {
                made.push(r.id);
                return `${r.id} has ${r.n}`;
              },
            },
          ]}
        />
      </H.HadiProvider>,
    );
    const box = document.querySelector(".hd-scroll")!,
      drawn = () => [...document.querySelectorAll<HTMLElement>("tr[data-row]")].map((r) => r.dataset.key!),
      scroll = (top: number) =>
        act(async () => {
          box.scrollTop = top;
          box.dispatchEvent(new Event("scroll"));
          await new Promise((r) => setTimeout(r, 20));
        });
    for (const top of [2000, 2132, 2044, 9000]) {
      const before = drawn();
      made.length = 0;
      await scroll(top);
      const come = drawn().filter((k) => !before.includes(k));
      expect(come.length, `at ${top}`).toBeGreaterThan(0);
      expect(made, `at ${top}`).toEqual(come);
      for (const row of document.querySelectorAll<HTMLElement>("tr[data-row]"))
        expect(row.textContent).toBe(`${row.dataset.key} has ${row.dataset.key!.slice(3)}`);
    }
    vi.restoreAllMocks();
  });
  it("no rule of the table asks `:has()` for each of its cells: the browser then works out all of them at every step of the scroll", () => {
    const css = readFileSync("src/styles/core.css", "utf8");
    expect(css.match(/\.hd-table[^{},]*:has\([^{}]*\)\s*>?\s*\*\s*[{,]/g)).toBeNull();
  });
});
