import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import * as H from "../src";

const show = (ui: ReactElement, p: Partial<H.HadiConfig> = {}) =>
  render(
    <H.HadiProvider theme="light" {...p}>
      {ui}
    </H.HadiProvider>,
  );

describe("the star of whoever follows a thing", () => {
  it("says what it will be, and opens nothing under it", () => {
    const onFollow = vi.fn(),
      row = vi.fn();
    const ui = (on: boolean) => (
      <H.HadiProvider theme="light">
        <div onClick={row}>
          <H.Follow name="A-1" on={on} onFollow={onFollow} />
        </div>
      </H.HadiProvider>
    );
    const { rerender } = render(ui(false));
    const star = screen.getByRole("button", { name: "Follow A-1", pressed: false });
    fireEvent.click(star);
    expect(onFollow).toHaveBeenLastCalledWith(true);
    rerender(ui(true));
    fireEvent.click(screen.getByRole("button", { name: "Follow A-1", pressed: true }));
    expect(onFollow).toHaveBeenLastCalledWith(false);
    expect(row).not.toHaveBeenCalled();
  });
  it("takes no second press while it is kept", () => {
    const onFollow = vi.fn(),
      row = vi.fn();
    show(
      <div onClick={row}>
        <H.Follow name="A-1" on={false} onFollow={onFollow} busy />
      </div>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onFollow).not.toHaveBeenCalled();
    expect(row).not.toHaveBeenCalled();
  });
  it("has its word in the language of the page, or in the application's own", () => {
    show(<H.Follow long name="A-1" on onFollow={() => {}} />, { locale: "ar" });
    expect(screen.getByRole("button", { name: "تتابعه: A-1" }).textContent).toBe("تتابعه");
    show(<H.Follow long name="B-2" on={false} onFollow={() => {}} />, {
      strings: { follow: "Watch", followOne: (name) => `Watch ${name}` },
    });
    expect(screen.getByRole("button", { name: "Watch B-2" }).textContent).toBe("Watch");
  });
});

describe("what a thing was before", () => {
  it("is not there where nothing changed", () => {
    const { container } = show(<H.Was />);
    expect(container.querySelector(".hd-was")).toBeNull();
  });
  it("says it, and which way it went, also to who does not see the arrow", () => {
    const { container } = show(<H.Was state="Ready" turn="worse" />);
    expect(container.querySelector(".hd-was")?.textContent).toBe("Got worse, was Ready");
    expect(container.querySelector("svg")?.getAttribute("data-tone")).toBe("danger");
  });
  it("draws no arrow where nobody said which way is better", () => {
    const { container } = show(<H.Was state="Line A" />);
    expect(container.querySelector(".hd-was")?.textContent).toBe("was Line A");
    expect(container.querySelector("svg")).toBeNull();
  });
  it("is only new where there was nothing before", () => {
    const { container } = show(<H.Was state="Ready" turn="new" />, { locale: "ar" });
    expect(container.querySelector(".hd-was")?.textContent).toBe("جديد");
  });
  it("stands as a sign alone with its words kept for a screen reader", () => {
    const { container } = show(<H.Was state="جاهز" turn="better" alone />, { locale: "ar" });
    expect(container.querySelector(".hd-was > .hd-sr")?.textContent).toBe("أصبح أفضل، كان: جاهز");
  });
  it("keeps its words when it is alone and has no sign", () => {
    const { container } = show(<H.Was state="Line A" alone />);
    expect(container.querySelector(".hd-was > .hd-sr")).toBeNull();
    expect(container.textContent).toBe("was Line A");
  });
});
