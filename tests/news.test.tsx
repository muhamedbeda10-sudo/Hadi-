import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as H from "../src";
import { newsLeft, newsSeen } from "../src/core/news";

const note = (id: string, date: string, more: Partial<H.News> = {}): H.News => ({
  id,
  date,
  title: `Note ${id}`,
  ...more,
});
const NOTES = [note("c", "2026-12-31"), note("b", "2026-12-31"), note("a", "2026-12-10")];
const nobody = { until: "2026-01-01", ids: {} };
const ids = (items: H.News[]) => items.map((n) => n.id);

describe("what a person has not seen", () => {
  it("is all that came out after they came, the newest first", () => {
    expect(ids(newsLeft([...NOTES].reverse(), nobody))).toEqual(["b", "c", "a"]);
    expect(ids(newsLeft(NOTES, { until: "2026-12-10", ids: {} }))).toEqual(["c", "b"]);
    expect(newsLeft(NOTES, { until: "2026-12-31", ids: {} })).toEqual([]);
  });
  it("is a second release of the same day too, and one whose day is a little earlier", () => {
    const seen = newsSeen(NOTES, nobody);
    expect(newsLeft(NOTES, seen)).toEqual([]);
    const later = [note("d", "2026-12-31"), ...NOTES, note("late", "2026-12-20")];
    expect(ids(newsLeft(later, seen))).toEqual(["d", "late"]);
  });
  it("stays short however many there were, and brings nothing back", () => {
    const now = "2027-02-04",
      many = Array.from({ length: 400 }, (_, i) => note(`n${i}`, new Date(Date.UTC(2026, 0, 1 + i)).toISOString()));
    const seen = newsSeen(many, nobody, now);
    expect(Object.keys(seen.ids).length).toBeLessThan(32);
    expect(newsLeft(many, seen)).toEqual([]);
    // One that a person may no longer see, and then may again.
    expect(newsLeft(NOTES, newsSeen(NOTES.slice(1), newsSeen(NOTES, nobody)))).toEqual([]);
  });
  it("is not held back by a day that is written wrong", () => {
    for (const date of ["2026-12-9", "31/12/2026", "2026-13-01", ""]) {
      expect(ids(newsLeft([note("x", date), ...NOTES], nobody))).toEqual(["c", "b", "a"]);
      expect(newsLeft(NOTES, newsSeen([note("x", date), ...NOTES], nobody))).toEqual([]);
    }
    const seen = newsSeen([note("far", "2062-12-31")], nobody, "2026-12-31");
    expect(ids(newsLeft([note("far", "2062-12-31"), ...NOTES], seen))).toEqual(["c", "b", "a"]);
  });
  it("is nothing where there is nothing", () => {
    expect(newsSeen([], nobody)).toBe(nobody);
  });
});

function App({
  items = NOTES,
  since = "2026-01-01",
  hold = false,
}: {
  items?: H.News[];
  since?: string;
  hold?: boolean;
}) {
  const news = H.useNews({ items, since, hold });
  return (
    <>
      <input aria-label="Count" />
      <button type="button" onClick={news.again}>
        read again
      </button>
      <span data-testid="left">{news.left.length}</span>
      <H.WhatsNew {...news.window} />
    </>
  );
}
const inside = (ui: React.ReactElement, p: Partial<H.HadiConfig> = {}) => (
  <H.HadiProvider theme="light" {...p}>
    {ui}
  </H.HadiProvider>
);
const wait = (ms = 700) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const box = () => screen.queryByRole("dialog");

describe("the window of what is new", () => {
  beforeEach(() => {
    localStorage.clear();
    history.replaceState(null, "", "/");
    vi.useFakeTimers({ now: new Date("2027-01-02T08:00:00Z") });
  });
  afterEach(() => vi.useRealTimers());

  it("comes by itself once, and is read again from the menu", async () => {
    const { unmount } = render(inside(<App />));
    expect(box()).toBeNull();
    await wait();
    expect(box()?.textContent).toContain("Note a");
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(box()).toBeNull();
    expect(screen.getByTestId("left").textContent).toBe("0");
    unmount();
    render(inside(<App />));
    await wait(3000);
    expect(box()).toBeNull();
    fireEvent.click(screen.getByText("read again"));
    expect(box()?.querySelectorAll("li")).toHaveLength(3);
  });
  it("comes again when it was not closed, and Escape closes it for good", async () => {
    const first = render(inside(<App />));
    await wait();
    first.unmount();
    render(inside(<App />));
    await wait();
    fireEvent.keyDown(box()!, { key: "Escape" });
    expect(screen.getByTestId("left").textContent).toBe("0");
  });
  it("shows nothing of the past to who is new", async () => {
    render(inside(<App since="2026-12-31T09:30:00Z" />));
    await wait(3000);
    expect(box()).toBeNull();
  });
  it("keeps what was seen on the account", async () => {
    const kept = new Map<string, unknown>(),
      store = { read: (k: string) => kept.get(k), write: (k: string, v: unknown) => void kept.set(k, v) };
    const { unmount } = render(inside(<App />, { store }));
    await wait();
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    unmount();
    expect(kept.get("news.seen")).toEqual({
      until: "2026-12-01",
      ids: { c: "2026-12-31", b: "2026-12-31", a: "2026-12-10" },
    });
    expect(localStorage.getItem("hadi.news.seen")).toBeNull();
  });
  it("does not trust what is kept", async () => {
    localStorage.setItem("hadi.news.seen", '{"until":"2027-01-01"}');
    render(inside(<App />));
    await wait();
    expect(box()).not.toBeNull();
  });
  it("never lies over what is typed: it waits for the next page", async () => {
    const page = (name: string) =>
      inside(
        <>
          <App />
          <main key={name}>
            <textarea aria-label="Remark" />
          </main>
        </>,
      );
    const { rerender } = render(page("new"));
    fireEvent.input(screen.getByLabelText("Remark"), { target: { value: "4" } });
    await wait(3000);
    expect(box()).toBeNull();
    // The new record gets its number, and the address with it.
    history.pushState(null, "", "/orders/17");
    await wait(3000);
    expect(box()).toBeNull();
    rerender(page("list"));
    await wait();
    expect(box()).not.toBeNull();
  });
  it("comes on another page that shares the field, once a link led there", async () => {
    render(
      inside(
        <main>
          <App />
          <a href="#/shortages">Shortages</a>
        </main>,
      ),
    );
    fireEvent.input(screen.getByLabelText("Count"), { target: { value: "4" } });
    fireEvent.click(screen.getByText("Shortages"));
    history.replaceState(null, "", "#/shortages");
    // Pressed a second time, on arrival.
    fireEvent.click(screen.getByText("Shortages"));
    await wait();
    expect(box()).not.toBeNull();
  });
  it("stays away after a link that led nowhere else, though the record gets its number", async () => {
    render(
      inside(
        <main>
          <App />
          <a href="#notes">Notes</a>
          <a href="/orders/new">Again</a>
          <a href="tel:1">Call</a>
        </main>,
      ),
    );
    history.replaceState(null, "", "/orders/new");
    fireEvent.input(screen.getByLabelText("Count"), { target: { value: "4" } });
    for (const name of ["Notes", "Again", "Call"]) {
      fireEvent.click(screen.getByText(name));
      history.replaceState(null, "", "/orders/new#notes");
      await wait();
      history.replaceState(null, "", "/orders/17");
      await wait();
      expect(box()).toBeNull();
      // Pressed after the number came, too.
      fireEvent.click(screen.getByText(name === "Again" ? "Call" : name));
      await wait();
      expect(box()).toBeNull();
      history.replaceState(null, "", "/orders/new");
    }
  });
  it("takes a place on a page for that page, in addresses after #/ too", async () => {
    history.replaceState(null, "", "/#/orders/new");
    render(
      inside(
        <main>
          <App />
          <a href="#/orders/new#notes">Notes</a>
        </main>,
      ),
    );
    fireEvent.input(screen.getByLabelText("Count"), { target: { value: "4" } });
    fireEvent.click(screen.getByText("Notes"));
    history.replaceState(null, "", "/#/orders/new#notes");
    await wait(2000);
    expect(box()).toBeNull();
  });
  it("does not wait for a window that nobody can see", async () => {
    const chat = document.createElement("div");
    chat.setAttribute("role", "dialog");
    chat.checkVisibility = () => false;
    document.body.append(chat);
    render(inside(<App />));
    await wait();
    expect(screen.getByText("Note a")).not.toBeNull();
    chat.remove();
  });
  it("does not take what a scanner is about to write", async () => {
    render(inside(<App />));
    screen.getByLabelText("Count").focus();
    await wait(3000);
    expect(box()).toBeNull();
    screen.getByLabelText("Count").blur();
    await wait();
    expect(box()).not.toBeNull();
    expect(document.activeElement?.tagName).toBe("H3");
  });
  it("leaves for the next time what came in while it was open", async () => {
    const { rerender } = render(inside(<App />));
    await wait();
    rerender(inside(<App items={[note("d", "2026-12-31"), ...NOTES]} />));
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(screen.getByTestId("left").textContent).toBe("1");
  });
  it("waits while the application holds it, and while another window is open", async () => {
    function Page() {
      const [open, setOpen] = useState(true),
        [hold, setHold] = useState(true);
      return (
        <>
          <App hold={hold} />
          <button type="button" onClick={() => setHold(false)}>
            they have come
          </button>
          <H.Dialog open={open} onClose={() => setOpen(false)} title="A question" />
        </>
      );
    }
    render(inside(<Page />));
    await wait(2000);
    fireEvent.click(screen.getByText("they have come"));
    await wait(2000);
    expect(box()?.textContent).toContain("A question");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await wait();
    expect(box()?.textContent).toContain("Note a");
  });
  it("puts the notes of a day together, and the seventh behind a button", () => {
    const items = Array.from({ length: 8 }, (_, i) =>
      note(`${i}`, i < 5 ? "2026-12-31" : "2026-12-10", { href: `/p${i}` }),
    );
    const onClose = vi.fn();
    render(inside(<H.WhatsNew open onClose={onClose} items={items} />, { locale: "ar" }));
    expect(box()?.querySelectorAll("section")).toHaveLength(2);
    expect(box()?.querySelectorAll("li")).toHaveLength(6);
    fireEvent.click(screen.getByRole("button", { name: "اعرض اثنين آخرين" }));
    expect(box()?.querySelectorAll("li")).toHaveLength(8);
    const way = screen.getByRole("link", { name: "افتحه: Note 7" });
    expect(way.getAttribute("href")).toBe("/p7");
    way.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(way);
    expect(onClose).toHaveBeenCalled();
  });
});
