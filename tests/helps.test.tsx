import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactElement, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as H from "../src";
import { towards } from "../src/core/ring";
import { talkGroups } from "../src/core/talks";
import { wordsHeard } from "../src/core/voice";

const show = (ui: ReactElement, p: Partial<H.HadiConfig> = {}) =>
  render(
    <H.HadiProvider theme="light" {...p}>
      <H.ToastProvider>{ui}</H.ToastProvider>
    </H.HadiProvider>,
  );
const inHadi = (ui: ReactElement) => <H.HadiProvider theme="light">{ui}</H.HadiProvider>;
beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

const SAID = `**A-1** is late.
= Needed | 120 m
= Missing | 75 m | one delivery
Why:
- It did not come.
| Order | m |
|---|---|
| A-1 | 45 |
Something else.
First step: Ask the [supplier](https://example.com).`;

describe("the parts of an answer", () => {
  it("are read out of the words, in any order they came", () => {
    const of = H.readAnswer(SAID);
    expect(of.says).toBe("**A-1** is late.");
    expect(of.figures).toEqual([
      { label: "Needed", value: "120 m" },
      { label: "Missing", value: "75 m", note: "one delivery" },
    ]);
    expect(of.why?.map((x) => x.head)).toEqual(["Why", undefined, undefined]);
    expect(of.why?.[2]?.text).toBe("Something else.");
    expect(of.step).toEqual({ head: "First step", text: "Ask the [supplier](https://example.com)." });
    expect(H.readAnswer("تمام.\nأول خطوة: اسأل المورد").step?.text).toBe("اسأل المورد");
  });
  it("lose nothing that is written in another form, also inside code", () => {
    const of = H.readAnswer("Here:\n```\n= a | b\nWhy:\n```\nafter");
    expect(of.says).toBe("Here:");
    expect(of.figures).toBeUndefined();
    expect(of.why?.map((x) => x.text).join("\n")).toContain("= a | b\nWhy:");
    expect(H.readAnswer("One line").why).toBeUndefined();
    expect(H.readAnswer("")).toEqual({ says: "" });
  });
  it("are copied as plain words", () => {
    const words = H.plainAnswer(H.readAnswer(SAID));
    expect(words).toContain("Missing: 75 m (one delivery)");
    expect(words).toContain("Ask the supplier.");
    expect(words).not.toMatch(/\*\*|https/);
  });
  it("are drawn with the state as a word, and a sentence alone is no headline", () => {
    const { container } = show(<H.Said of={{ ...H.readAnswer(SAID), tone: "danger", state: "Late" }} />);
    expect(screen.getByText("Late")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(container.querySelector("[data-lone]")).toBeNull();
    show(<H.Said of={{ says: "Yes." }} />);
    expect(document.querySelector("[data-lone]")).toHaveTextContent("Yes.");
  });
  it("draw no link that runs something", () => {
    show(<H.RichText text={"[bad](javascript:alert(1)) [good](https://example.com)"} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});

describe("conversations", () => {
  const now = new Date(2026, 11, 22, 12),
    day = (d: number) => new Date(2026, 11, d, 9).toISOString(),
    names = { pinned: "Pinned", shared: "Shared", today: "Today", yesterday: "Yesterday", earlier: "Earlier" };
  const talks: H.Talk[] = [
    { id: "1", title: "Late orders", when: day(22) },
    { id: "2", title: "Scrap", when: day(21), says: "Twice" },
    { id: "3", title: "January", when: day(3), pinned: true },
    { id: "4", title: "From Omar", when: day(22), by: "Omar" },
    { id: "5", title: "A-1", when: day(1), about: "About A-1", pinned: true },
    { id: "6", title: "No date", when: "" },
  ];
  it("stand once each: what is open, pinned, shared, then by day", () => {
    expect(talkGroups(talks, names, now).map((g) => [g.title, g.rows.map((x) => x.id).join()])).toEqual([
      ["About A-1", "5"],
      ["Pinned", "3"],
      ["Shared", "4"],
      ["Today", "1"],
      ["Yesterday", "2"],
      ["Earlier", "6"],
    ]);
  });
  it("are found, pinned, named, and deleted only after a question", async () => {
    const me = userEvent.setup(),
      onPin = vi.fn(),
      onName = vi.fn(),
      onRemove = vi.fn(),
      onOpen = vi.fn();
    show(<H.Talks talks={talks} open="1" {...{ onPin, onName, onRemove, onOpen }} />);
    expect(screen.queryByRole("button", { name: /More for From Omar/ })).toBeNull();
    await me.type(screen.getByRole("searchbox"), "twice");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    const more = screen.getByRole("button", { name: /Scrap/, expanded: false });
    await me.click(more);
    await me.click(await screen.findByRole("menuitem", { name: "Pin" }));
    expect(onPin).toHaveBeenCalledWith(talks[1], true);
    await me.click(more);
    await me.click(await screen.findByRole("menuitem", { name: "Rename" }));
    const box = await screen.findByRole("textbox");
    await me.clear(box);
    await me.type(box, " Scrap of C {Enter}");
    expect(onName).toHaveBeenCalledWith(talks[1], "Scrap of C");
    await me.click(more);
    await me.click(await screen.findByRole("menuitem", { name: /Delete/ }));
    const ask = await screen.findByRole("alertdialog");
    expect(onRemove).not.toHaveBeenCalled();
    await me.click(within(ask).getAllByRole("button").at(-1)!);
    await waitFor(() => expect(onRemove).toHaveBeenCalledWith(talks[1]));
  });
});

describe("the assistant", () => {
  it("hands the focus to the conversations when they open, so that Escape leads back", async () => {
    const me = userEvent.setup();
    show(
      <H.Assistant
        turns={[]}
        onSend={() => {}}
        onClose={() => {}}
        talks={[{ id: "1", title: "First", when: "2026-12-20" }]}
        onTalk={() => {}}
      />,
    );
    await me.click(screen.getByRole("button", { name: "Chats" }));
    expect(document.activeElement?.closest(".hd-talks-find")).not.toBeNull();
    await me.keyboard("{Escape}");
    expect(document.activeElement?.tagName).toBe("TEXTAREA");
  });
  it("sends a next question at one press, changes the length, and copies the whole answer", async () => {
    const me = userEvent.setup(),
      onSend = vi.fn(),
      onLength = vi.fn(),
      onShare = vi.fn(),
      onFull = vi.fn(),
      turns: H.Turn[] = [
        { id: "1", from: "person", text: "Why?" },
        {
          id: "2",
          from: "assistant",
          answer: H.readAnswer(SAID),
          basis: "Files of today",
          sources: [{ label: "Orders" }],
        },
      ];
    show(
      <H.Assistant
        turns={turns}
        onSend={onSend}
        onClose={() => {}}
        next={["Who is late?"]}
        length="short"
        full={false}
        {...{ onLength, onShare, onFull }}
      />,
    );
    await me.click(screen.getByRole("button", { name: "Who is late?" }));
    expect(onSend).toHaveBeenCalledWith("Who is late?", []);
    await me.click(screen.getByRole("radio", { name: "Detailed" }));
    expect(onLength).toHaveBeenCalledWith("detailed");
    await me.click(screen.getByRole("button", { name: /Share/ }));
    expect(onShare).toHaveBeenCalled();
    await me.click(screen.getByRole("button", { name: /Copy/ }));
    expect(await navigator.clipboard.readText()).toContain("Missing: 75 m (one delivery)");
    expect(screen.getByText(/Files of today/)).toBeInTheDocument();
  });
  it("shares only after somebody is chosen", async () => {
    const me = userEvent.setup(),
      onSave = vi.fn();
    show(
      <H.ShareDialog
        title="Share"
        says="It is late"
        means="They see this alone"
        people={[
          { id: "1", name: "Sara" },
          { id: "2", name: "Omar", has: true },
        ]}
        onSave={onSave}
        onClose={() => {}}
      />,
    );
    const save = screen.getByRole("button", { name: /Share with/ });
    expect(save).toBeDisabled();
    await me.click(screen.getByRole("checkbox", { name: /Sara/ }));
    await me.click(screen.getByRole("button", { name: /Share with/ }));
    expect(onSave.mock.calls[0]![0]).toEqual(expect.arrayContaining(["1", "2"]));
  });
});

describe("the morning", () => {
  it("stays folded, and says when there is something new", async () => {
    const me = userEvent.setup(),
      brief = (of: number) => <H.Brief name="t" of={of} items={[{ name: "Worst", says: "A-1" }]} />;
    const at = show(brief(1));
    expect(screen.getByText("A-1")).toBeInTheDocument();
    await me.click(screen.getByRole("button"));
    expect(screen.queryByText("A-1")).toBeNull();
    const before = document.querySelector(".hd-brief")!.textContent!;
    at.unmount();
    show(brief(2));
    expect(screen.queryByText("A-1")).toBeNull();
    expect(document.querySelector(".hd-brief")!.textContent!.length).toBeGreaterThan(before.length);
    await me.click(screen.getByRole("button"));
    expect(screen.getByText("A-1")).toBeInTheDocument();
  });
});

describe("speaking", () => {
  const heard = (said: string, isFinal = true) => ({ isFinal, 0: { transcript: said } });
  it("takes a piece that is said again longer once, and keeps apart what may still change", () => {
    expect(wordsHeard([heard("what is"), heard("what is late"), heard("on line", false)])).toEqual({
      sure: "what is late",
      maybe: "on line",
    });
    expect(wordsHeard([heard("one"), heard("one"), heard("two")]).sure).toBe("one two");
  });
  class Ear {
    static last: Ear;
    onresult?: (e: unknown) => void;
    onerror?: (e: unknown) => void;
    onend?: () => void;
    lang = "";
    stopped = false;
    constructor() {
      Ear.last = this;
    }
    start() {}
    stop() {
      this.onend?.();
    }
    abort() {
      this.stopped = true;
    }
  }
  const withEar = (brand = "Google Chrome") => {
    vi.stubGlobal("webkitSpeechRecognition", Ear);
    Object.defineProperty(navigator, "vendor", { configurable: true, value: "Google Inc." });
    Object.defineProperty(navigator, "userAgentData", { configurable: true, value: { brands: [{ brand }] } });
  };
  afterEach(() => {
    Reflect.deleteProperty(navigator, "userAgentData");
    Reflect.deleteProperty(navigator, "vendor");
  });
  const Box = ({
    add,
    ...more
  }: {
    add: (words: string) => void;
    first?: string;
    tongues?: { value: string; label: string }[];
  }) => (
    <div className="hd-assistant">
      <div className="hd-assistant-foot">
        <H.Microphone add={add} {...more} />
      </div>
    </div>
  );

  it("puts the words in the box and never sends them", async () => {
    withEar();
    const me = userEvent.setup(),
      add = vi.fn();
    show(<Box add={add} />);
    await me.click(await screen.findByRole("button"));
    act(() => Ear.last.onresult?.({ results: [heard("what is late")] }));
    expect(add).not.toHaveBeenCalled();
    act(() => Ear.last.stop());
    expect(add).toHaveBeenCalledWith("what is late");
  });
  it("closes the microphone with the panel, and says why nothing was heard", async () => {
    withEar();
    const me = userEvent.setup(),
      add = vi.fn(),
      at = show(<Box add={add} />);
    await me.click(await screen.findByRole("button"));
    act(() => {
      Ear.last.onerror?.({ error: "not-allowed" });
      Ear.last.stop();
    });
    expect(add).not.toHaveBeenCalled();
    expect(await screen.findByText(/not allowed|allow/i)).toBeInTheDocument();
    await me.click(screen.getAllByRole("button")[0]!);
    at.unmount();
    expect(Ear.last.stopped).toBe(true);
  });
  it("listens first in the language it is given, then in the one the person picked", async () => {
    withEar();
    const me = userEvent.setup(),
      listens = async (first?: string) => {
        const at = show(<Box add={() => {}} first={first} />);
        await me.click(await screen.findByRole("button"));
        return { at, lang: Ear.last.lang };
      };
    for (const [first, lang] of [
      [undefined, "en-US"],
      ["ar", "ar-EG"],
      ["AR-eg", "ar-EG"],
      ["ar-SA", "ar-EG"],
      ["fr", "en-US"],
    ] as const) {
      const one = await listens(first);
      expect(one.lang).toBe(lang);
      one.at.unmount();
    }
    const { at } = await listens("ar");
    await me.click(screen.getByRole("radio", { name: "English" }));
    expect(Ear.last.lang).toBe("en-US");
    at.unmount();
    expect((await listens("ar")).lang).toBe("en-US");
  });
  it("leaves an application's own list as it was, and passes over a kept value that is no language", async () => {
    withEar();
    localStorage.setItem("hadi.speaks", "5");
    const own = [
      { value: "ar-EG", label: "A" },
      { value: "EN-US", label: "E" },
    ];
    show(<Box add={() => {}} tongues={own} />);
    await userEvent.click(await screen.findByRole("button"));
    expect(Ear.last.lang).toBe("ar-EG");
  });
  it("is not there where nobody knows who hears it", () => {
    withEar("Somebody else");
    show(<Box add={() => {}} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("the ring", () => {
  const run = vi.fn(),
    inner = vi.fn();
  const items: H.RingItem[] = [
    { id: "ask", label: "Ask", icon: null, says: "Asks", run },
    { id: "off", label: "Send", icon: null, says: "Sends", off: "Nothing to send", run },
    {
      id: "more",
      label: "More",
      icon: null,
      says: "Others",
      items: [{ id: "in", label: "Inside", icon: null, says: "In", run: inner }],
    },
  ];
  beforeEach(() => {
    run.mockClear();
    inner.mockClear();
  });
  const page = (
    <>
      <main id="hd-main">
        <table>
          <tbody>
            <tr data-key="A-1">
              <td>
                <button>A-1</button>
              </td>
            </tr>
          </tbody>
        </table>
      </main>
      <H.ActionRing
        find={(el) => {
          const key = el?.closest("[data-key]")?.getAttribute("data-key");
          return { kind: key ? "Order" : "Page", name: key ?? "Orders", items };
        }}
      />
    </>
  );
  it("knows the direction", () => {
    expect([towards(0, -9, 4), towards(9, 0, 4), towards(0, 9, 4), towards(-9, 0, 4)]).toEqual([0, 1, 2, 3]);
    expect(towards(-1, -20, 7)).toBe(0);
  });
  it("opens on what has the focus, by number, and what is off does nothing but says why", async () => {
    show(page);
    const row = screen.getByRole("button", { name: "A-1" });
    row.focus();
    fireEvent.keyDown(row, { key: "ArrowDown" });
    fireEvent.keyDown(row, { key: ".", code: "Period", ctrlKey: true });
    const menu = await screen.findByRole("menu");
    expect(menu).toHaveAccessibleName(/A-1/);
    fireEvent.keyDown(document.activeElement!, { key: "2", code: "Digit2" });
    expect(run).not.toHaveBeenCalled();
    expect(screen.getByText("Nothing to send")).toBeInTheDocument();
    fireEvent.keyDown(document.activeElement!, { key: "1", code: "Digit1" });
    await waitFor(() => expect(run).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("menu")).toBeNull();
    expect(row).toHaveFocus();
  });
  it("is a list by the menu key, with a second level that takes its place", async () => {
    show(page);
    const row = screen.getByRole("button", { name: "A-1" });
    row.focus();
    fireEvent.keyDown(row, { key: "F10", shiftKey: true });
    expect(await screen.findAllByRole("menuitem")).toHaveLength(3);
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: /Inside/ }));
    expect(inner).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });
  it("stays closed while something stands over the page", () => {
    show(
      <>
        {page}
        <div role="dialog" aria-modal="true">
          a question
        </div>
      </>,
    );
    // The browser here has no sizes: the window is in reach.
    document.querySelector("[role=dialog]")!.checkVisibility = () => true;
    fireEvent.keyDown(document.body, { key: ".", code: "Period", ctrlKey: true });
    expect(screen.queryByRole("menu")).toBeNull();
  });
  it("stays closed behind a window that puts the page out of reach without a word about it", () => {
    show(
      <>
        <div aria-hidden="true">{page}</div>
        <div role="dialog">a question</div>
      </>,
    );
    fireEvent.keyDown(document.body, { key: ".", code: "Period", ctrlKey: true });
    expect(screen.queryByRole("menu", { hidden: true })).toBeNull();
  });
  it("opens beside a panel of the application's own that leaves the page to be used", async () => {
    show(
      <>
        {page}
        <div role="dialog" aria-label="Order">
          <button>In the panel</button>
        </div>
      </>,
    );
    screen.getByRole("button", { name: "In the panel" }).focus();
    fireEvent.keyDown(document.body, { key: ".", code: "Period", ctrlKey: true });
    expect(await screen.findByRole("menu")).toBeInTheDocument();
  });
  it("leaves the press to the browser where nothing stands in it, and does not come by itself later", async () => {
    const Page = ({ of }: { of: H.RingItem[] }) => (
      <>
        <main id="hd-main">the page</main>
        <H.ActionRing find={() => ({ kind: "Page", name: "Orders", items: of })} />
      </>
    );
    const wheel = () => {
      const main = document.getElementById("hd-main")!;
      fireEvent.pointerDown(main, { button: 1, pointerType: "mouse" });
      // `false`: the press was taken from the browser.
      const left = fireEvent.mouseDown(main, { button: 1 });
      fireEvent.pointerUp(main, { button: 1 });
      return left;
    };
    const { rerender } = render(inHadi(<Page of={[]} />));
    expect(wheel()).toBe(true);
    expect(fireEvent.keyDown(document.body, { key: ".", code: "Period", ctrlKey: true })).toBe(true);
    rerender(inHadi(<Page of={items} />));
    expect(screen.queryByRole("menu")).toBeNull();
    expect(wheel()).toBe(false);
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    // Open, and what was in it goes: it is closed for good.
    rerender(inHadi(<Page of={[]} />));
    expect(screen.queryByRole("menu")).toBeNull();
    rerender(inHadi(<Page of={items} />));
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("rounds and choices", () => {
  it("keeps the pages of a round under a name", async () => {
    const me = userEvent.setup(),
      onKeep = vi.fn();
    let n = 0;
    show(
      <H.StepMaker page={() => ({ label: `Page ${++n}`, at: `#${n}` })} most={2} onKeep={onKeep} onClose={() => {}} />,
    );
    await me.click(screen.getByRole("button", { name: /Add/ }));
    await me.click(screen.getByRole("button", { name: /Add/ }));
    expect(screen.getByRole("button", { name: /Add/ })).toBeDisabled();
    await me.type(screen.getByRole("textbox"), "  My   morning {Enter}");
    expect(onKeep).toHaveBeenCalledWith("My morning", [
      { label: "Page 1", at: "#1" },
      { label: "Page 2", at: "#2" },
    ]);
  });
  it("changes places in the ring instead of giving one action twice", async () => {
    const me = userEvent.setup(),
      onSave = vi.fn();
    show(
      <H.RingPlaces
        places={["a", "mine"]}
        usual={["a", "b"]}
        all={["a", "b", "c", "mine"].map((id) => ({ id, label: id }))}
        own={[{ id: "mine", label: "Mine" }]}
        onSave={onSave}
        onClose={() => {}}
      />,
    );
    const [first, second] = screen.getAllByRole("combobox") as HTMLSelectElement[];
    await me.selectOptions(first!, "mine");
    expect([first!.value, second!.value]).toEqual(["mine", "a"]);
    await me.click(screen.getByRole("button", { name: /Mine/ }));
    expect(first!.value).toBe("b");
    await me.click(screen.getByRole("button", { name: /Save/ }));
    expect(onSave).toHaveBeenCalledWith(["b", "a"], []);
  });
});

describe("work on the page", () => {
  let press: ((yes: boolean) => void) | undefined;
  const done: string[] = [];
  function Works({ back, fails }: { back?: () => void; fails?: boolean }) {
    const walk = H.useWalk(),
      [steps] = useState<H.WalkStep[]>(() => [
        { label: "One", run: () => void done.push("one") },
        {
          label: "Two",
          run: async ({ person }) => {
            if (fails) return "It did not open.";
            const yes = await person(new Promise((ok) => (press = ok)));
            if (yes) done.push("two");
          },
        },
      ]);
    return (
      <>
        <main id="hd-main">
          <button>of the page</button>
        </main>
        <button onClick={() => walk.begin("Both", steps, back)}>Begin</button>
        <H.WalkBar walk={walk} name="Helper" />
      </>
    );
  }
  beforeEach(() => {
    done.length = 0;
    press = undefined;
  });
  it("stops for the person's press, and takes the page back afterwards", async () => {
    const me = userEvent.setup(),
      back = vi.fn();
    show(<Works back={back} />);
    await me.click(screen.getByText("Begin"));
    await waitFor(() => expect(press).toBeDefined(), { timeout: 4000 });
    expect(done).toEqual(["one"]);
    expect(within(screen.getByRole("region")).getByRole("status")).toHaveTextContent(/Two/);
    act(() => press!(true));
    await waitFor(() => expect(done).toEqual(["one", "two"]));
    await me.click(await screen.findByRole("button", { name: /back/i }, { timeout: 4000 }));
    expect(back).toHaveBeenCalledTimes(1);
  });
  it("says at the end that the person's own press is saved, and without one that nothing was changed", async () => {
    show(<Works />);
    fireEvent.click(screen.getByText("Begin"));
    await waitFor(() => expect(press).toBeDefined(), { timeout: 4000 });
    act(() => press!(true));
    const bar = await screen.findByText(/What you pressed yourself is saved/, {}, { timeout: 4000 });
    expect(bar).not.toHaveTextContent(/The page stays/);
    fireEvent.click(screen.getByText("Begin"));
    press = undefined;
    await waitFor(() => expect(press).toBeDefined(), { timeout: 4000 });
    act(() => press!(false));
    expect(await screen.findByText(/Nothing was changed for anybody/, {}, { timeout: 4000 })).toBeInTheDocument();
  });
  it("says so too when the form was saved after they stopped it", async () => {
    show(<Works />);
    fireEvent.click(screen.getByText("Begin"));
    await waitFor(() => expect(press).toBeDefined(), { timeout: 4000 });
    fireEvent.click(screen.getByRole("button", { name: "Leave it" }));
    expect(screen.getByText(/closed without saving/)).toBeInTheDocument();
    await act(async () => press!(true));
    expect(screen.getByText(/What you pressed yourself is saved/)).toBeInTheDocument();
    // A form that never answers holds no other walk.
    press = undefined;
    fireEvent.click(screen.getByText("Begin"));
    await waitFor(() => expect(press).toBeDefined(), { timeout: 4000 });
  });
  it("does not do a second time what was saved before the person took over", async () => {
    let runs = 0,
      free!: () => void;
    function One() {
      const walk = H.useWalk(),
        [steps] = useState<H.WalkStep[]>(() => [
          {
            label: "Give it",
            run: async ({ person }) => {
              runs++;
              await person(Promise.resolve(true));
              await new Promise<void>((ok) => (free = ok));
              // As a step says that waited for the page and was interrupted.
              return "It did not show.";
            },
          },
        ]);
      return (
        <>
          <main id="hd-main">page</main>
          <button onClick={() => walk.begin("One", steps)}>Begin</button>
          <H.WalkBar walk={walk} />
        </>
      );
    }
    show(<One />);
    fireEvent.click(screen.getByText("Begin"));
    await waitFor(() => expect(free).toBeDefined(), { timeout: 4000 });
    fireEvent.pointerDown(screen.getByText("page"));
    fireEvent.click(await screen.findByRole("button", { name: /Carry on/ }));
    await act(async () => free());
    expect(await screen.findByText(/is saved/, {}, { timeout: 4000 })).toBeInTheDocument();
    expect(runs).toBe(1);
  });
  it("keeps the same steps begun again apart from the walk before, whose form was still open", async () => {
    const ran: string[] = [],
      forms: ((yes: boolean) => void)[] = [];
    const step = (label: string): H.WalkStep => ({
      label,
      run: async ({ person }) => {
        ran.push(label);
        await person(new Promise((ok) => forms.push(ok)));
      },
    });
    function Three() {
      const walk = H.useWalk(),
        [steps] = useState(() => ["a", "b", "c"].map(step));
      return (
        <>
          <button onClick={() => walk.begin("Three", steps)}>Begin</button>
          <H.WalkBar walk={walk} />
        </>
      );
    }
    show(<Three />);
    fireEvent.click(screen.getByText("Begin"));
    await waitFor(() => expect(forms).toHaveLength(1), { timeout: 4000 });
    fireEvent.click(screen.getByRole("button", { name: "Leave it" }));
    fireEvent.click(screen.getByText("Begin"));
    await waitFor(() => expect(forms).toHaveLength(2), { timeout: 4000 });
    // The form of the first walk: the second one still waits for its own.
    await act(async () => forms[0]!(true));
    expect(screen.getByText("Waits for your press")).toBeInTheDocument();
    expect(screen.getByText(/Nothing is changed yet/)).toBeInTheDocument();
    for (const n of [2, 3]) {
      await act(async () => forms[n - 1]!(true));
      await waitFor(() => expect(forms).toHaveLength(n + 1), { timeout: 4000 });
    }
    expect(ran).toEqual(["a", "a", "b", "c"]);
  });
  it("does not say that nothing was done once a step had begun, in the bar and in the card", async () => {
    let end: (() => void) | undefined;
    function One() {
      const walk = H.useWalk(),
        [steps] = useState<H.WalkStep[]>(() => [
          { label: "Open the list", at: () => document.body, run: () => new Promise<void>((ok) => (end = ok)) },
          { label: "Filter", run: () => {} },
        ]);
      return (
        <>
          <button onClick={() => walk.begin("One", steps)}>Begin</button>
          <H.WalkBar walk={walk} />
          <H.WalkCard
            title="Card"
            steps={steps.map((s) => s.label)}
            mode={walk.mode}
            at={walk.at}
            said={walk.said}
            onBegin={() => {}}
          />
        </>
      );
    }
    show(<One />);
    fireEvent.click(screen.getByText("Begin"));
    await waitFor(() => expect(end).toBeDefined(), { timeout: 4000 });
    fireEvent.click(screen.getByRole("button", { name: /Stop/ }));
    expect(screen.queryByText(/Nothing was done/)).toBeNull();
    expect(screen.getAllByText(/The page stays as it is now/)).toHaveLength(2);
    // Begun again and stopped while the hand is still on its way: then it is true.
    await act(async () => end!());
    fireEvent.click(screen.getByText("Begin"));
    fireEvent.click(screen.getByRole("button", { name: /Stop/ }));
    expect(screen.getAllByText(/Nothing was done/)).toHaveLength(2);
  });
  it("does not count a step as done that failed without words, nor wait for a press after a save that failed", async () => {
    let after: (() => void) | undefined;
    function One() {
      const walk = H.useWalk(),
        [steps] = useState<H.WalkStep[]>(() => [
          {
            label: "Give it",
            run: async ({ person }) => {
              await person(Promise.reject(new Error("no line"))).catch(() => {});
              await new Promise<void>((ok) => (after = ok));
              throw new Error();
            },
          },
        ]);
      return (
        <>
          <button onClick={() => walk.begin("One", steps)}>Begin</button>
          <output>{`${walk.mode} ${walk.at}`}</output>
          <H.WalkBar walk={walk} />
        </>
      );
    }
    show(<One />);
    fireEvent.click(screen.getByText("Begin"));
    await waitFor(() => expect(after).toBeDefined(), { timeout: 4000 });
    expect(screen.getByText("runs 0")).toBeInTheDocument();
    await act(async () => after!());
    expect(await screen.findByText("stopped 0")).toBeInTheDocument();
    expect(within(screen.getByRole("region")).getByRole("status")).toHaveTextContent("Not done");
    expect(screen.queryByText(/Nothing was done/)).toBeNull();
  });
  it("says what went wrong and goes no further", async () => {
    const me = userEvent.setup();
    show(<Works fails />);
    await me.click(screen.getByText("Begin"));
    expect(await screen.findByText(/It did not open/, {}, { timeout: 4000 })).toBeInTheDocument();
    expect(done).toEqual(["one"]);
  });
  it("pauses under the person's own hand, and Escape stops it", async () => {
    show(<Works />);
    fireEvent.click(screen.getByText("Begin"));
    await screen.findByRole("region");
    fireEvent.pointerDown(screen.getByText("of the page"));
    fireEvent.click(await screen.findByRole("button", { name: /Carry on/ }));
    fireEvent.keyDown(document.body, { key: "Escape" });
    await act(() => new Promise((ok) => setTimeout(ok, 50)));
    expect(screen.queryByRole("button", { name: /Carry on/ })).toBeNull();
    expect(done.length).toBeLessThan(2);
  });
});

describe("the words of a piece", () => {
  const items = [{ name: "Worst", says: "A-1" }];
  it("come with it, in the language of the page, and those the application gives win", () => {
    const { unmount } = show(<H.Brief name="w" of={1} items={items} />);
    expect(screen.getByText("This morning")).toBeInTheDocument();
    unmount();
    const arabic = show(<H.Brief name="w" of={1} items={items} />, { locale: "ar-EG" });
    expect(screen.getByText("هذا الصباح")).toBeInTheDocument();
    arabic.unmount();
    show(<H.Brief name="w" of={1} items={items} />, { locale: "ar-EG", strings: { brief: "Ce matin" } });
    expect(screen.getByText("Ce matin")).toBeInTheDocument();
  });
  it("are not among those that every page carries", () => {
    let words: object = {};
    const See = () => ((words = H.useHadi().t), null);
    show(<See />);
    expect(words).toHaveProperty("search");
    expect(words).not.toHaveProperty("walkOn");
  });
});
