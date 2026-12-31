import { existsSync, readFileSync } from "node:fs";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Component,
  type FormEvent,
  lazy,
  type ReactElement,
  type ReactNode,
  Suspense,
  useLayoutEffect,
  useEffect,
  useState,
  version,
} from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToReadableStream } from "react-dom/server.browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as H from "../src";
import { DataPage } from "../src/templates";
import { besideOf } from "../src/core/story";
import { subjectOf } from "../src/core/explains";
import { movedUnder } from "../src/foundation/press";

const show = (ui: ReactElement, p: Partial<H.HadiConfig> = {}) =>
  render(
    <H.HadiProvider theme="light" {...p}>
      <H.ToastProvider>{ui}</H.ToastProvider>
    </H.HadiProvider>,
  );
beforeEach(() => localStorage.clear());
afterEach(() => vi.useRealTimers());

describe("signs", () => {
  it("draws every ready one, says nothing beside words, and a name where it stands alone", () => {
    const { container } = show(
      <>
        {H.SIGNS.map((n) => (
          <H.Sign key={n} name={n} />
        ))}
        <H.Sign name="works" label="The plant" />
      </>,
    );
    const all = [...container.querySelectorAll("svg.hd-sign")];
    expect(all).toHaveLength(H.SIGNS.length + 1);
    for (const s of all) {
      expect(s.innerHTML).not.toMatch(/NaN|undefined|Infinity/);
      // A part is a picture, named in the styles.
      if (s.hasAttribute("data-part"))
        expect(existsSync(`src/styles/signs/${s.getAttribute("data-part")}.webp`)).toBe(true);
      else expect(s.querySelectorAll("path,ellipse,circle").length).toBeGreaterThan(2);
    }
    expect(all[0]).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("img", { name: "The plant" })).toBeInTheDocument();
  });
  it("draws a part as a picture, unless a model of one's own is given", () => {
    const { container } = show(
      <>
        <H.Sign name="tank" label="Tank" />
        <H.Sign name="tank">
          <H.SignBox of="main" from={[-5, -5, -5]} to={[5, 5, 5]} />
        </H.Sign>
      </>,
    );
    const [picture, own] = container.querySelectorAll("svg.hd-sign") as unknown as [Element, Element];
    expect(screen.getByRole("img", { name: "Tank" })).toBe(picture);
    expect(picture).toBeEmptyDOMElement();
    expect(own).not.toHaveAttribute("data-part");
    expect(own.querySelectorAll("path").length).toBeGreaterThan(2);
    const css = readFileSync("src/styles/depth.css", "utf8"),
      named = [...css.matchAll(/data-part="([\w-]+)"\]\{background-image:url\("\.\/signs\/([\w-]+)\.webp"\)/g)];
    expect(named.map(([, name]) => name).sort()).toEqual(
      H.SIGNS.filter((n) => existsSync(`src/styles/signs/${n}.webp`)).sort(),
    );
    expect(named.every(([, name, file]) => name === file)).toBe(true);
    expect(named).toHaveLength(7);
  });
});
describe("a section", () => {
  it("is as it was without a sign and a line, and has them where they are given", () => {
    const { container } = show(
      <>
        <H.Section title="Plain" />
        <H.Section title="Tank" sign={<H.Sign name="tank" />} hue={2} />
        <H.Section title="All" hue="main" />
      </>,
    );
    const [plain, tank, all] = container.querySelectorAll(".hd-section") as unknown as [
      HTMLElement,
      HTMLElement,
      HTMLElement,
    ];
    expect(plain.outerHTML).toBe('<section class="hd-section"><header><h2>Plain</h2></header></section>');
    expect(screen.getByRole("heading", { name: "Tank" })).toBeInTheDocument();
    expect(tank.querySelector("header")!.firstElementChild).toHaveAttribute("data-part", "tank");
    expect(tank.style.getPropertyValue("--hd-section-line")).toBe("var(--hd-hue-3)");
    expect(all.style.getPropertyValue("--hd-section-line")).toBe("var(--hd-brand)");
  });
});

type Row = { id: string; need: number; state: string };
const rows: Row[] = [
  { id: "A-1", need: 40, state: "Late" },
  { id: "A-2", need: 60, state: "Ready" },
];
const table = (more: Partial<H.DataTableProps<Row>> = {}) => (
  <H.DataTable
    label="Orders"
    rows={rows}
    rowKey={(r) => r.id}
    columns={[
      { id: "id", header: "Order", value: (r) => r.id },
      {
        id: "need",
        header: "Needed",
        kind: "number",
        value: (r) => r.need,
        about: (r) =>
          r
            ? {
                counts: `What ${r.id} takes`,
                lines: [
                  { label: "Stock", amount: r.need + 5 },
                  { label: "Kept", amount: -5 },
                  { label: "Needed", amount: r.need },
                ],
              }
            : { counts: "What each order takes" },
      },
      { id: "state", header: "State", value: (r) => r.state, cell: (r) => <H.Badge>{r.state}</H.Badge> },
    ]}
    {...more}
  />
);
const cell = (row: string, column: string) =>
  document.querySelector<HTMLElement>(`tr[data-key="${row}"] [data-column="${column}"]`)!;

describe("the card that explains", () => {
  const words = { Late: { counts: "Its day has passed", tone: "danger" as const } };
  const rest = (el: Element, at = 40) => {
    fireEvent.pointerMove(el, { pointerType: "mouse", clientX: at, clientY: 40 });
    act(() => void vi.advanceTimersByTime(800));
  };
  // jsdom has no PointerEvent of its own with these.
  const hover = (el: Element) => {
    vi.useFakeTimers();
    rest(el);
  };
  it("finds a column, its head, a state and what was marked", () => {
    show(
      <>
        {table()}
        <p ref={H.explain(() => ({ title: "Free", counts: "Not promised to anyone" }))}>
          <b>12</b>
        </p>
        <span data-about="Late">old</span>
      </>,
    );
    const of = (el: Element) => subjectOf(el, words)?.what;
    expect(of(cell("A-1", "need"))).toMatchObject({ title: "Needed", counts: "What A-1 takes", of: "A-1" });
    expect(of(cell("A-2", "need"))?.value).toEqual({ text: "60", unit: undefined });
    expect(of(document.querySelector('thead [data-column="need"] .hd-clip')!)).toMatchObject({
      counts: "What each order takes",
    });
    expect(of(screen.getByText("Late"))).toMatchObject({ title: "Late", counts: "Its day has passed" });
    expect(of(screen.getByText("Ready"))).toBeUndefined();
    expect(of(screen.getByText("12"))).toMatchObject({ title: "Free" });
    expect(of(screen.getByText("old"))).toMatchObject({ title: "Late" });
    expect(of(cell("A-1", "id"))).toBeUndefined();
  });
  it("over a cell says what is of its own row, and leaves what would stand over any row to the head", () => {
    const over = (about: H.Column<Row>["about"]) => {
      const { unmount } = show(
        table({ columns: [{ id: "need", header: "Needed", value: (r) => r.need, total: "sum", about }] }),
      );
      const ask = (q: string) => !!subjectOf(document.querySelector(`${q} [data-column="need"]`), {}),
        is = [ask("thead"), ask('tr[data-key="A-1"]'), ask("tfoot")];
      unmount();
      return is;
    };
    const counts = "What each order takes";
    expect(over({ counts, rule: "a", source: "b", press: "c", tone: "danger" })).toEqual([true, false, true]);
    expect(over(() => ({ counts, value: { text: "4" }, of: "d" }))).toEqual([true, false, true]);
    expect(over((r) => (r ? { facts: [], source: "b" } : { counts }))).toEqual([true, false, true]);
    const line = { label: "a", amount: 1 };
    for (const fact of [
      { lines: [line] },
      { shares: [{ of: [line] }] },
      { course: { label: "a", names: ["1", "2"], values: [1, 2] } },
      { days: [{ label: "a", date: "2026-12-01" }] },
      { scale: { steps: [{ label: "a", tone: "main" as const }], at: 0 } },
      { states: [{ label: "a", tone: "info" as const }] },
      { body: "more" },
    ])
      expect(
        over((r) => (r ? fact : { counts })),
        Object.keys(fact)[0],
      ).toEqual([true, true, true]);
    // A sentence of its own is news, and so is any fact, though it is the same in every row.
    expect(over((r) => ({ counts: r ? `${r.id} waits for coil` : counts }))).toEqual([true, true, true]);
    expect(over((r) => (r ? { stages: { names: ["Cut", "Weld"], at: 1 } } : { counts }))).toEqual([true, true, true]);
    expect(over({ counts, facts: [{ label: "Counted", value: "3 Dec" }] })).toEqual([true, true, true]);
    expect(over((r) => (r ? null : { counts }))).toEqual([true, false, true]);
  });
  it("opens where the mouse rests, puts the browser's own hint by, and leaves with Escape", () => {
    show(
      <>
        {table()}
        <H.Explains words={words} />
      </>,
    );
    const head = document.querySelector('thead [data-column="need"] button')!;
    expect(head).toHaveAttribute("title", "Needed");
    hover(head);
    expect(screen.getByRole("tooltip")).toHaveTextContent("What each order takes");
    expect(head).not.toHaveAttribute("title");
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(head).toHaveAttribute("title", "Needed");
  });
  it("a card straight after another keeps nothing of what the last one held", () => {
    // What it was given first stays with it, as an answer that was fetched does.
    const Fetched = ({ id }: { id: string }) => <p>{useState(`answer of ${id}`)[0]}</p>;
    show(
      <>
        {["a", "b"].map((id) => (
          <H.About key={id} of={() => ({ title: id, body: <Fetched id={id} /> })}>
            <span>{`name ${id}`}</span>
          </H.About>
        ))}
        <H.Explains />
      </>,
    );
    vi.useFakeTimers();
    rest(screen.getByText("name a"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("answer of a");
    rest(screen.getByText("name b"), 80);
    expect(screen.getByRole("tooltip")).toHaveTextContent("answer of b");
  });
  it("draws a sum only when its lines make it", () => {
    const { container } = show(
      <>
        <H.MeaningCard
          of={{
            title: "a",
            lines: [
              { label: "x", amount: 5 },
              { label: "y", amount: -2 },
              { label: "z", amount: 3 },
            ],
          }}
        />
        <H.MeaningCard
          of={{
            title: "b",
            lines: [
              { label: "x", amount: 5 },
              { label: "z", amount: 3 },
            ],
          }}
        />
      </>,
    );
    expect(container.querySelectorAll(".hd-meaning-sum")).toHaveLength(1);
    // Small figures are held to it as strictly, and the rounding of large ones is let pass.
    const drawn = (...of: number[]) => {
      const { container, unmount } = show(
        <H.MeaningCard of={{ title: "c", lines: of.map((amount, i) => ({ label: `${i}`, amount })) }} />,
      );
      const is = !!container.querySelector(".hd-meaning-sum");
      unmount();
      return is;
    };
    expect([drawn(0.02, 0.01, 0.07), drawn(0.02, 0.01, 0.03), drawn(1240.4, 10.33, 1250.7)]).toEqual([
      false,
      true,
      true,
    ]);
    expect(container.querySelector(".hd-meaning-sum")).toHaveTextContent("− 2");
  });
  it("a course says neither good nor bad until it is told, and under zero is missing", () => {
    const tones = (tone?: "success" | "danger", at = 1) => {
      const { container, unmount } = show(
        <H.MeaningCard of={{ title: "c", course: { label: "Rate", names: ["a", "b"], values: [2, -5], at, tone } }} />,
      );
      const seen = [...container.querySelectorAll(".hd-meaning-course [data-tone]")].map((e) =>
        e.getAttribute("data-tone"),
      );
      unmount();
      return seen;
    };
    expect(tones(undefined, 0)).toEqual(["neutral", "danger", "neutral"]);
    expect(tones("danger", 0)).toEqual(["danger", "danger", "danger"]);
    expect(tones("success")).toEqual(["success", "danger", "danger"]);
  });
  it("answers the question mark on what has the focus, in Arabic letters too, and says it aloud", () => {
    show(
      <>
        {table({ onOpen: () => {} })}
        <H.Explains words={words} />
      </>,
    );
    cell("A-2", "need").focus();
    fireEvent.keyDown(cell("A-2", "need"), { key: "؟" });
    expect(within(document.querySelector<HTMLElement>(".hd-meaning-said")!).getByText("What A-2 takes")).toBeTruthy();
    fireEvent.keyDown(cell("A-2", "need"), { key: "x" });
    expect(document.querySelector(".hd-meaning")).toBeNull();
  });
  it("explains a state in a window too", () => {
    show(
      <H.Dialog open title="Order" onClose={() => {}}>
        <H.Status tone="danger">Late</H.Status>
      </H.Dialog>,
    );
    expect(subjectOf(screen.getByText("Late"), words)?.what).toMatchObject({ counts: "Its day has passed" });
  });
  it("stays closed on a field, under a window, and on what has a card of its own", async () => {
    show(
      <>
        <input aria-label="Name" data-about="Late" />
        <H.Explained label="Load" counts="All shifts">
          80
        </H.Explained>
        <span data-about="Late">old</span>
        <H.Dialog open title="Sure?" onClose={() => {}} />
        <H.Explains words={words} />
      </>,
    );
    expect(subjectOf(screen.getByLabelText("Name"), words)).toBeNull();
    expect(subjectOf(screen.getByText("80"), words)).toBeNull();
    hover(screen.getByText("old"));
    expect(document.querySelector(".hd-meaning")).toBeNull();
  });
});

describe("the tour and the story", () => {
  const room = { width: 1000, height: 700 },
    card = { width: 300, height: 200 };
  it("stands beside what is lit and never over it, where there is room", () => {
    expect(besideOf({ left: 100, top: 50, width: 200, height: 40 }, card, room)).toEqual({ left: 100, top: 104 });
    expect(besideOf({ left: 100, top: 600, width: 200, height: 60 }, card, room)).toEqual({ left: 100, top: 386 });
    expect(besideOf({ left: 0, top: 0, width: 90, height: 700 }, card, room)).toEqual({ left: 104, top: 12 });
    expect(besideOf({ left: 600, top: 50, width: 380, height: 40 }, card, room, true).left).toBe(680);
    expect(besideOf({ left: 0, top: 0, width: 1000, height: 700 }, card, room)).toEqual({ left: 350, top: 488 });
    expect(besideOf(null, card, room)).toEqual({ left: 350, top: 250 });
  });
  it("goes from stop to stop, opens the page of each, and says whether it was read to its end", async () => {
    const u = userEvent.setup(),
      onEnd = vi.fn(),
      onShow = vi.fn();
    show(
      <H.Tour
        onEnd={onEnd}
        again="In Settings"
        stops={[
          { id: "a", title: "The day", text: "one" },
          { id: "b", title: "The orders", text: "two", onShow },
        ]}
      />,
    );
    expect(document.querySelector("dialog")).toHaveAttribute("aria-labelledby", screen.getByText("The day").id);
    expect(onShow).not.toHaveBeenCalled();
    await u.click(screen.getByText("Next"));
    expect(screen.getByText("The orders")).toBeInTheDocument();
    expect(onShow).toHaveBeenCalledTimes(1);
    expect(screen.getByText("In Settings")).toBeInTheDocument();
    expect(screen.queryByText("Skip")).toBeNull();
    fireEvent.keyDown(document.body, { key: "ArrowLeft" });
    expect(screen.getByText("The day")).toBeInTheDocument();
    await u.click(screen.getByText("Skip"));
    expect(onEnd).toHaveBeenLastCalledWith(false);
    await u.click(screen.getByText("Next"));
    await u.click(screen.getByText("Done"));
    expect(onEnd).toHaveBeenLastCalledWith(true);
  });
  it("tells a story in four parts, waits for its figures, and ends with the way out", async () => {
    const u = userEvent.setup(),
      onClose = vi.fn(),
      onGo = vi.fn();
    const parts = {
      question: { title: "What can start?" },
      now: { title: "3 can" },
      meaning: { title: "One material holds the rest" },
      decide: {
        title: "Decide",
        body: <H.Decisions label="To decide" items={[{ id: "a", figure: 4, says: "Buy it", onGo }]} />,
      },
    };
    const { rerender } = show(<H.Story page="Orders" parts={null} onClose={onClose} />);
    expect(screen.getByText("Loading")).toBeInTheDocument();
    rerender(
      <H.HadiProvider>
        <H.Story page="Orders" parts={parts} chapter={{ n: 2, of: 5 }} onClose={onClose} />
      </H.HadiProvider>,
    );
    expect(await screen.findByText("What can start?")).toBeInTheDocument();
    expect(screen.getByText(/chapter 2 of 5/)).toBeInTheDocument();
    await u.click(screen.getByText("What to decide"));
    expect(screen.getByText("Done")).toBeInTheDocument();
    await u.click(screen.getByText("Buy it"));
    expect(onGo).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });
  it("offers to try again when the figures did not come", async () => {
    const onRetry = vi.fn();
    show(<H.Story page="Orders" parts={null} failed={{ text: "No connection", onRetry }} onClose={() => {}} />);
    await userEvent.setup().click(screen.getByText("Try again"));
    expect(onRetry).toHaveBeenCalled();
  });
});

describe("the side panel", () => {
  function List({ dirty }: { dirty?: boolean }) {
    const [open, setOpen] = useState<string | null>(null),
      [keys, setKeys] = useState<string[]>([]);
    return (
      <H.Beside
        name="orders"
        panel={
          open && (
            <H.SidePanel
              title={open}
              panelKey={open}
              dirty={dirty}
              onClose={() => setOpen(null)}
              steps={{ keys, now: open, onGo: setOpen }}
            >
              body
            </H.SidePanel>
          )
        }
      >
        {table({ onOpen: (r) => setOpen(r.id), openKey: open, onShown: setKeys })}
      </H.Beside>
    );
  }
  it("goes on to the next row with the focus on its button, and gives it back to the row that was open last", async () => {
    const u = userEvent.setup();
    show(<List />);
    await u.click(screen.getByRole("button", { name: "A-1" }));
    expect(screen.getByText("1 of 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "The row before" })).toBeDisabled();
    await u.click(screen.getByRole("button", { name: "The row after" }));
    expect(screen.getByRole("heading", { name: "A-2" })).toBeInTheDocument();
    // The button that was pressed is off at the end of the list.
    expect(screen.getByRole("button", { name: "The row before" })).toHaveFocus();
    await u.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "A-2" })).toHaveFocus());
  });
  it("steps by the keys too, but never from a field or under a window", async () => {
    const u = userEvent.setup(),
      go = vi.fn();
    show(
      <H.SidePanel title="B" onClose={() => {}} steps={{ keys: ["A", "B", "C"], now: "B", onGo: go }}>
        <input aria-label="note" />
      </H.SidePanel>,
    );
    await u.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect(go.mock.calls).toEqual([["C"]]);
    await u.keyboard("{ArrowUp}");
    await u.click(screen.getByRole("textbox", { name: "note" }));
    await u.keyboard("{Alt>}{ArrowUp}{/Alt}");
    expect(go).toHaveBeenCalledTimes(1);
  });
  it("hears no key while it is kept hidden behind another, and still asks about its typed words", async () => {
    const u = userEvent.setup(),
      go = vi.fn(),
      closeA = vi.fn(),
      closeB = vi.fn(),
      open = vi.fn(),
      frame = (hidden: boolean) => (
        <H.HadiProvider theme="light">
          <H.Beside
            panel={
              <>
                <div style={{ display: hidden ? "none" : "contents" }}>
                  <H.SidePanel
                    title="Order"
                    dirty
                    onClose={closeA}
                    steps={{ keys: ["A", "B"], now: "A", onGo: go }}
                    children="body"
                  />
                </div>
                {hidden && <H.SidePanel title="Part" onClose={closeB} children="body" />}
              </>
            }
          >
            <H.DataTable
              label="Orders"
              rows={[{ id: "A" }, { id: "B" }]}
              rowKey={(r) => r.id}
              columns={[{ id: "id", header: "Order", value: (r) => r.id }]}
              onOpen={(r) => open(r.id)}
            />
          </H.Beside>
        </H.HadiProvider>
      ),
      { rerender } = render(frame(true));
    await u.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await u.keyboard("{Escape}");
    await waitFor(() => expect(closeB).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(closeA).not.toHaveBeenCalled();
    await u.click(screen.getByRole("button", { name: "B" }));
    await u.click(await screen.findByRole("button", { name: "Keep editing" }));
    expect(open).not.toHaveBeenCalled();
    rerender(frame(false));
    (document.activeElement as HTMLElement).blur();
    await u.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await u.click(await screen.findByRole("button", { name: "Discard" }));
    await waitFor(() => expect(go).toHaveBeenCalledWith("B"));
  });
  describe("asks for typed words that another panel would take with it", () => {
    const say = vi.fn(),
      Quiet = ({ onClick, ...rest }: React.ComponentProps<"a">) => (
        <a
          {...rest}
          onClick={(e) => {
            onClick?.(e);
            if (!e.defaultPrevented) say("page");
            e.preventDefault();
          }}
        />
      ),
      table = (label: string, keys: string[]) => (
        <H.DataTable
          label={label}
          rows={keys.map((id) => ({ id }))}
          rowKey={(r) => r.id}
          columns={[{ id: "id", header: "Id", value: (r) => r.id }]}
          onOpen={(r) => say(r.id)}
        />
      ),
      order = (more: Partial<H.SidePanelProps>, children: ReactNode = "order") => (
        <H.SidePanel
          title="Order 1"
          panelKey="1"
          full="/1"
          steps={over(orders())}
          onClose={() => say("closed")}
          {...more}
        >
          {children}
        </H.SidePanel>
      ),
      part = (more: Partial<H.SidePanelProps>) => (
        <H.SidePanel title="Lid" panelKey="lid" full="/lid" onClose={() => say("part closed")} {...more}>
          part
        </H.SidePanel>
      ),
      kept = (front: Partial<H.SidePanelProps> | "orders" | "parts", dirty = true) => (
        <H.Beside
          panel={
            <>
              <div style={{ display: "none" }}>{order({ dirty })}</div>
              {part(
                front === "orders" ? { steps: over(orders()) } : front === "parts" ? { steps: over(parts()) } : front,
              )}
            </>
          }
        >
          {table("Orders", ["1", "2"])}
        </H.Beside>
      ),
      inIt = (outer: Partial<H.SidePanelProps>, dirty: boolean, straight = false) => (
        <H.Beside
          panel={order(
            { back: { to: "List", onBack: () => say("back") }, ...outer },
            straight ? part({ dirty }) : <H.Beside panel={part({ dirty })}>{table("Parts", ["lid", "base"])}</H.Beside>,
          )}
        >
          {table("Orders", ["1", "2"])}
        </H.Beside>
      ),
      draw = (page: ReactNode) =>
        render(
          <H.HadiProvider theme="light" link={Quiet}>
            {page}
          </H.HadiProvider>,
        ),
      press = (role: string, name: string, at = 0) => fireEvent.click(screen.getAllByRole(role, { name })[at]!),
      /** The question says whose words they are, holds what was pressed, and lets it go on. */
      asks = async (whose: string, then: string) => {
        const ask = await screen.findByRole("alertdialog");
        expect(ask).toHaveTextContent(whose);
        expect(say).not.toHaveBeenCalled();
        fireEvent.click(within(ask).getByRole("button", { name: "Discard" }));
        await waitFor(() => expect(say.mock.calls).toEqual([[then]]));
      },
      goes = async (then: string) => {
        await act(async () => {});
        expect(screen.queryByRole("alertdialog")).toBeNull();
        expect(say.mock.calls).toEqual([[then]]);
      },
      back = { to: "Order 1", onBack: () => say("back") },
      over = (keys: string[]) => ({ keys, now: keys[0]!, onGo: () => say("on") });
    // Keys of its own for each: a step just taken is gone on from.
    let nth = 0;
    const orders = () => [`first ${nth}`, `second ${nth}`],
      parts = () => [`lid ${nth}`, `base ${nth}`];
    beforeEach(() => {
      nth++;
      say.mockClear();
    });
    it.each([
      ["the one in front becomes a page", {}, () => press("link", "Open as a page"), "page"],
      ["it is closed and has a way back", { back }, () => press("button", "Close"), "part closed"],
      ["both step over the same rows", "orders" as const, () => press("button", "The row after"), "on"],
    ])("of a hidden one, when %s", async (_, front, act, then) => {
      draw(kept(front));
      act();
      await asks("Order 1", then);
    });
    it.each([
      ["it is closed alone", {}, true, () => press("button", "Close"), "part closed"],
      ["it goes back", { back }, true, () => press("button", "Back: Order 1"), "back"],
      ["it steps over its own parts", "parts" as const, true, () => press("button", "The row after"), "on"],
      ["nothing is typed", { back }, false, () => press("button", "Close"), "part closed"],
    ])("and not of a hidden one, when %s", async (_, front, dirty, act, then) => {
      draw(kept(front, dirty));
      act();
      await goes(then);
    });
    it("of all of them in one question that names each", async () => {
      draw(kept({ back, dirty: true }));
      press("button", "Close");
      expect(await screen.findByRole("alertdialog")).toHaveTextContent(/Lid.*Order 1/);
      await asks("Lid", "part closed");
    });
    it("of one in the list of another frame, and of the page under a window", async () => {
      const { unmount } = draw(
        <H.Beside
          panel={order(
            {},
            <H.Beside>{<H.Beside panel={part({ dirty: true })}>{table("Parts", ["lid"])}</H.Beside>}</H.Beside>,
          )}
        >
          {table("Orders", ["1", "2"])}
        </H.Beside>,
      );
      press("button", "Close");
      await asks("Lid", "closed");
      unmount();
      say.mockClear();
      draw(
        <>
          {order({ dirty: true })}
          <H.Dialog open title="Window" onClose={() => {}}>
            {part({})}
          </H.Dialog>
        </>,
      );
      fireEvent.click(within(screen.getByRole("dialog")).getByRole("link", { name: "Open as a page" }));
      await asks("Order 1", "page");
    });
    describe.each([
      ["straight", true],
      ["in a frame of its own", false],
    ])("of one that stands in it, %s", (_, straight) => {
      it.each([
        ["closed", () => press("button", "Close"), "closed"],
        ["stepped", () => press("button", "The row after"), "on"],
        ["gone back", () => press("button", "Back: List"), "back"],
        ["made a page", () => press("link", "Open as a page"), "page"],
        ["left for another row", () => press("button", "2"), "2"],
      ])("when the outer one is %s", async (_, act, then) => {
        draw(inIt({}, true, straight));
        act();
        await asks("Lid", then);
      });
      it("of the outer one, when the inner one becomes a page, and nothing when nothing is typed", async () => {
        const { unmount } = draw(inIt({ dirty: true }, false, straight));
        press("link", "Open as a page", 1);
        await asks("Order 1", "page");
        unmount();
        say.mockClear();
        draw(inIt({}, false, straight));
        press("button", "Close");
        await goes("closed");
      });
    });
  });
  it("counts a step only once it was taken: after a no to the application's own question it asks for the same row", async () => {
    const u = userEvent.setup(),
      asked = vi.fn();
    function Page() {
      const [confirm, question] = H.useConfirm(),
        [now, setNow] = useState("n1");
      return (
        <>
          <H.SidePanel
            title={now}
            onClose={() => {}}
            steps={{
              keys: ["n1", "n2", "n3"],
              now,
              onGo: async (to) => {
                asked(to);
                if (await confirm({ title: "Leave it?", confirm: "Leave" })) setNow(to);
              },
            }}
            children="body"
          />
          {question}
        </>
      );
    }
    show(<Page />);
    const next = () => u.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await next();
    await u.click(await screen.findByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await next();
    expect(asked.mock.calls).toEqual([["n2"], ["n2"]]);
    await screen.findByRole("alertdialog");
    await u.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await next();
    expect(asked).toHaveBeenLastCalledWith("n2");
    await u.click(await screen.findByRole("button", { name: "Leave" }));
    await screen.findByRole("heading", { name: "n2" });
    await next();
    expect(asked).toHaveBeenLastCalledWith("n3");
  });
  it("goes on by fast presses from the row that is not drawn yet, with another panel on the page too", () => {
    const went = vi.fn(),
      steps = { keys: ["m1", "m2", "m3", "m4"], now: "m1", onGo: went };
    show(
      <>
        <H.SidePanel title="Other" onClose={() => {}} children="other" />
        <H.SidePanel title="Row" onClose={() => {}} steps={steps} children="row" />
      </>,
    );
    const next = screen.getByRole("button", { name: "The row after" });
    fireEvent.click(next);
    fireEvent.click(next);
    fireEvent.click(next);
    expect(went.mock.calls).toEqual([["m2"], ["m3"], ["m4"]]);
  });
  it("reads the panel by a wheel over its head, and leaves the page to a panel with nothing more to read", () => {
    const { container } = show(
        <H.SidePanel title="A" onClose={() => {}} actions={<textarea aria-label="note" />} children="body" />,
      ),
      body = container.querySelector<HTMLElement>(".hd-panel-body")!,
      by = vi.fn(),
      wheel = (on: string) => fireEvent.wheel(container.querySelector(on)!, { deltaY: 120 });
    body.scrollBy = by;
    expect(wheel(".hd-panel-head")).toBe(true);
    // Whole in the window beside a list it keeps the page still all the same.
    const beside = show(<H.Beside panel={<H.SidePanel title="B" onClose={() => {}} children="body" />}>list</H.Beside>);
    beside.container.querySelector<HTMLElement>(".hd-panel-body")!.scrollBy = vi.fn();
    expect(fireEvent.wheel(beside.container.querySelector(".hd-panel-head")!, { deltaY: 120 })).toBe(false);
    // Over a room that the application gives the panel, too; its body has the browser's own way.
    expect(fireEvent.wheel(beside.container.querySelector(".hd-panel")!, { deltaY: 120 })).toBe(false);
    expect(fireEvent.wheel(beside.container.querySelector(".hd-panel-body")!, { deltaY: 120 })).toBe(true);
    Object.defineProperty(body, "scrollHeight", { value: 900 });
    body.style.overflowY = "auto";
    expect(wheel(".hd-panel-head")).toBe(false);
    expect(wheel(".hd-actions")).toBe(false);
    expect(by).toHaveBeenCalledTimes(2);
    expect(by).toHaveBeenLastCalledWith({ top: 120, behavior: "instant" });
    // A field in there that scrolls by itself goes first, to its end.
    const note = screen.getByRole("textbox", { name: "note" });
    note.style.overflowY = "auto";
    Object.defineProperties(note, { scrollHeight: { value: 300 }, clientHeight: { value: 40 } });
    expect(fireEvent.wheel(note, { deltaY: 120 })).toBe(true);
    expect(by).toHaveBeenCalledTimes(2);
    note.scrollTop = 260;
    expect(fireEvent.wheel(note, { deltaY: 120 })).toBe(false);
    expect(by).toHaveBeenCalledTimes(3);
  });
  it("keeps the page under a panel of the application's own frame that stands still, and under the assistant", () => {
    const { container } = show(
        <>
          <div data-testid="frame">
            <H.SidePanel title="A" onClose={() => {}} children="body" />
          </div>
          <H.Assistant turns={[]} onSend={() => {}} onClose={() => {}} />
        </>,
      ),
      wheel = (on: string, more = {}) =>
        fireEvent.wheel(container.querySelector(on)!, { deltaY: 120, ...more }) ? "page" : "held",
      frame = screen.getByTestId("frame"),
      assistant = container.querySelector<HTMLElement>(".hd-assistant")!;
    for (const of of container.querySelectorAll<HTMLElement>(".hd-panel-body,.hd-assistant-list"))
      of.scrollBy = vi.fn();
    const all = () =>
      [".hd-panel-head", ".hd-panel-body", ".hd-assistant-head", ".hd-assistant-list"].map((s) => wheel(s));
    // One that goes up with the page leaves the page its wheel.
    expect(all()).toEqual(["page", "page", "page", "page"]);
    frame.style.position = "sticky";
    assistant.style.position = "fixed";
    expect(all()).toEqual(["held", "held", "held", "held"]);
    // Ctrl and the wheel make the page larger, and sideways is not reading.
    expect(wheel(".hd-panel-head", { ctrlKey: true })).toBe("page");
    expect(wheel(".hd-panel-head", { deltaX: 300 })).toBe("page");
    // What still has more to read is read by the browser's own way, and by the wheel over the head.
    const body = container.querySelector<HTMLElement>(".hd-panel-body")!;
    Object.defineProperty(body, "scrollHeight", { value: 900 });
    body.style.overflowY = "auto";
    expect(wheel(".hd-panel-body")).toBe("page");
    expect(wheel(".hd-panel-head")).toBe("held");
    expect(body.scrollBy).toHaveBeenLastCalledWith({ top: 120, behavior: "instant" });
    // In a window that scrolls by itself the short panel goes up with the rest of it.
    const drawer = frame.parentElement!;
    body.style.overflowY = frame.style.position = "";
    drawer.style.position = "fixed";
    expect(wheel(".hd-panel-head")).toBe("held");
    drawer.style.overflowY = "auto";
    Object.defineProperty(drawer, "scrollHeight", { value: 900 });
    expect([wheel(".hd-panel-head"), wheel(".hd-panel-body")]).toEqual(["page", "page"]);
    // One that is sticky in there stands still again.
    frame.style.position = "sticky";
    expect(wheel(".hd-panel-head")).toBe("held");
    // Where a part of it is out of sight the page has to move for the rest.
    frame.querySelector<HTMLElement>(".hd-panel")!.getBoundingClientRect = () =>
      ({ top: 200, bottom: window.innerHeight + 200 }) as DOMRect;
    expect(wheel(".hd-panel-head")).toBe("page");
  });
  it("stops the second press before a listener that a page adds to the window in an effect", () => {
    const heard = vi.fn();
    function Page() {
      const [open, setOpen] = useState(true);
      useEffect(() => {
        window.addEventListener("click", heard, true);
        return () => window.removeEventListener("click", heard, true);
      }, []);
      return (
        <H.Dialog
          open={open}
          onClose={() => {}}
          title="W"
          actions={<button onClick={() => setOpen(false)}>Done</button>}
        >
          x
        </H.Dialog>
      );
    }
    const at = (key: string) => (
        <H.HadiProvider key={key} theme="light">
          <Page />
        </H.HadiProvider>
      ),
      { rerender } = render(at("1"));
    // Another provider in its place listens anew, before what stands in it.
    rerender(at("2"));
    const press = (on: Element) => {
      const at = { clientX: 40, clientY: 40, isPrimary: true, detail: 1 };
      fireEvent.pointerDown(on, at);
      fireEvent.pointerUp(on, at);
      fireEvent.click(on, at);
    };
    press(screen.getByRole("button", { name: "Done" }));
    expect(heard).toHaveBeenCalledTimes(1);
    press(document.body);
    expect(heard).toHaveBeenCalledTimes(1);
  });
  it("becomes a page by a link, which asks about typed words in this tab and not for a new one", async () => {
    const u = userEvent.setup(),
      pressed = vi.fn(),
      App = ({ href, onClick, ...rest }: React.ComponentProps<"a">) => (
        <a
          href={href}
          {...rest}
          onClick={(e) => {
            onClick?.(e);
            if (!e.defaultPrevented) pressed(href, e.ctrlKey);
            e.preventDefault();
          }}
        />
      ),
      panel = (dirty: boolean) => (
        <H.HadiProvider theme="light" link={App}>
          <H.SidePanel title="A" full="/orders/A" dirty={dirty} onClose={() => {}} children="body" />
        </H.HadiProvider>
      ),
      { rerender } = render(panel(false)),
      link = () => screen.getByRole("link", { name: "Open as a page" });
    expect(link()).toHaveAttribute("href", "/orders/A");
    await u.click(link());
    expect(pressed).toHaveBeenCalledTimes(1);
    rerender(panel(true));
    await u.keyboard("{Control>}");
    await u.click(link());
    await u.keyboard("{/Control}");
    expect(pressed).toHaveBeenLastCalledWith("/orders/A", true);
    await u.click(link());
    expect(pressed).toHaveBeenCalledTimes(2);
    await u.click(await screen.findByRole("button", { name: "Keep editing" }));
    expect(pressed).toHaveBeenCalledTimes(2);
    await u.click(link());
    await u.click(await screen.findByRole("button", { name: "Discard" }));
    await waitFor(() => expect(pressed).toHaveBeenCalledTimes(3));
  });
  it("goes back to what was open in it before, and asks first", async () => {
    const u = userEvent.setup(),
      back = vi.fn(),
      panel = (dirty: boolean) => (
        <H.HadiProvider theme="light">
          <H.SidePanel title="Lid" dirty={dirty} back={{ to: "WO-1", onBack: back }} onClose={() => {}} children="x" />
        </H.HadiProvider>
      ),
      { rerender } = render(panel(true));
    await u.click(screen.getByRole("button", { name: "Back: WO-1" }));
    await u.click(await screen.findByRole("button", { name: "Keep editing" }));
    expect(back).not.toHaveBeenCalled();
    rerender(panel(false));
    await new Promise((r) => setTimeout(r, 450));
    await u.click(screen.getByRole("button", { name: "Back: WO-1" }));
    expect(back).toHaveBeenCalledTimes(1);
  });
  it("finds the place and what was pressed again on the way back, and opens a new thing at its top", async () => {
    const u = userEvent.setup();
    function Order() {
      const [part, setPart] = useState<string | null>(null);
      return (
        <H.SidePanel
          title={part ?? "WO-1"}
          panelKey={part ?? "WO-1"}
          back={part ? { to: "WO-1", onBack: () => setPart(null) } : undefined}
          onClose={() => {}}
        >
          {part ? (
            <p>its part</p>
          ) : (
            ["Frame", "Lid"].map((p) => <button key={p} onClick={() => setPart(p)} children={p} />)
          )}
        </H.SidePanel>
      );
    }
    const { container } = show(<Order />),
      body = container.querySelector<HTMLElement>(".hd-panel-body")!;
    body.scrollTop = 120;
    await u.click(screen.getByRole("button", { name: "Lid" }));
    expect(body.scrollTop).toBe(0);
    expect(screen.getByRole("heading", { name: "Lid" })).toHaveFocus();
    await new Promise((r) => setTimeout(r, 450));
    await u.click(screen.getByRole("button", { name: "Back: WO-1" }));
    expect(body.scrollTop).toBe(120);
    expect(screen.getByRole("button", { name: "Lid" })).toHaveFocus();
  });
  it("asks before another row of the list, or a control in it, takes the place of typed words", async () => {
    const u = userEvent.setup(),
      part = vi.fn();
    function Inside({ name = "Lid" }) {
      const leave = H.useLeave();
      return <button onClick={() => leave(part)}>{name}</button>;
    }
    function Page() {
      const [open, setOpen] = useState("A-1");
      return (
        <H.Beside
          panel={
            <H.SidePanel title={`Order ${open}`} panelKey={open} dirty onClose={() => {}}>
              <Inside />
            </H.SidePanel>
          }
        >
          <Inside name="Card" />
          {/* A frame of its own that has no panel hears the one round it. */}
          <H.Beside>{table({ onOpen: (r) => setOpen(r.id), openKey: open })}</H.Beside>
        </H.Beside>
      );
    }
    show(<Page />);
    // The open row too: a press on it may close the panel, or lead back from a part of it.
    await u.click(screen.getByRole("button", { name: "A-1" }));
    await u.click(await screen.findByRole("button", { name: "Keep editing" }));
    // And a control that stands beside the panel.
    await u.click(screen.getByRole("button", { name: "Card" }));
    await u.click(await screen.findByRole("button", { name: "Keep editing" }));
    expect(part).not.toHaveBeenCalled();
    await u.click(screen.getByRole("button", { name: "A-2" }));
    await u.click(await screen.findByRole("button", { name: "Keep editing" }));
    expect(screen.getByRole("heading", { name: "Order A-1" })).toBeInTheDocument();
    await u.click(screen.getByRole("button", { name: "Lid" }));
    expect(part).not.toHaveBeenCalled();
    await u.click(await screen.findByRole("button", { name: "Discard" }));
    await waitFor(() => expect(part).toHaveBeenCalledTimes(1));
    await u.click(screen.getByRole("button", { name: "A-2" }));
    await u.click(await screen.findByRole("button", { name: "Discard" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Order A-2" })).toBeInTheDocument());
  });
  it("says that the rest is on its way", () => {
    const { container } = show(
      <H.SidePanel title="A" waiting onClose={() => {}}>
        known
      </H.SidePanel>,
    );
    expect(container.querySelector(".hd-panel-body")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("known")).toBeInTheDocument();
    expect(screen.getByText("Loading")).toBeInTheDocument();
  });
  it("asks before typed words are lost", async () => {
    const u = userEvent.setup();
    show(<List dirty />);
    await u.click(screen.getByRole("button", { name: "A-1" }));
    await u.click(screen.getByRole("button", { name: "The row after" }));
    await u.click(await screen.findByRole("button", { name: "Keep editing" }));
    expect(screen.getByRole("heading", { name: "A-1" })).toBeInTheDocument();
    await u.click(screen.getByRole("button", { name: "Close" }));
    await u.click(await screen.findByRole("button", { name: "Discard" }));
    await waitFor(() => expect(screen.queryByRole("heading", { name: "A-1" })).toBeNull());
  });
  it("discards what was typed in the record that was asked about, and never in the one that came in meanwhile", async () => {
    const u = userEvent.setup(),
      close = vi.fn(),
      go = vi.fn(),
      panel = (now: string, keys: string[] | null) => (
        <H.HadiProvider theme="light">
          <H.SidePanel
            title={now}
            panelKey={now}
            dirty
            onClose={close}
            steps={keys ? { keys, now, onGo: go } : undefined}
            children="body"
          />
        </H.HadiProvider>
      );
    const { rerender } = render(panel("A", null));
    await u.click(screen.getByRole("button", { name: "Close" }));
    await screen.findByRole("button", { name: "Discard" });
    rerender(panel("B", null));
    await u.click(screen.getByRole("button", { name: "Discard" }));
    await act(async () => {});
    expect(close).not.toHaveBeenCalled();
    await u.click(screen.getByRole("button", { name: "Close" }));
    await u.click(await screen.findByRole("button", { name: "Discard" }));
    await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
    // A step to a row that left the list while the question stood goes to the one after it.
    rerender(panel("B", ["A", "B", "C", "D"]));
    await u.click(screen.getByRole("button", { name: "The row after" }));
    await screen.findByRole("button", { name: "Discard" });
    rerender(panel("B", ["A", "B", "D"]));
    await u.click(screen.getByRole("button", { name: "Discard" }));
    await waitFor(() => expect(go.mock.calls).toEqual([["D"]]));
  });
  it("goes nowhere when the open row and the one it was going to have both left the list", async () => {
    const u = userEvent.setup(),
      go = vi.fn(),
      panel = (keys: string[]) => (
        <H.HadiProvider theme="light">
          <H.SidePanel title="F" dirty onClose={() => {}} steps={{ keys, now: "F", onGo: go }} children="body" />
        </H.HadiProvider>
      );
    const { rerender } = render(panel(["E", "F", "G", "H"]));
    await u.click(screen.getByRole("button", { name: "The row after" }));
    await screen.findByRole("button", { name: "Discard" });
    rerender(panel(["E", "H"]));
    await u.click(screen.getByRole("button", { name: "Discard" }));
    await act(async () => {});
    expect(go).not.toHaveBeenCalled();
  });
  it("goes on from the row that was opened from the list, and not from where a step was going", async () => {
    const u = userEvent.setup(),
      go = vi.fn(),
      panel = (now: string) => (
        <H.HadiProvider theme="light">
          <H.SidePanel
            title={now}
            onClose={() => {}}
            steps={{ keys: ["p", "q", "r", "s", "t"], now, onGo: go }}
            children="body"
          />
        </H.HadiProvider>
      );
    const { rerender } = render(panel("p"));
    const next = () => u.click(screen.getByRole("button", { name: "The row after" }));
    // Faster than it is drawn.
    await next();
    await next();
    rerender(panel("q"));
    await next();
    expect(go.mock.calls).toEqual([["q"], ["r"], ["s"]]);
    rerender(panel("p"));
    rerender(panel("s"));
    rerender(panel("t"));
    await u.click(screen.getByRole("button", { name: "The row before" }));
    expect(go).toHaveBeenLastCalledWith("s");
  });
  it("does not take the second press of a double one for what came under the hand", () => {
    const finish = vi.fn(),
      gone = vi.fn(),
      cancel = vi.fn();
    function All() {
      const [at, setAt] = useState(0),
        [left, setLeft] = useState(["1", "2", "3"]);
      return (
        <>
          <H.Wizard
            label="Import"
            at={at}
            onStep={setAt}
            onFinish={finish}
            finishLabel="Import all"
            steps={["a", "b"].map((id) => ({ id, label: id, body: id }))}
          />
          <H.Comments
            label="Said"
            comments={left.map((id) => ({
              id,
              who: "Nour",
              when: "2026-12-01T08:00:00Z",
              text: id,
              onDelete: () => {
                gone(id);
                setLeft(left.filter((x) => x !== id));
              },
            }))}
          />
        </>
      );
    }
    const { unmount } = show(<All />);
    fireEvent.click(screen.getByRole("button", { name: "Next" }), { detail: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Import all" }), { detail: 2 });
    expect(finish).not.toHaveBeenCalled();
    // From the keyboard it is always meant.
    fireEvent.click(screen.getByRole("button", { name: "Import all" }));
    expect(finish).toHaveBeenCalledTimes(1);
    const bin = () => screen.getAllByRole("button", { name: "Delete" })[0]!;
    fireEvent.click(bin(), { detail: 1 });
    fireEvent.click(bin(), { detail: 2 });
    expect(gone.mock.calls).toEqual([["1"]]);
    unmount();
    show(
      <H.Dialog open dirty title="Change" onClose={() => {}} actions={<H.Button onClick={cancel}>Cancel</H.Button>}>
        form
      </H.Dialog>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep editing" }), { detail: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }), { detail: 2 });
    expect(cancel).not.toHaveBeenCalled();
  });
  it("does not send a form by the press on Keep editing", () => {
    const send = vi.fn((e: FormEvent) => e.preventDefault());
    show(
      <H.Dialog
        open
        dirty
        title="Change"
        onClose={() => {}}
        actions={
          <>
            <H.Button>Cancel</H.Button>
            <H.Button type="submit" form="of-the-window">
              Save
            </H.Button>
          </>
        }
      >
        <form id="of-the-window" onSubmit={send} />
      </H.Dialog>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    const keep = screen.getByRole("button", { name: "Keep editing" });
    fireEvent.click(keep);
    // The pressed button is gone and did not become "Save", which the browser would then ask what the press does.
    expect(keep.isConnected).toBe(false);
    expect(send).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(send).toHaveBeenCalledTimes(1);
  });
  /** A press as the browser tells it: with its place, and one right after another. */
  const press = (el: Element, y: number) => {
    const at = { clientX: 200, clientY: y, isPrimary: true, bubbles: true, cancelable: true };
    if (fireEvent.pointerDown(el, at)) fireEvent.click(el, { ...at, detail: 1 });
  };
  it("takes nothing of a double press for the form that moved when the question came or went", () => {
    const send = vi.fn(),
      save = () => screen.getByRole("button", { name: "Save" });
    show(
      <H.Dialog open dirty title="Change" onClose={() => {}}>
        <H.Button onClick={send}>Save</H.Button>
      </H.Dialog>,
    );
    press(screen.getByRole("button", { name: "Close" }), 100);
    press(save(), 100);
    press(screen.getByRole("button", { name: "Keep editing" }), 200);
    press(save(), 200);
    expect(send).not.toHaveBeenCalled();
    // Pressed in its own place it is meant.
    press(save(), 300);
    expect(send).toHaveBeenCalledTimes(1);
  });
  it.each(["a button", "a form", "an answer that was waited for"])(
    "takes nothing of a double press in a step that %s led out of, and Next goes on as fast as it is pressed",
    async (way) => {
      const chosen = vi.fn();
      function Steps() {
        const [at, setAt] = useState(0),
          lead = () =>
            way === "an answer that was waited for" ? void Promise.resolve().then(() => setAt(1)) : setAt(1);
        return (
          <H.Wizard
            label="Count"
            at={at}
            onStep={setAt}
            onFinish={() => {}}
            finishLabel="Finish"
            steps={["a", "b", "c", "d"].map((id, i) => ({
              id,
              label: `Step ${id}`,
              body:
                i > 0 ? (
                  <button type="button" onClick={() => chosen(id)}>
                    Take {id}
                  </button>
                ) : way === "a form" ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      lead();
                    }}
                  >
                    <button type="submit">Lead on</button>
                  </form>
                ) : (
                  <button type="button" onClick={lead}>
                    Lead on
                  </button>
                ),
            }))}
          />
        );
      }
      show(<Steps />);
      press(screen.getByRole("button", { name: "Lead on" }), 100);
      const take = await screen.findByRole("button", { name: "Take b" });
      press(take, 100);
      expect(chosen).not.toHaveBeenCalled();
      // Pressed in its own place it is meant.
      press(take, 300);
      expect(chosen.mock.calls).toEqual([["b"]]);
      press(screen.getByRole("button", { name: "Next" }), 500);
      press(screen.getByRole("button", { name: "Next" }), 500);
      expect(screen.getByRole("button", { name: "Take d" })).toBeInTheDocument();
    },
  );
  it("takes nothing of a double tap that a busy page heard as two touches and then two clicks", () => {
    const send = vi.fn(),
      at = { clientX: 200, clientY: 100, isPrimary: true, bubbles: true, cancelable: true };
    show(
      <H.Dialog open dirty title="Change" onClose={() => {}}>
        <H.Button onClick={send}>Save</H.Button>
      </H.Dialog>,
    );
    const cross = screen.getByRole("button", { name: "Close" });
    fireEvent.pointerDown(cross, at);
    fireEvent.pointerDown(cross, at);
    fireEvent.click(cross, { ...at, detail: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Save" }), { ...at, detail: 1 });
    expect(send).not.toHaveBeenCalled();
  });
  it("goes one step of a round by a double press, whatever button came under the hand", () => {
    const went = vi.fn();
    function Round() {
      const [at, setAt] = useState<number | null>(0);
      return at === null ? (
        <button type="button" onClick={() => went("beneath")}>
          Beneath
        </button>
      ) : (
        <H.StepBar
          label="Morning"
          steps={["a", "b"]}
          at={at}
          onStep={(n) => (went(n), setAt(n < 2 ? n : null))}
          onStop={() => went("stop")}
        />
      );
    }
    show(<Round />);
    const button = (name: string) => screen.getByRole("button", { name });
    press(button("Next"), 100);
    press(button("Back"), 100);
    expect(went.mock.calls).toEqual([[1]]);
    press(button("Done"), 300);
    press(button("Beneath"), 300);
    expect(went.mock.calls).toEqual([[1], [2]]);
    press(button("Beneath"), 500);
    expect(went).toHaveBeenLastCalledWith("beneath");
  });
  it("the stricter of two that move things by one press holds for both", () => {
    const went = vi.fn();
    function Two() {
      const [at, setAt] = useState(0);
      // As the tabs of a page that are drawn after the bar of steps.
      useLayoutEffect(() => movedUnder(), [at]);
      useLayoutEffect(() => movedUnder(true), [at]);
      return (
        <button type="button" onClick={() => (went(), setAt(at + 1))}>
          Go on
        </button>
      );
    }
    show(<Two />);
    press(screen.getByRole("button"), 100);
    press(screen.getByRole("button"), 100);
    expect(went).toHaveBeenCalledTimes(1);
    press(screen.getByRole("button"), 300);
    expect(went).toHaveBeenCalledTimes(2);
  });
  it("takes one value off that no row has any more by a double press, in a filter and in a table", async () => {
    const orders = ["A", "B", "C", "D"].map((line) => ({ id: line, line }));
    function Both() {
      const [lines, setLines] = useState(["A", "B", "C"]),
        [closed, setClosed] = useState(false),
        left = orders.filter((o) => !closed || !["B", "C"].includes(o.line));
      return (
        <>
          <button type="button" onClick={() => setClosed(true)}>
            Close two
          </button>
          <H.MultiSelect
            label="Lines"
            value={lines}
            onChange={setLines}
            options={left.map((o) => ({ value: o.line, label: `Line ${o.line}` }))}
          />
          <H.DataTable
            label="Orders"
            rows={left}
            rowKey={(o) => o.id}
            columns={[
              { id: "id", header: "Order", value: (o) => o.id },
              { id: "line", header: "Line", value: (o) => o.line },
            ]}
          />
        </>
      );
    }
    show(<Both />);
    await userEvent.click(screen.getByRole("button", { name: "Filter: Line" }));
    for (const name of [/^A/, /^B/, /^C/]) await userEvent.click(screen.getByRole("checkbox", { name }));
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Close two" }));
    await userEvent.click(screen.getByRole("button", { name: "Filter: Line" }));
    press(screen.getByRole("checkbox", { name: /^B/ }), 100);
    press(screen.getByRole("checkbox", { name: /^C/ }), 100);
    expect(screen.queryByRole("checkbox", { name: /^B/ })).toBeNull();
    expect(screen.getByRole("checkbox", { name: /^C/ })).toBeChecked();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: /^Lines/ }));
    press(screen.getByRole("option", { name: "Line B" }), 300);
    press(screen.getByRole("option", { name: "Line C" }), 300);
    expect(screen.getAllByRole("option", { selected: true }).map((o) => o.textContent)).toEqual(["Line A", "Line C"]);
  });
  it("chooses all of a filter, and moves a column, once by a double press", async () => {
    const orders = [
      { id: "1", line: "A", due: "x" },
      { id: "2", line: "B", due: "y" },
    ];
    show(
      <H.DataTable
        name="twice"
        label="Orders"
        rows={orders}
        rowKey={(r) => r.id}
        columns={[
          { id: "id", header: "Order", value: (r) => r.id, pinned: true },
          { id: "line", header: "Line", value: (r) => r.line },
          { id: "due", header: "Due", value: (r) => r.due },
          { id: "more", header: "More", value: (r) => r.due },
        ]}
      />,
    );
    const heads = () => screen.getAllByRole("columnheader").map((h) => h.textContent!.trim());
    press(screen.getByRole("button", { name: "Columns" }), 50);
    press(screen.getByRole("button", { name: "Move to the end: Line" }), 100);
    press(screen.getByRole("button", { name: "Move to the end: Due" }), 100);
    expect(heads()).toEqual(["Order", "Due", "Line", "More"]);
    press(screen.getByRole("button", { name: "Move to the end: Line" }), 300);
    expect(heads()).toEqual(["Order", "Due", "More", "Line"]);
    await userEvent.keyboard("{Escape}");
    press(screen.getByRole("button", { name: "Filter: Line" }), 400);
    press(screen.getByRole("button", { name: "Choose all" }), 500);
    press(screen.getByRole("checkbox", { name: /^A/ }), 500);
    expect(screen.getByRole("checkbox", { name: /^A/ })).toBeChecked();
  });
  it("undoes, and deletes a line of a form, once by a double press", () => {
    const did = vi.fn();
    show(
      <>
        <H.History
          label="Changes"
          changes={["1", "2"].map((id) => ({
            id,
            who: "Mona",
            when: "2026-12-27T08:00:00Z",
            what: `Change ${id}`,
            onUndo: () => did(id),
          }))}
        />
        <H.RepeatSection<string>
          title="Lines"
          items={["a", "b", "c"]}
          onChange={(left: string[]) => did(left.join(""))}
          make={() => ""}
        >
          {(item) => <span>{item}</span>}
        </H.RepeatSection>
        <H.FileUpload
          label="Drawings"
          files={["x.pdf", "y.pdf", "z.pdf"].map((n) => new File(["1"], n))}
          onChange={(left) => did(left.map((f) => f.name[0]).join(""))}
        />
      </>,
    );
    const undo = screen.getAllByRole("button", { name: /Undo/ });
    press(undo[0]!, 100);
    press(undo[1]!, 100);
    press(screen.getByRole("button", { name: "Remove 1" }), 200);
    press(screen.getByRole("button", { name: "Remove 2" }), 200);
    press(screen.getByRole("button", { name: "Remove x.pdf" }), 300);
    press(screen.getByRole("button", { name: "Remove y.pdf" }), 300);
    expect(did.mock.calls.flat()).toEqual(["1", "bc", "yz"]);
  });
  it("asks a next question, or opens a conversation, by a double press, and presses nothing of what comes there", () => {
    const applied = vi.fn(),
      asked = vi.fn();
    function Talk() {
      const [turns, setTurns] = useState<H.Turn[]>([{ id: "1", from: "assistant", text: "Two are late." }]);
      const more = () =>
        setTurns([
          {
            id: "2",
            from: "assistant",
            body: <H.Proposal title="Move it" applyLabel="Carry it out" onApply={applied} onDiscard={() => {}} />,
          },
        ]);
      return (
        <H.Assistant
          turns={turns}
          onSend={(q) => {
            asked(q);
            more();
          }}
          onClose={() => {}}
          next={["Which ones?"]}
          talks={[{ id: "t", title: "First", when: "2026-12-20" }]}
          onTalk={more}
        />
      );
    }
    const carry = () => screen.getByRole("button", { name: "Carry it out" });
    const { unmount } = show(<Talk />);
    press(screen.getByRole("button", { name: "Which ones?" }), 100);
    press(carry(), 100);
    expect(asked).toHaveBeenCalledTimes(1);
    expect(applied).not.toHaveBeenCalled();
    unmount();
    show(<Talk />);
    press(screen.getByRole("button", { name: "Chats" }), 200);
    press(screen.getByRole("button", { name: /First/ }), 300);
    press(carry(), 300);
    expect(applied).not.toHaveBeenCalled();
    // Pressed in its own place it is meant.
    press(carry(), 400);
    expect(applied).toHaveBeenCalledTimes(1);
  });
  it("applies one proposal of the assistant by a double press, and takes one value", () => {
    const used = vi.fn();
    show(
      <>
        {["one", "two"].map((id) => (
          <H.Proposal
            key={id}
            title={id}
            applyLabel={`Apply ${id}`}
            onApply={() => used(id)}
            onDiscard={() => used(`not ${id}`)}
          />
        ))}
        <H.Suggested value="7" onTake={() => used("taken")} onLeave={() => used("left")} />
      </>,
    );
    press(screen.getByRole("button", { name: "Apply one" }), 100);
    press(screen.getByRole("button", { name: "Apply two" }), 100);
    press(screen.getAllByRole("button", { name: "Discard" })[0]!, 200);
    press(screen.getAllByRole("button", { name: "Discard" })[1]!, 200);
    const [take] = screen.getByText("7").closest(".hd-suggested")!.querySelectorAll("button");
    press(take!, 300);
    press(take!, 300);
    expect(used.mock.calls.flat()).toEqual(["one", "not one", "taken"]);
  });
  it("lets Next in a wizard go on being pressed, and nothing else in its place", () => {
    const on = vi.fn(),
      tick = vi.fn(),
      steps = ["a", "b", "c", "d"].map((id) => ({ id, label: id, body: <H.Button onClick={tick}>In {id}</H.Button> }));
    function Steps() {
      const [at, setAt] = useState(0);
      return (
        <H.Wizard
          label="Steps"
          steps={steps}
          at={at}
          onStep={(i) => {
            on(i);
            setAt(i);
          }}
          onFinish={() => {}}
          finishLabel="Import"
        />
      );
    }
    show(<Steps />);
    press(screen.getByRole("button", { name: "Next" }), 100);
    press(screen.getByRole("button", { name: "In b" }), 100);
    expect(tick).not.toHaveBeenCalled();
    press(screen.getByRole("button", { name: "Next" }), 100);
    expect(on.mock.calls).toEqual([[1], [2]]);
  });
  it("leaves Escape to a cell being written in and to a search with words in it", async () => {
    const u = userEvent.setup(),
      close = vi.fn();
    function Window() {
      const [find, setFind] = useState("");
      return (
        <H.Dialog open title="Choose" onClose={close}>
          <H.SearchInput label="Find" value={find} onChange={setFind} />
          <H.EditCell label="Count" value={5} kind="number" onSave={() => {}} />
        </H.Dialog>
      );
    }
    show(<Window />);
    await u.type(screen.getByRole("searchbox"), "ab");
    await u.keyboard("{Escape}");
    expect(screen.getByRole("searchbox")).toHaveValue("");
    await u.click(screen.getByRole("button", { name: /Count/ }));
    await u.type(screen.getByRole("textbox"), "7");
    await u.keyboard("{Escape}");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(close).not.toHaveBeenCalled();
    await u.click(screen.getByRole("searchbox"));
    await u.keyboard("{Escape}");
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("takes the question of a window back when another record comes into it", async () => {
    const u = userEvent.setup(),
      close = vi.fn(),
      box = (title: string) => (
        <H.HadiProvider theme="light">
          <H.Dialog open dirty title={title} onClose={close} children="form" />
        </H.HadiProvider>
      );
    const { rerender } = render(box("Change A"));
    await u.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByRole("button", { name: "Discard" })).toBeInTheDocument();
    rerender(box("Change B"));
    expect(screen.queryByRole("button", { name: "Discard" })).toBeNull();
    expect(close).not.toHaveBeenCalled();
  });
  it("keeps the width a person gave it, and puts it back", async () => {
    const u = userEvent.setup();
    show(<List />);
    await u.click(screen.getByRole("button", { name: "A-1" }));
    const grip = screen.getByRole("separator", { name: "Width of the side panel" });
    expect(grip).toHaveAttribute("aria-valuenow", "400");
    fireEvent.keyDown(grip, { key: "ArrowLeft" });
    expect(grip).toHaveAttribute("aria-valuenow", "416");
    expect(localStorage.getItem("hadi.panel.orders")).toBe("416");
    fireEvent.keyDown(grip, { key: "Home" });
    expect(grip).toHaveAttribute("aria-valuenow", "300");
    fireEvent.doubleClick(grip);
    expect(grip).toHaveAttribute("aria-valuenow", "400");
  });
  it("has the same edge on a list page made from the template", () => {
    show(
      <DataPage
        title="Orders"
        name="orders"
        table="list"
        panel={<H.SidePanel title="x" onClose={() => {}} children="" />}
      />,
    );
    fireEvent.keyDown(screen.getByRole("separator", { name: "Width of the side panel" }), { key: "ArrowLeft" });
    expect(localStorage.getItem("hadi.panel.orders")).toBe("416");
  });
  it("has the width that the application gives it, until a person pulls the edge", () => {
    const panel = <H.SidePanel title="x" onClose={() => {}} children="" />,
      box = () => document.querySelector<HTMLElement>(".hd-beside")!;
    const { unmount } = show(
      <H.Beside name="wide" width={560} panel={panel}>
        list
      </H.Beside>,
    );
    const grip = screen.getByRole("separator", { name: "Width of the side panel" });
    expect(grip).toHaveAttribute("aria-valuenow", "560");
    expect(box().style.getPropertyValue("--hd-panel-size")).toBe("560px");
    fireEvent.keyDown(grip, { key: "ArrowLeft" });
    expect(box().style.getPropertyValue("--hd-panel-size")).toBe("576px");
    fireEvent.doubleClick(grip);
    expect(grip).toHaveAttribute("aria-valuenow", "560");
    unmount();
    // Without a name too. And nothing changes where nothing is said.
    const { unmount: gone } = show(<DataPage title="Orders" table="list" panelWidth={560} panel={panel} />);
    expect(box()).toHaveAttribute("data-sized");
    gone();
    show(<H.Beside panel={panel}>list</H.Beside>);
    expect(box()).not.toHaveAttribute("data-sized");
    expect(box()).not.toHaveAttribute("style");
  });
  it("leaves Escape to a window of the application's own that lies over it", () => {
    const close = vi.fn();
    function Page({ photo }: { photo: React.ReactNode }) {
      return (
        <>
          <H.Beside panel={<H.SidePanel title="WO-1" onClose={close} children="body" />}>list</H.Beside>
          {photo}
        </>
      );
    }
    const page = (photo: React.ReactNode) => (
      <H.HadiProvider theme="light">
        <Page photo={photo} />
      </H.HadiProvider>
    );
    const { rerender } = render(page(null));
    const escape = () => fireEvent.keyDown(document.body, { key: "Escape" });
    for (const own of [
      <div key="1" aria-modal="true" />,
      <dialog key="2" open tabIndex={-1} ref={(el) => el?.focus()} />,
      <div key="3" role="dialog" tabIndex={-1} ref={(el) => el?.focus()} />,
    ]) {
      rerender(page(own));
      escape();
      expect(close).not.toHaveBeenCalled();
    }
    // One that takes the key itself is gone before the panel hears of it.
    rerender(page(<div aria-modal="true" id="own" />));
    const own = document.getElementById("own")!,
      take = () => (own.style.display = "none") && own.removeAttribute("aria-modal");
    document.addEventListener("keydown", take, { once: true });
    escape();
    expect(close).not.toHaveBeenCalled();
    // A chat or a word on cookies that only stands by keeps nothing from the panel.
    rerender(
      page(
        <div key="4" role="dialog">
          chat
          <dialog open />
        </div>,
      ),
    );
    escape();
    expect(close).toHaveBeenCalledTimes(1);
  });
  it("leaves the page where it stood when it took the place of a long list on a phone", async () => {
    const all = window.matchMedia;
    window.matchMedia = ((q: string) => ({
      matches: q.includes("900px"),
      addEventListener() {},
      removeEventListener() {},
    })) as never;
    try {
      const page = document.documentElement,
        both = (panel: React.ReactNode) => (
          <H.HadiProvider theme="light">
            <H.Beside panel={panel}>list</H.Beside>
          </H.HadiProvider>
        );
      const { rerender } = render(both(null));
      page.scrollTop = 900;
      page.scrollTo = ((to: ScrollToOptions) => (page.scrollTop = to.top!)) as never;
      rerender(both(<H.SidePanel title="x" onClose={() => {}} children="" />));
      page.scrollTop = 0;
      rerender(both(null));
      expect(page.scrollTop).toBe(900);
      page.scrollTop = 0;
    } finally {
      window.matchMedia = all;
    }
  });
  it("has no edge without a name", async () => {
    show(<H.Beside panel={<H.SidePanel title="x" onClose={() => {}} children="" />}>list</H.Beside>);
    expect(screen.queryByRole("separator")).toBeNull();
  });
});

describe("the frame", () => {
  const items: H.NavItem[] = [
    { href: "#a", label: "Orders", icon: <H.Sign name="core" />, current: true },
    { href: "#b", label: "Data", icon: <H.Sign name="files" />, group: "end" },
  ];
  it("has a corner in place of the bar, and the first line of the page begins with the day of the data", () => {
    const start = (
        <H.DataStamp date="2026-12-01" today="2026-12-10">
          Stock file
        </H.DataStamp>
      ),
      frame = (page: ReactElement) => (
        <H.AppShell title="Orders" brand="Desk" items={items} top="corner" start={start} onSearch={() => {}}>
          {page}
        </H.AppShell>
      );
    const { unmount } = show(frame(<H.PageBar label="Bar" />));
    expect(document.querySelector(".hd-workbar")).toBeNull();
    expect(document.querySelectorAll(".hd-stamp")).toHaveLength(1);
    expect(document.querySelector(".hd-pagebar .hd-stamp")).toHaveTextContent("Stock file, 9 days old");
    expect(document.querySelector(".hd-stamp")).toHaveAttribute("data-tone", "warning");
    unmount();
    const bare = show(frame(<p>no bar here</p>));
    expect(document.querySelector(".hd-corner .hd-stamp")).toBeInTheDocument();
    bare.unmount();
    // A bar over one section leaves the day at the head of the page, and the page's own bar keeps it.
    const section = show(frame(<H.PageBar label="Late" inside />));
    expect(document.querySelector(".hd-corner .hd-stamp")).toBeInTheDocument();
    expect(document.querySelector(".hd-pagebar .hd-stamp")).toBeNull();
    section.unmount();
    show(
      frame(
        <>
          <H.PageBar label="Bar" />
          <H.PageBar label="Late" inside />
        </>,
      ),
    );
    expect(document.querySelectorAll(".hd-stamp")).toHaveLength(1);
    expect(screen.getByRole("group", { name: "Bar" }).querySelector(".hd-stamp")).toBeInTheDocument();
  });
  it("draws the day of the data at one place at a time, also where the page's bar comes later or goes", () => {
    const now = new Set<Element>(),
      told: (Element | null)[] = [];
    let most = 0;
    const watch = (e: HTMLElement | null) => {
      told.push(e);
      if (!e) return;
      now.add(e);
      most = Math.max(most, document.querySelectorAll(".slot").length);
    };
    const start = <span className="slot" ref={watch} />,
      frame = (page: ReactElement) => (
        <H.HadiProvider theme="light">
          <H.AppShell title="Orders" brand="Desk" items={items} top="corner" start={start} onSearch={() => {}}>
            {page}
          </H.AppShell>
        </H.HadiProvider>
      ),
      last = () => told[told.length - 1];
    const { rerender } = render(frame(<H.PageBar label="Bar" />));
    // On a page with its bar it is made once and stays.
    expect(told).toHaveLength(1);
    expect(last()).toBe(document.querySelector(".hd-pagebar .slot"));
    rerender(frame(<p>it is being fetched</p>));
    expect(last()).toBe(document.querySelector(".hd-corner .slot"));
    rerender(frame(<H.PageBar label="Bar" />));
    expect(last()).toBe(document.querySelector(".hd-pagebar .slot"));
    expect(last()).not.toBeNull();
    expect(most).toBe(1);
  });
  describe("takes over what the server sent", () => {
    const told: (Element | null)[] = [],
      Bar = () => <H.PageBar label="Bar" />,
      frame = (page: ReactElement) => (
        <H.HadiProvider theme="light">
          <H.AppShell
            title="Orders"
            brand="Desk"
            items={items}
            top="corner"
            start={<span className="slot" ref={(e) => void told.push(e)} />}
            onSearch={() => {}}
          >
            <Suspense fallback="it comes">{page}</Suspense>
          </H.AppShell>
        </H.HadiProvider>
      ),
      sent = async () => {
        const stream = await renderToReadableStream(frame(<Bar />));
        await stream.allReady;
        return new Response(stream).text();
      },
      take = async (box: HTMLElement, page: ReactElement) => {
        const faults: unknown[] = [];
        let root!: Root;
        await act(async () => {
          root = hydrateRoot(box, frame(page), { onRecoverableError: (e) => faults.push(e) });
        });
        return { root, faults };
      };
    let box: HTMLElement;
    beforeEach(() => {
      told.length = 0;
      box = document.body.appendChild(document.createElement("div"));
    });
    afterEach(() => box.remove());
    // React 18 draws a page anew whose frame changes while its code is on the way, with or without this.
    const keeps = Number(version.split(".")[0]) > 18,
      late = () => {
        let come!: () => void, fail!: () => void;
        const Page = lazy(
          () =>
            new Promise<{ default: typeof Bar }>((so, not) => {
              come = () => so({ default: Bar });
              fail = () => not(new Error("no line"));
            }),
        );
        return { Page, come: () => act(async () => come()), fail: () => act(async () => fail()) };
      },
      stands = (where: string) => {
        expect(box.querySelectorAll(".slot")).toHaveLength(1);
        expect(box.querySelector(`${where} .slot`)).not.toBeNull();
        expect(told[told.length - 1]).toBe(box.querySelector(".slot"));
      };

    it("at once", async () => {
      box.innerHTML = await sent();
      const bar = box.querySelector(".hd-pagebar"),
        { root, faults } = await take(box, <Bar />);
      if (keeps) {
        expect(faults).toEqual([]);
        expect(box.querySelector(".hd-pagebar")).toBe(bar);
      }
      stands(".hd-pagebar");
      await act(async () => root.unmount());
    });
    it("and later, when the code of the page comes after the frame's", async () => {
      box.innerHTML = await sent();
      const { Page, come } = late(),
        bar = box.querySelector(".hd-pagebar"),
        { root, faults } = await take(box, <Page />);
      expect(box.querySelectorAll(".slot")).toHaveLength(1);
      await come();
      if (keeps) {
        expect(faults).toEqual([]);
        expect(box.querySelector(".hd-pagebar")).toBe(bar);
      }
      stands(".hd-pagebar");
      await act(async () => root.unmount());
    });
    it("and shows the day in the corner when that code never comes", async () => {
      class Caught extends Component<{ children: ReactNode }> {
        state = { bad: false };
        static getDerivedStateFromError = () => ({ bad: true });
        render = () => (this.state.bad ? "it did not come" : this.props.children);
      }
      const quiet = vi.spyOn(console, "error").mockImplementation(() => {}),
        stream = await renderToReadableStream(
          frame(
            <Caught>
              <Bar />
            </Caught>,
          ),
        );
      await stream.allReady;
      box.innerHTML = await new Response(stream).text();
      const { Page, fail } = late(),
        { root } = await take(
          box,
          <Caught>
            <Page />
          </Caught>,
        );
      await fail();
      stands(".hd-corner");
      quiet.mockRestore();
      await act(async () => root.unmount());
    });
    it("on a narrow screen, where the day goes to the bar on top", async () => {
      vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("max-width: 1023px") }));
      box.innerHTML = await sent();
      const { Page, come } = late(),
        bar = box.querySelector(".hd-pagebar"),
        { root, faults } = await take(box, <Page />);
      await come();
      if (keeps) {
        expect(faults).toEqual([]);
        expect(box.querySelector(".hd-pagebar")).toBe(bar);
      }
      stands(".hd-smallbar");
      vi.unstubAllGlobals();
      await act(async () => root.unmount());
    });
  });
  it("keeps its bar when nothing is said", () => {
    show(<H.AppShell title="Orders" brand="Desk" items={items} onSearch={() => {}} children="x" />);
    expect(document.querySelector(".hd-workbar")).toBeInTheDocument();
    expect(document.querySelector(".hd-corner")).toBeNull();
  });
  it("counts the open tasks on the bell with what is unread", async () => {
    show(
      <H.Notifications
        tasks={[{ id: "t", title: "Count the fans", when: "2026-12-20", late: true }]}
        notes={[
          { id: "1", title: "Late", when: "2026-12-22T08:00:00" },
          { id: "2", title: "Old", when: "2026-12-21T08:00:00", read: true },
        ]}
      />,
    );
    await userEvent.setup().click(screen.getByRole("button", { name: "Notifications: 2" }));
    expect(screen.getByText("Waiting for you")).toBeInTheDocument();
    expect(screen.getByText("Count the fans")).toBeInTheDocument();
    expect(screen.getByText("What happened")).toBeInTheDocument();
  });
});

describe("sums and sizes", () => {
  it("never adds one unit to another, and says what is not known", () => {
    expect(
      H.sumByUnit([
        { value: 0.1, unit: "kg" },
        { value: 0.2, unit: "kg" },
        { value: 3, unit: "pc" },
        { value: null, unit: "kg" },
      ]),
    ).toEqual({
      totals: [
        { unit: "kg", value: 0.3 },
        { unit: "pc", value: 3 },
      ],
      unknown: 1,
    });
    show(<H.Sums items={[{ label: "Steel", amounts: [{ value: null, unit: "kg" }] }]} />);
    expect(screen.getByText("1 not known")).toBeInTheDocument();
  });
  it("makes columns wider with the words, but not one that a person set", () => {
    localStorage.setItem("hadi.table.t", JSON.stringify({ ...H.emptyState, widths: { need: 200 } }));
    show(table({ name: "t" }), { textSize: "larger" });
    const cols = [...document.querySelectorAll("col")].map((c) => c.style.inlineSize || c.getAttribute("style"));
    expect(cols[0]).toContain(`${Math.round(160 * 1.308)}px`);
    expect(cols[1]).toContain("200px");
    expect(document.querySelector(".hd-root")).toHaveAttribute("data-text", "larger");
  });
  it("counts every choice at once and goes back to how it began", async () => {
    const u = userEvent.setup(),
      usual: H.Sizes = { text: "usual", density: "compact" };
    function Try() {
      const [v, set] = useState<H.Sizes>(usual);
      return (
        <>
          <output>{`${v.text} ${v.density}`}</output>
          <H.SizeDialog open onClose={() => {}} value={v} usual={usual} onChange={set} />
        </>
      );
    }
    show(<Try />);
    await u.click(screen.getByRole("radio", { name: "Large" }));
    await u.click(screen.getByRole("radio", { name: "Roomy" }));
    expect(screen.getByText("large comfortable")).toBeInTheDocument();
    await u.click(screen.getByRole("button", { name: "As it began" }));
    expect(screen.getByText("usual compact")).toBeInTheDocument();
  });
  it("waits for a file that is being made", async () => {
    let done = () => {};
    show(table({ onExport: () => new Promise<void>((r) => (done = r)) }));
    const button = screen.getByRole("button", { name: "Export" });
    await userEvent.setup().click(button);
    expect(button).toHaveAttribute("aria-busy", "true");
    await act(async () => done());
    expect(button).not.toHaveAttribute("aria-busy");
  });
});
describe("before and after", () => {
  const by = (c: HTMLElement) => c.querySelector<HTMLElement>(".hd-change-by");
  it("draws both on one scale and says the difference, good only by `better`", () => {
    const { container } = show(<H.BeforeAfter label="Days" before={14} after={7} better="less" />);
    const bars = [...container.querySelectorAll<HTMLElement>(".hd-change-track > i")];
    expect(bars.map((b) => b.style.inlineSize)).toEqual(["100%", "50%"]);
    expect(by(container)).toHaveTextContent("−7");
    expect(by(container)!.dataset.tone).toBe("success");
    const plain = show(<H.BeforeAfter label="Days" before={7} after={14} />).container;
    expect(by(plain)).toHaveTextContent("+7");
    expect(by(plain)!.dataset.tone).toBeUndefined();
  });
  it("has no difference where one is not known, and says when nothing changed", () => {
    const one = show(<H.BeforeAfter label="Days" before={null} after={7} />).container;
    expect(by(one)).toBeNull();
    expect(one).toHaveTextContent("—");
    for (const [before, after] of [
      [0, 0],
      [0.1 + 0.2, 0.3],
      [1000000, 1000000.001],
    ] as const) {
      const same = show(<H.BeforeAfter label="Days" before={before} after={after} better="less" />).container;
      expect(by(same)).toHaveTextContent("no change");
      expect(by(same)!.dataset.tone).toBeUndefined();
    }
  });
});
