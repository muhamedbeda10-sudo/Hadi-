import {
  Check,
  Circle,
  CircleStop,
  Hand,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Undo2,
} from "lucide-react";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useEvent, useMedia } from "../foundation/hooks";
import { goesWith, movedUnder } from "../foundation/press";
import { useHadi, useWords } from "../foundation/provider";
import { WALK } from "../words/walk";
import { Button, IconButton } from "./button";
import { Field, Select, TextInput } from "./field";
import { Dialog } from "./overlay";
import type { RingItem } from "./ring";
import { Notice, Section } from "./show";

/** Pages one after the other, at the foot of the page: a morning round, the suppliers to call. The page stays free under the hand, and the bar says where the person is. The application goes to each step. */
export function StepBar({
  label,
  steps,
  at,
  reads,
  onStep,
  onStop,
}: {
  /** The name of the round: "My morning". */
  label: string;
  /** What each step is called. Null: they are being looked up, and `reads` says so. */
  steps: string[] | null;
  at: number;
  reads?: string;
  /** To the step with this number. One past the last ends it. */
  onStep: (at: number) => void;
  onStop: () => void;
}) {
  const t = useWords(WALK),
    last = at + 1 === steps?.length;
  // "Back" comes where "Next" was, "Next" where "Back" was, and "Done" in the place of "Next": a double press is one step.
  useLayoutEffect(() => movedUnder(), [at, last]);
  return (
    <Bar label={t.macro(label)}>
      <Dots all={steps?.length ?? 0} done={at + 1} />
      <span role="status">
        <b>{label}</b> · {steps ? `${t.walkOf(at + 1, steps.length)} · ${steps[at] ?? ""}` : (reads ?? t.loading)}
      </span>
      <span className="hd-stepbar-ways">
        {at > 0 && <Button onClick={() => onStep(at - 1)}>{t.back}</Button>}
        {steps && (
          <Button variant="main" onClick={() => onStep(at + 1)}>
            {last ? t.done : t.next}
          </Button>
        )}
        {!last && (
          <Button variant="quiet" onClick={onStop}>
            {t.stop}
          </Button>
        )}
      </span>
    </Bar>
  );
}
const Dots = ({ all, done, now = -1 }: { all: number; done: number; now?: number }) => (
  <span className="hd-stepbar-steps" aria-hidden>
    {Array.from({ length: all }, (_, i) => (
      <i key={i} data-done={i < done || undefined} data-now={i === now || undefined} />
    ))}
  </span>
);
/** Stands over the page and its panels, at the foot: what lies at the end of a list can still be moved to above it. */
function Bar({ label, children, form }: { label: string; children: ReactNode; form?: () => void }) {
  const { portal } = useHadi(),
    bar = useRef<HTMLElement | null>(null);
  // It comes over the page, and when it goes the page or the menu at the foot lies under the second press of a double one.
  useLayoutEffect(() => {
    movedUnder();
    return () => movedUnder();
  }, []);
  // How much the end of the page is moved up: the bar grows with larger words, a fault and the steps of a round.
  useEffect(() => {
    const el = bar.current,
      page = document.documentElement;
    if (!el || typeof ResizeObserver === "undefined") return;
    let frame = 0;
    const write = () => {
        const { top, height } = el.getBoundingClientRect();
        if (height) page.style.setProperty("--hd-stepbar-room", `${Math.ceil(innerHeight - top) + 12}px`);
      },
      later = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(write);
      },
      see = new ResizeObserver(later);
    see.observe(el);
    // It stands on the menu at the foot of a phone, and moves with it.
    const foot = document.querySelector(".hd-bottom");
    if (foot) see.observe(foot);
    addEventListener("resize", later);
    return () => {
      see.disconnect();
      removeEventListener("resize", later);
      cancelAnimationFrame(frame);
      page.style.removeProperty("--hd-stepbar-room");
    };
  }, [portal]);
  if (!portal) return null;
  return createPortal(
    form ? (
      <form
        ref={(el) => void (bar.current = el)}
        className="hd-stepbar"
        aria-label={label}
        onSubmit={(e) => {
          e.preventDefault();
          form();
        }}
      >
        {children}
      </form>
    ) : (
      <div ref={(el) => void (bar.current = el)} className="hd-stepbar" role="region" aria-label={label}>
        {children}
      </div>
    ),
    portal,
  );
}

/** Makes a round of pages of one's own: the person goes from page to page as always, and adds each one as it stands. */
export function StepMaker<Step extends { label: string }>({
  page,
  most = 8,
  busy,
  fault,
  onKeep,
  onClose,
}: {
  /** The page as it is set up now, with what it is called: asked for when "Add" is pressed. */
  page: () => Step;
  most?: number;
  busy?: boolean;
  fault?: ReactNode;
  onKeep: (name: string, steps: Step[]) => void;
  onClose: () => void;
}) {
  const t = useWords(WALK),
    [steps, setSteps] = useState<Step[]>([]),
    [name, setName] = useState(""),
    said = name.trim().replace(/\s+/g, " ");
  return (
    <Bar label={t.newMacro} form={() => !busy && steps.length && said && onKeep(said, steps)}>
      <span role="status">
        <b>{t.newMacro}</b> · {steps.length ? steps.map((s, i) => `${i + 1}. ${s.label}`).join("  ") : t.macroBegin}
      </span>
      {steps.length > 0 && (
        <TextInput
          aria-label={t.itsName}
          placeholder={t.itsName}
          dir="auto"
          maxLength={20}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      )}
      <span className="hd-stepbar-ways">
        <Button disabled={steps.length >= most} onClick={goesWith(() => setSteps([...steps, page()]))}>
          {t.addPage}
        </Button>
        {steps.length > 0 && (
          <IconButton
            variant="quiet"
            icon={<Undo2 />}
            label={t.takeOffLast}
            onClick={() => {
              // It may be pressed again for the one before. After the last it is gone, and another button lies there.
              movedUnder(true);
              setSteps(steps.slice(0, -1));
            }}
          />
        )}
        {steps.length > 0 && (
          <Button type="submit" variant="main" busy={busy} disabled={!said}>
            {t.keepIt}
          </Button>
        )}
        <Button variant="quiet" onClick={onClose}>
          {t.cancel}
        </Button>
      </span>
      {fault && (
        <span role="alert" className="hd-stepbar-fault">
          {fault}
        </span>
      )}
    </Bar>
  );
}

/** Which actions stand in the ring of a page, chosen by each person. An action that stands somewhere already changes places. */
export function RingPlaces({
  places: first,
  usual,
  all,
  own = [],
  ownTitle,
  busy,
  fault,
  onSave,
  onClose,
}: {
  /** The ids of the actions, place by place. */
  places: string[];
  /** As the application begins. */
  usual: string[];
  /** Everything that can stand in it. */
  all: Pick<RingItem, "id" | "label">[];
  /** The rounds of pages this person made: each can be deleted here. */
  own?: { id: string; label: string; says?: string }[];
  ownTitle?: string;
  busy?: boolean;
  fault?: ReactNode;
  onSave: (places: string[], own: string[]) => void;
  onClose: () => void;
}) {
  const t = useWords(WALK),
    [places, setPlaces] = useState(first),
    [left, setLeft] = useState(own),
    there = all.filter((x) => left.some((o) => o.id === x.id) || !own.some((o) => o.id === x.id)),
    dirty = places.join() !== first.join() || left.length !== own.length;
  const put = (at: number, id: string) =>
    setPlaces(places.map((now, i) => (i === at ? id : now === id ? places[at]! : now)));
  const remove = (id: string) => {
    const free = usual.find((x) => !places.includes(x)) ?? there.find((x) => x.id !== id && !places.includes(x.id))?.id;
    setLeft(left.filter((x) => x.id !== id));
    setPlaces(places.flatMap((x) => (x !== id ? x : (free ?? []))));
  };
  return (
    <Dialog
      open
      wide
      title={t.chooseRing}
      onClose={onClose}
      dirty={dirty}
      actions={
        <>
          <Button disabled={places.join() === usual.join()} onClick={() => setPlaces(usual)}>
            {t.asAtFirst}
          </Button>
          <Button onClick={onClose}>{t.cancel}</Button>
          <Button
            variant="main"
            busy={busy}
            disabled={!dirty}
            onClick={() =>
              onSave(
                places,
                left.map((x) => x.id),
              )
            }
          >
            {t.saveRing}
          </Button>
        </>
      }
    >
      <div className="hd-ring-choose">
        <p className="hd-note">{t.ringMeans}</p>
        <div className="hd-ring-places">
          {places.map((id, i) => (
            <Field key={i} label={t.ringPlace(i + 1)}>
              <Select
                value={id}
                onChange={(e) => put(i, e.target.value)}
                options={there.map((x) => ({ value: x.id, label: x.label }))}
              />
            </Field>
          ))}
        </div>
        {left.length > 0 && (
          <Section title={ownTitle ?? t.saved} level={3}>
            <ul className="hd-ring-own">
              {left.map((x) => (
                <li key={x.id}>
                  <span className="hd-grow">
                    <strong>{x.label}</strong>
                    {x.says && <small className="hd-note">{x.says}</small>}
                  </span>
                  <IconButton
                    variant="quiet"
                    icon={<Trash2 />}
                    label={`${t.remove}: ${x.label}`}
                    onClick={goesWith(() => remove(x.id))}
                  />
                </li>
              ))}
            </ul>
          </Section>
        )}
        {fault && <Notice tone="danger">{fault}</Notice>}
      </div>
    </Dialog>
  );
}

// ------------------------------------------------------------------ the assistant at work on the page

export interface WalkGround {
  /** False once the person stopped it or took over: what a step still does then has to end. */
  alive: () => boolean;
  /** Waits until the page shows something, such as a table that has finished loading. False: it was stopped, or took longer than 20 seconds. */
  until: (what: () => boolean) => Promise<boolean>;
  /** The step filled in a form, and the last press is the person's. It gives true when they saved, false when they closed it. */
  person: (answer: Promise<boolean>) => Promise<boolean>;
}
export interface WalkStep {
  /** "Filter by Line B". */ label: string;
  /** What a person would press for it. The hand goes there and presses, for the eyes alone. */
  at?: () => Element | null | undefined;
  /** Does what that press does, by the application's own way, and ends when the page shows it. Words it gives say why it could not, and the walk stops there. When the person takes over in the middle and then carries on, it runs once more from its beginning, unless they had saved in it: it looks first at what is there already. */
  run: (ground: WalkGround) => Promise<string | void> | string | void;
}
export type WalkMode = "ready" | "runs" | "paused" | "waits" | "done" | "stopped";
export interface Walk {
  title: string;
  steps: WalkStep[];
  mode: WalkMode;
  /** The step it is on: so many are done. */ at: number;
  /** Why it stopped. */ said: string;
  /** The person has pressed a last press in it, so something is saved. */ saved: boolean;
  begin: (title: string, steps: WalkStep[], back?: () => void) => void;
  pause: () => void;
  goOn: () => void;
  stop: () => void;
  /** Leads to where the person was. */ back?: () => void;
  close: () => void;
}
/** How long the hand is on its way, presses, and rests, so that eyes can follow. */
const PACE = { way: 600, press: 170, rest: 450 },
  PATIENCE = 20_000,
  wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
interface Going {
  title: string;
  steps: WalkStep[];
  mode: WalkMode;
  at: number;
  said: string;
  back?: () => void;
  /** The person pressed the last press of a step, so something is saved. */ saved: boolean;
}
const NONE: Going = { title: "", steps: [], mode: "ready", at: 0, said: "", saved: false };

/** Steps on the page that the assistant carries out before the person's eyes, with their own rights. They can stop it at any moment; a press of theirs on the page takes over. What would change something for others is filled in, and the last press is theirs. Give what it returns to `WalkBar`, and to `WalkCard` under the answer. */
export function useWalk(): Walk {
  const t = useWords(WALK),
    [now, setNow] = useState<Going>(NONE),
    is = useRef(now),
    turn = useRef(0),
    /** Which walk it is: an application may begin the same steps again while the form of the walk before is still open. */ walkNo =
      useRef(0),
    /** A step has begun: from then on something may have been pressed on the page, also in a step that does not end. */ begun =
      useRef(false),
    /** The step that is still at work after the person took over. */ working = useRef<Promise<unknown> | null>(null);
  const put = useCallback((next: Partial<Going>) => {
    is.current = { ...is.current, ...next };
    setNow(is.current);
  }, []);
  useEffect(
    () => () => {
      turn.current++;
    },
    [],
  );
  const go = useEvent(async () => {
    const mine = ++turn.current,
      alive = () => turn.current === mine,
      until: WalkGround["until"] = async (what) => {
        for (const end = Date.now() + PATIENCE; Date.now() < end; await wait(60)) {
          if (!alive()) return false;
          // In another tab nobody would see it.
          if (document.visibilityState !== "hidden" && what()) return true;
        }
        return false;
      };
    let saved = false;
    const person: WalkGround["person"] = async (answer) => {
      if (alive()) put({ mode: "waits" });
      let yes = false;
      try {
        yes = await answer;
      } finally {
        // Also when saving failed: nobody waits for a press then.
        if (alive()) put({ mode: "runs" });
      }
      if (yes) {
        saved = true;
        // Also of a form that was still open when they stopped it: what was said then is no longer true.
        if (walkNo.current === own) put(is.current.mode === "stopped" ? { saved, said: t.walkSaved } : { saved });
      }
      return yes;
    };
    const own = walkNo.current;
    put({ mode: "runs", said: "" });
    // Never two steps at a time: what one began before the person took over comes to its end first.
    await working.current;
    while (alive() && is.current.at < is.current.steps.length) {
      const step = is.current.steps[is.current.at]!;
      let why: string | void;
      try {
        await point(step.at?.(), alive);
        if (!alive()) return;
        saved = false;
        begun.current = true;
        const run = Promise.resolve(step.run({ alive, until, person }));
        working.current = run.catch(() => {});
        why = await run;
      } catch (e) {
        why = (e instanceof Error ? e.message : `${e ?? ""}`) || t.walkNot;
      }
      if (!alive()) {
        // Saved by the person before they took over: it is not done a second time, whatever the step says of its end.
        if (saved && walkNo.current === own && live()) put({ at: is.current.at + 1 });
        return;
      }
      if (why) return finish("stopped", why);
      put({ at: is.current.at + 1 });
      await wait(PACE.rest);
    }
    if (alive()) finish("done", "");
  });
  const finish = (mode: "done" | "stopped", said: string) => {
    turn.current++;
    point(null);
    const { saved, at } = is.current,
      // The bar and the card say by themselves that nothing was done where no step is done, and that is so only before the first began.
      half = !at && begun.current && !said && !saved && t.walkStays;
    put({ mode, said: [said, saved && t.walkSaved, half].filter(Boolean).join(" ") });
  };
  const live = () => ["runs", "waits", "paused"].includes(is.current.mode);
  return {
    ...now,
    begin: (title, steps, back) => {
      if (live()) return;
      working.current = null;
      begun.current = false;
      walkNo.current++;
      put({ title, steps, back, at: 0, said: "", saved: false, mode: "runs" });
      void go();
    },
    pause: () => {
      if (is.current.mode !== "runs") return;
      turn.current++;
      point(null);
      put({ mode: "paused" });
    },
    goOn: () => {
      if (is.current.mode === "paused") void go();
    },
    stop: () => {
      if (live()) finish("stopped", is.current.mode === "waits" ? (is.current.saved ? t.walkShut : t.walkLeft) : "");
    },
    close: () => {
      if (!live()) put(NONE);
    },
  };
}

interface Spot {
  x: number;
  y: number;
  w: number;
  h: number;
  down: boolean;
}
/** Where the hand of the walk is drawn: `WalkBar` listens. */
let hand: (at: Spot | null) => void = () => {};
/** For the eyes alone: the hand goes there, and presses. */
async function point(el: Element | null | undefined, alive: () => boolean = () => true) {
  if (!el) return hand(null);
  el.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  const { left: x, top: y, width: w, height: h } = el.getBoundingClientRect();
  hand({ x, y, w, h, down: false });
  await wait(PACE.way);
  if (!alive()) return;
  hand({ x, y, w, h, down: true });
  await wait(PACE.press);
  if (alive()) hand({ x, y, w, h, down: false });
}

const PAGE = "#hd-main,.hd-side,.hd-smallbar,.hd-bottom,.hd-topbar,.hd-workbar";
/** What everybody sees while the assistant works on the page: its hand, a ring round what it presses, a frame round the page, and a bar with Stop. Escape stops it too. One of it stands in the application, inside `HadiProvider`. */
export function WalkBar({ walk, name }: { walk: Walk; /** Of the assistant. */ name?: string }) {
  const { portal } = useHadi(),
    t = useWords(WALK),
    small = useMedia("(max-width: 640px)"),
    [spot, setSpot] = useState<Spot | null>(null),
    { mode, steps, at, said } = walk,
    called = name ?? t.assistant;
  useEffect(() => {
    hand = setSpot;
    return () => {
      if (hand === setSpot) hand = () => {};
    };
  }, []);
  const hear = useEvent((e: Event) => {
    if (mode !== "runs") return;
    if (e instanceof KeyboardEvent) {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      return walk.stop();
    }
    // The person's own hand on the page takes it over.
    if (e.target instanceof Element && e.target.closest(PAGE)) walk.pause();
  });
  useEffect(() => {
    addEventListener("pointerdown", hear, true);
    addEventListener("keydown", hear, true);
    return () => {
      removeEventListener("pointerdown", hear, true);
      removeEventListener("keydown", hear, true);
    };
  }, [hear]);
  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-hd-walk", mode === "runs");
    return () => root.removeAttribute("data-hd-walk");
  }, [mode]);
  if (!portal || mode === "ready") return null;
  const now = steps[at]?.label ?? "",
    ended = mode === "done" || mode === "stopped",
    shown = mode === "runs" && spot;
  return (
    <>
      {shown &&
        createPortal(
          <>
            <span
              className="hd-walk-halo"
              aria-hidden
              style={
                {
                  "--x": `${shown.x}px`,
                  "--y": `${shown.y}px`,
                  "--w": `${shown.w}px`,
                  "--h": `${shown.h}px`,
                } as CSSProperties
              }
            />
            <span
              className="hd-walk-hand"
              data-down={shown.down || undefined}
              aria-hidden
              style={
                {
                  "--x": `${shown.x + Math.min(shown.w * 0.6, Math.max(0, shown.w - 8))}px`,
                  "--y": `${shown.y + shown.h * 0.6}px`,
                } as CSSProperties
              }
            >
              <MousePointer2 />
              <b>{called}</b>
            </span>
          </>,
          portal,
        )}
      <Bar label={`${called}: ${t.walk.runs}`}>
        <Dots all={steps.length} done={at} now={ended ? -1 : at} />
        <span role="status" dir="auto">
          {mode === "runs" ? (
            <>
              <b>{called}</b> · {t.walkOf(Math.min(at + 1, steps.length), steps.length)} · {now}
            </>
          ) : mode === "paused" ? (
            <>
              <b>{t.walk.paused}</b> · {t.walkOf(at, steps.length)}
            </>
          ) : mode === "waits" ? (
            <>
              <b>{t.walk.waits}</b> · {now}. {walk.saved ? t.walkLast : t.walkNotYet}
            </>
          ) : (
            <>
              <b>{t.walk[mode]}</b> · {said || (at ? t.walkStays : t.walkNothing)}
            </>
          )}
        </span>
        <span className="hd-stepbar-ways">
          {mode === "runs" && (
            <Button icon={<CircleStop />} onClick={goesWith(walk.stop)}>
              {t.stop}
              {!small && <kbd>Esc</kbd>}
            </Button>
          )}
          {mode === "paused" && (
            <>
              <Button variant="main" onClick={goesWith(walk.goOn)}>
                {t.walkOn}
              </Button>
              <Button variant="quiet" onClick={goesWith(walk.stop)}>
                {t.stop}
              </Button>
            </>
          )}
          {mode === "waits" && (
            <Button variant="quiet" onClick={goesWith(walk.stop)}>
              {t.walkLeave}
            </Button>
          )}
          {ended && (
            <>
              {walk.back && (
                <Button
                  icon={<Undo2 />}
                  onClick={() => {
                    walk.back!();
                    walk.close();
                  }}
                >
                  {t.walkBack}
                </Button>
              )}
              <Button variant="quiet" onClick={walk.close}>
                {t.close}
              </Button>
            </>
          )}
        </span>
      </Bar>
    </>
  );
}

const SIGN = {
  ready: Play,
  runs: Sparkles,
  paused: Pause,
  waits: Hand,
  done: Check,
  stopped: CircleStop,
};
/** Under the words of an answer: every step it carries out on the page, and what became of each. Before it runs it says that nothing is done yet; the person's press begins it. */
export function WalkCard({
  title,
  steps,
  mode = "ready",
  at = 0,
  said,
  old,
  onBegin,
  children,
}: {
  title: string;
  /** What each step is called. */ steps: string[];
  mode?: WalkMode;
  /** So many are done. */ at?: number;
  /** Why it stopped. */ said?: ReactNode;
  /** What it was made for is another one by now, so it is not carried out any more: why, in words. */ old?: ReactNode;
  onBegin?: () => void;
  /** More buttons once it is done, such as "Keep as a round of pages". */ children?: ReactNode;
}) {
  const t = useWords(WALK),
    Sign = SIGN[mode],
    goes = mode === "runs" || mode === "waits" || mode === "paused",
    later = goes || mode === "ready" ? t.walkLater : t.walkNot;
  return (
    <section className="hd-walkcard" aria-label={title} data-mode={mode}>
      <div className="hd-walkcard-head">
        <Sign aria-hidden />
        <strong>{t.walk[mode]}</strong>
        <span className="hd-note">{t.walkOf(at, steps.length)}</span>
      </div>
      <ol>
        {steps.map((label, i) => {
          const is = i < at ? "done" : i === at && goes ? mode : "later",
            Mark = is === "done" ? Check : is === "waits" ? Hand : Circle;
          return (
            <li key={i} data-is={is} aria-current={i === at && goes ? "step" : undefined}>
              {is === "runs" ? (
                <span className="hd-spin" role="img" aria-label={t.walk.runs} />
              ) : (
                <Mark
                  role="img"
                  aria-label={
                    is === "done" ? t.done : is === "waits" ? t.walk.waits : is === "paused" ? t.walk.paused : later
                  }
                />
              )}
              <span dir="auto">
                {label}
                {is === "waits" && <small>{t.walkLast}</small>}
              </span>
            </li>
          );
        })}
      </ol>
      {(mode === "done" || mode === "stopped") && <p>{said || (at ? t.walkStays : t.walkNothing)}</p>}
      {old ? <p className="hd-note">{old}</p> : mode === "ready" && <p className="hd-note">{t.walkReady}</p>}
      {!goes && (
        <div className="hd-row">
          {children}
          {onBegin && !old && mode !== "done" && (
            <Button
              icon={mode === "ready" ? <Play /> : <RotateCcw />}
              variant={mode === "ready" ? "main" : "plain"}
              onClick={goesWith(onBegin)}
            >
              {mode === "ready" ? t.walkBegin : t.walkAgain}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
