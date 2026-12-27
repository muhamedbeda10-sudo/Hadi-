import { type KeyboardEvent, type PointerEvent, type ReactNode, useMemo, useRef, useState } from "react";
import { Status } from "../core/show";
import { useZoom, ZoomControl } from "../core/zoom";
import { addDays, daysBetween, isoDay } from "../foundation/format";
import { useMedia } from "../foundation/hooks";
import { type Tone, useHadi } from "../foundation/provider";
import { useWords } from "./shared";

export interface Resource {
  id: string;
  name: string;
  note?: string;
}
export interface Task {
  id: string;
  resource: string;
  label: string;
  /** First and last day, both worked. */ start: string;
  end: string;
  tone?: Tone;
  /** 0 to 1. */ progress?: number;
  /** The day it was promised. A later end is drawn as delay. */ due?: string;
  locked?: boolean;
}
export interface Move {
  id: string;
  resource: string;
  start: string;
  end: string;
}
export interface GanttProps {
  label: string;
  resources: Resource[];
  tasks: Task[];
  /** First day shown, and how many. */
  from: string;
  days: number;
  today?: string;
  /** Allows moving a task by mouse, finger or arrow keys. The application decides and sends new tasks back. */
  onMove?: (move: Move) => void;
  onOpen?: (task: Task) => void;
  /** Days without work, 0 Sunday to 6 Saturday. */
  weekend?: number[];
  /** The width of a day at 100%. */
  dayWidth?: number;
  /** Remembers the zoom in this browser under this name. */
  name?: string;
  /** At the end of a resource's name, such as its load. */
  aside?: (r: Resource) => ReactNode;
}
const W = {
  en: {
    help: "Arrow keys move the task a day or to another row. Enter opens it.",
    late: (n: string) => `${n} days after the promised date`,
    clash: "overlaps another task",
    to: "to",
  },
  ar: {
    help: "الأسهم تنقل المهمة يومًا أو إلى صف آخر، والإدخال يفتحها.",
    late: (n: string) => `بعد الموعد بـ ${n} يوم`,
    clash: "متداخلة مع مهمة أخرى",
    to: "إلى",
  },
};
/** Lanes for tasks that overlap on one resource, so none hides another. */
export function lanes(tasks: Task[]): Map<string, number> {
  const out = new Map<string, number>(),
    ends: string[] = [];
  for (const t of [...tasks].sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end))) {
    let i = ends.findIndex((e) => e < t.start);
    if (i < 0) i = ends.length;
    ends[i] = t.end;
    out.set(t.id, i);
  }
  return out;
}

/** Work on a time line, a row per machine, line or order. Overlaps get a second lane and delay is drawn. */
export function Gantt({
  label,
  resources,
  tasks,
  from,
  days,
  today = isoDay(new Date()),
  onMove,
  onOpen,
  weekend = [5],
  dayWidth: wanted = 34,
  name,
  aside,
}: GanttProps) {
  const w = useWords(W),
    { format, dir, t: words } = useHadi();
  const small = useMedia("(max-width: 640px)"),
    names = small ? 132 : 180,
    // A day is never drawn under four pixels.
    fullDay = Math.max(4, wanted),
    // Today is one of the days drawn.
    ahead = today ? daysBetween(from, today) : -1,
    zoom = useZoom({
      name: name && `plan.${name}`,
      min: Math.max(0.25, 4 / fullDay),
      max: 4,
      axis: "x",
      fixed: names,
      stays: ahead >= 0 && ahead < days ? (ahead + 0.5) * fullDay : null,
      grow: true,
    }),
    dayWidth = Math.max(4, fullDay * zoom.zoom),
    // Under this width a day has no room for its number: every second, or the first of each week.
    every = dayWidth >= 20 ? 1 : dayWidth >= 12 ? 2 : 7;
  const body = useRef<HTMLDivElement>(null),
    [ghost, setGhost] = useState<Move | null>(null),
    [said, say] = useState("");
  const all = useMemo(() => Array.from({ length: days }, (_, i) => addDays(from, i)), [from, days]);
  const last = all.at(-1)!,
    f = dir === "rtl" ? -1 : 1,
    at = (d: string) => daysBetween(from, d) * dayWidth;
  const months = all.reduce<{ name: string; n: number }[]>((a, d) => {
    const name = format.month(d);
    const l = a.at(-1);
    if (l?.name === name) l.n++;
    else a.push({ name, n: 1 });
    return a;
  }, []);
  const moved = (t: Task, by: number, rows: number): Move => {
    const i = resources.findIndex((r) => r.id === t.resource);
    return {
      id: t.id,
      resource: resources[Math.max(0, Math.min(resources.length - 1, i + rows))]!.id,
      start: addDays(t.start, by),
      end: addDays(t.end, by),
    };
  };
  const drag = (t: Task) => (e: PointerEvent<HTMLElement>) => {
    if (!onMove || t.locked || e.button !== 0) return;
    const x = e.clientX,
      y = e.clientY,
      el = e.currentTarget;
    let now: Move | null = null;
    el.setPointerCapture?.(e.pointerId);
    const move = (ev: globalThis.PointerEvent) => {
      const by = Math.round(((ev.clientX - x) * f) / dayWidth);
      const over = [...(body.current?.querySelectorAll<HTMLElement>("[data-res]") ?? [])].find((r) => {
        const b = r.getBoundingClientRect();
        return ev.clientY >= b.top && ev.clientY < b.bottom;
      });
      if (!now && Math.hypot(ev.clientX - x, ev.clientY - y) < 5) return;
      now = { ...moved(t, by, 0), resource: over?.dataset.res ?? t.resource };
      setGhost(now);
    };
    const stop = (ev: Event) => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", stop);
      el.removeEventListener("pointercancel", stop);
      setGhost(null);
      if (ev.type === "pointerup" && now && (now.start !== t.start || now.resource !== t.resource)) onMove(now);
      if (now)
        el.addEventListener(
          "click",
          (c) => {
            c.stopPropagation();
            c.preventDefault();
          },
          { once: true, capture: true },
        );
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
  };
  const key = (t: Task) => (e: KeyboardEvent) => {
    if (!onMove || t.locked) return;
    const s = (
      { ArrowRight: [f, 0], ArrowLeft: [-f, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] } as Record<
        string,
        [number, number]
      >
    )[e.key];
    if (!s) return;
    e.preventDefault();
    const m = moved(t, s[0], s[1]);
    if (m.start === t.start && m.resource === t.resource) return;
    onMove(m);
    say(
      `${t.label}: ${resources.find((r) => r.id === m.resource)!.name}${words.comma}${format.date(m.start)} ${w.to} ${format.date(m.end)}`,
    );
  };
  return (
    <div className="hd-gantt hd-block">
      <span className="hd-sr" role="status">
        {said}
      </span>
      {onMove && (
        <p className="hd-sr" id="hd-gantt-help">
          {w.help}
        </p>
      )}
      <div className="hd-scroll" ref={zoom.box} tabIndex={0} role="region" aria-label={label}>
        <div className="hd-gantt-in" style={{ inlineSize: names + days * dayWidth }} ref={body}>
          <div className="hd-gantt-head">
            <div className="hd-gantt-name" />
            <div>
              <div className="hd-gantt-months">
                {months.map((m) => (
                  <span key={m.name} style={{ inlineSize: m.n * dayWidth }} className="hd-clip">
                    {m.name}
                  </span>
                ))}
              </div>
              <div className="hd-gantt-days">
                {all.map((d, i) => (
                  <span key={d} style={{ inlineSize: dayWidth }} data-today={d === today || undefined}>
                    {i % every === 0 && format.number(Number(d.slice(8)))}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {resources.map((r) => {
            const own = tasks.filter((t) => t.resource === r.id && t.end >= from && t.start <= last),
              lane = lanes(own),
              n = Math.max(1, ...[...lane.values()].map((x) => x + 1));
            return (
              <div
                key={r.id}
                className="hd-gantt-row"
                data-res={r.id}
                data-over={ghost?.resource === r.id || undefined}
              >
                <div className="hd-gantt-name">
                  <b className="hd-clip">{r.name}</b>
                  {r.note && <small className="hd-note">{r.note}</small>}
                  {aside?.(r)}
                </div>
                <div className="hd-gantt-lane" style={{ blockSize: n * 34 + 10 }}>
                  {all.map(
                    (d, i) =>
                      weekend.includes(new Date(`${d}T12:00:00`).getDay()) && (
                        <i
                          key={d}
                          className="hd-gantt-off"
                          style={{ insetInlineStart: i * dayWidth, inlineSize: dayWidth }}
                        />
                      ),
                  )}
                  {today >= from && today <= last && (
                    <i className="hd-gantt-today" style={{ insetInlineStart: at(today) + dayWidth / 2 }} />
                  )}
                  {own.map((t) => {
                    const a = t.start < from ? from : t.start,
                      b = t.end > last ? last : t.end,
                      late = t.due && t.end > t.due ? daysBetween(t.due, t.end) : 0,
                      clash = own.some((o) => o.id !== t.id && o.start <= t.end && o.end >= t.start),
                      size = (daysBetween(a, b) + 1) * dayWidth - 2;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className="hd-gantt-task"
                        data-tone={t.tone ?? "neutral"}
                        data-moving={ghost?.id === t.id || undefined}
                        data-free={(!!onMove && !t.locked) || undefined}
                        style={{
                          insetInlineStart: at(a) + 1,
                          inlineSize: size,
                          insetBlockStart: 5 + lane.get(t.id)! * 34,
                        }}
                        title={t.label}
                        aria-describedby={onMove && !t.locked ? "hd-gantt-help" : undefined}
                        aria-label={`${t.label}${words.comma}${format.date(t.start)} ${w.to} ${format.date(t.end)}${late ? `${words.comma}${w.late(format.number(late))}` : ""}${clash ? `${words.comma}${w.clash}` : ""}`}
                        onPointerDown={drag(t)}
                        onKeyDown={key(t)}
                        onClick={() => onOpen?.(t)}
                      >
                        {t.progress !== undefined && (
                          <i className="hd-gantt-done" style={{ inlineSize: `${t.progress * 100}%` }} />
                        )}
                        {late > 0 && (
                          <i className="hd-gantt-late" style={{ inlineSize: Math.min(size, late * dayWidth) }} />
                        )}
                        <span className="hd-clip" dir="auto">
                          {t.label}
                        </span>
                      </button>
                    );
                  })}
                  {ghost?.resource === r.id && (
                    <i
                      className="hd-gantt-ghost"
                      style={{
                        insetInlineStart: at(ghost.start),
                        inlineSize: (daysBetween(ghost.start, ghost.end) + 1) * dayWidth,
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="hd-gantt-foot">
        <ZoomControl zoom={zoom} label={label} />
      </div>
    </div>
  );
}
/** Orders on a time line, to read only. */
export function ProductionTimeline(p: Omit<GanttProps, "onMove" | "aside">) {
  return <Gantt {...p} />;
}
export interface Load {
  id: string;
  name: string;
  /** Hours of work given and hours there are. */ used: number;
  available: number;
}
/** Machines and their work, with the load beside each name. Tasks can be moved between machines. */
export function WorkCenterSchedule({ loads, ...p }: GanttProps & { loads?: Load[] }) {
  const { format } = useHadi();
  return (
    <Gantt
      {...p}
      aside={(r) => {
        const l = loads?.find((x) => x.id === r.id);
        if (!l) return null;
        const v = l.available ? l.used / l.available : 0;
        return (
          <span className="hd-note" data-tone={v > 1 ? "danger" : v > 0.9 ? "warning" : undefined}>
            {format.percent(v)}
          </span>
        );
      }}
    />
  );
}
const CW = {
  en: { over: (n: string) => `${n} h too many`, free: (n: string) => `${n} h free` },
  ar: { over: (n: string) => `زيادة ${n} ساعة`, free: (n: string) => `متاح ${n} ساعة` },
};
/** Hours given against hours there are. The line marks a full load. */
export function Capacity({ loads, label, onOpen }: { loads: Load[]; label: string; onOpen?: (l: Load) => void }) {
  const w = useWords(CW),
    { format, t } = useHadi(),
    top = Math.max(1, ...loads.map((l) => (l.available ? l.used / l.available : 0))) * 1.05;
  return (
    <ul className="hd-capacity" aria-label={label}>
      {loads.map((l) => {
        const v = l.available ? l.used / l.available : 0,
          over = l.used - l.available,
          tone: Tone = v > 1 ? "danger" : v > 0.9 ? "warning" : "success";
        return (
          <li key={l.id}>
            <div className="hd-row">
              {onOpen ? (
                <button type="button" className="hd-link" onClick={() => onOpen(l)}>
                  {l.name}
                </button>
              ) : (
                <b>{l.name}</b>
              )}
              <span className="hd-end">
                {format.number(l.used)} {t.of} {format.number(l.available)}
              </span>
              <span data-tone={over > 0 ? "danger" : undefined} className={over > 0 ? undefined : "hd-muted"}>
                {over > 0 ? w.over(format.number(over)) : w.free(format.number(-over))}
              </span>
            </div>
            <div className="hd-coverage-bar" aria-hidden>
              <i data-tone={tone} style={{ inlineSize: `${(v / top) * 100}%` }} />
              <em style={{ insetInlineStart: `${100 / top}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
/** How late something is, in words. On time says so. */
export function Delay({ due, end, onTime }: { due: string; end: string; onTime: string }) {
  const { t } = useHadi(),
    n = daysBetween(due, end);
  return <Status tone={n > 0 ? "danger" : "success"}>{n > 0 ? t.late(n) : onTime}</Status>;
}
