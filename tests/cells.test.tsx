import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { StrictMode, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
  Array.from({ length: 100 }, (_, i) => ({
    id: `WO-${i}`,
    name: `Tank ${(i * 7) % 14}`,
    n: (i * 37 + seed) % 100,
    plan: 100 + i,
    line: "ABC"[i % 3]!,
    due: `2026-12-${10 + (i % 20)}`,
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
        fill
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
/** The rows that both draw: one of them has been scrolled a little further. */
const sameCells = (box: Element, fresh: Element, when: string) => {
  const cellsIn = (of: Element) =>
      new Map(
        [...of.querySelectorAll<HTMLElement>("tr[data-row]")].map((tr) => [
          tr.dataset.key!,
          [...tr.querySelectorAll("[data-column]")].map(plain),
        ]),
      ),
    [now, anew] = [cellsIn(box), cellsIn(fresh)],
    both = [...now.keys()].filter((k) => anew.has(k));
  expect(both.length, when).toBeGreaterThan(8);
  for (const k of both) expect(now.get(k), `${when}, ${k}`).toEqual(anew.get(k));
};
/** One step of the wheel: from here on the list counts as moving, for 150 ms. */
const wheel = (box: Element, top: number) =>
  act(() => {
    const list = box.querySelector(".hd-scroll")!;
    list.scrollTop = top;
    list.dispatchEvent(new Event("scroll"));
  });

// A list has no height here, and draws nothing of a long one without it.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(440);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(900);
});
afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  kept = new Map();
  vi.unstubAllGlobals();
});

describe("while the list scrolls its cells are those of a table drawn anew", () => {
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
        tick: () => fireEvent.click(container.querySelectorAll("tbody input")[pick(8)]!),
        sort: () => fireEvent.click(heads()[pick(heads().length)]!.querySelector(".hd-th-sort")!),
        wider: () => {
          const grip = heads()[pick(heads().length)]!.querySelector(".hd-grip")!;
          fireEvent.keyDown(grip, { key: "ArrowRight" });
        },
        figure: () => again({ rows: s.rows.map((r, i) => (i === pick(20) ? { ...r, n: pick(400) } : r)) }),
        // The same objects with another figure in them, as some applications do.
        inPlace: () => {
          s.rows[pick(20)]!.n = pick(300);
          again({ rows: [...s.rows] });
        },
        same: () => {
          s.rows[pick(20)]!.n = pick(300);
          again({});
        },
        anew: () => again({ rows: rowsOf(pick(90)) }),
        now: () => again({ now: ["", "name", "n"][pick(3)]! }),
        about: () => again({ about: "abc"[pick(3)]! }),
        words: () => again({ locale: s.locale === "en" ? "ar" : "en" }),
        size: () => again({ textSize: s.textSize === "usual" ? "large" : "usual" }),
        open: () => again({ openKey: `WO-${pick(20)}` }),
      };
      const names = Object.keys(steps),
        met = new Set<string>();
      for (let i = 0; i < 60; i++) {
        const name = names[pick(names.length)]!;
        met.add(name);
        wheel(container, i % 2 ? 0 : 88);
        steps[name]!();
        const fresh = render(table(s));
        sameCells(container, fresh.container, `step ${i}: ${name}`);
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
        sameCells(container, fresh.container, "after a column changed");
        fresh.unmount();
      };
    fireEvent.click(within(container).getByRole("button", { name: "Columns" }));
    let top = 0;
    for (const change of [
      () => fireEvent.click(screen.getByRole("checkbox", { name: "Done" })),
      () => fireEvent.click(screen.getByRole("button", { name: "Move to the start: Due" })),
      () => fireEvent.click(screen.getByRole("checkbox", { name: "Done" })),
    ]) {
      wheel(container, (top = top ? 0 : 88));
      change();
      expect(container.querySelectorAll("tbody tr:first-child [data-column]").length).toBeGreaterThan(5);
      same();
    }
  });
  it("under a provider that changes alone, over a table the page does not draw again", () => {
    const still = (
        <H.DataTable
          label="Orders"
          fill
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
      wheel(container, container.querySelector(".hd-scroll")!.scrollTop ? 0 : 88);
      rerender(under(locale, size));
      const fresh = render(under(locale, size));
      sameCells(container, fresh.container, `${locale} ${size}`);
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
    wheel(container, 88);
    narrow = true;
    act(() => heard.forEach((f) => f()));
    expect(second()).toBe("");
  });
});
describe("what a row keeps", () => {
  const list = rowsOf().slice(0, 4);
  it("is made anew when rows are chosen: an action on them may have changed them in place", () => {
    const own = list.map((r) => ({ ...r }));
    render(
      <H.HadiProvider theme="light">
        <H.DataTable
          label="Orders"
          rows={own}
          rowKey={(r) => r.id}
          columns={[
            { id: "id", header: "Order", value: (r) => r.id },
            { id: "line", header: "Line", value: (r) => r.line },
          ]}
          bulk={(picked, clear) => (
            <button
              onClick={() => {
                for (const r of picked) r.line = "Moved";
                clear();
              }}
            >
              Move
            </button>
          )}
        />
      </H.HadiProvider>,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Choose row: WO-0" }));
    fireEvent.click(screen.getByText("Move"));
    expect(screen.getAllByText("Moved")).toHaveLength(1);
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
    // At rest all are made once more: one that was changed in place, without a word to the page, shows it.
    const [first] = drawn();
    many[Number(first!.slice(3))]!.n = 777;
    await act(() => new Promise((r) => setTimeout(r, 250)));
    expect(screen.getByText(`${first} has 777`)).toBeInTheDocument();
  });
  it("lets the cells go of the rows that are left behind", async () => {
    setFlagsFromString("--expose-gc");
    const clean = runInNewContext("gc") as () => void,
      many = Array.from({ length: 2000 }, (_, i) => ({ ...list[0]!, id: `WO-${i}` })),
      left: WeakRef<object>[] = [];
    const { container } = render(
      <H.HadiProvider theme="light">
        <H.DataTable
          label="Orders"
          fill
          rows={many}
          rowKey={(r) => r.id}
          onOpen={() => {}}
          columns={[
            {
              id: "id",
              header: "Order",
              value: (r) => r.id,
              cell: (r) => {
                const shown = <span>{r.id}</span>;
                left.push(new WeakRef(shown));
                return shown;
              },
            },
          ]}
        />
      </H.HadiProvider>,
    );
    for (let i = 1; i <= 80; i++) {
      wheel(container, i * 1000);
      await act(() => new Promise((r) => setTimeout(r, 5)));
    }
    clean();
    const held = left.filter((w) => w.deref()).length;
    expect(left.length).toBeGreaterThan(800);
    // Two drawings of some 30 rows. The build of React 19 for tests keeps with each element the functions that made it: where one of them holds the cells before it, it is every one on a busy machine, and a good part on a quiet one.
    expect(held).toBeLessThan(150);
  });
  it("no rule of the table asks `:has()` for each of its cells: the browser then works out all of them at every step of the scroll", () => {
    const css = readFileSync("src/styles/core.css", "utf8");
    expect(css.match(/\.hd-table[^{},]*:has\([^{}]*\)\s*>?\s*\*\s*[{,]/g)).toBeNull();
  });
});
