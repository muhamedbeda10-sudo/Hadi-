import * as Pop from "@radix-ui/react-popover";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { forwardRef, type InputHTMLAttributes, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { addDays, isoDay } from "../foundation/format";
import { cx } from "../foundation/hooks";
import { useHadi } from "../foundation/provider";
import { Button, IconButton } from "./button";
import { useControl } from "./field";

export interface Range {
  from: string;
  to: string;
}
interface Common {
  label: string;
  min?: string;
  max?: string;
  id?: string;
  /** 0 Sunday, 6 Saturday. Default: Saturday in Arabic, Monday elsewhere. */ weekStart?: number;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}
export interface DateInputProps extends Common {
  value: string | null;
  onChange: (value: string | null) => void;
}
/** One day, as `2026-12-22`. */
export function DateInput({ value, onChange, ...own }: DateInputProps) {
  const p = useControl(own);
  const { format, t } = useHadi();
  return (
    <Picker {...p} face={value ? format.date(value) : t.chooseDate} empty={!value} start={value}>
      {(close) => ({
        isOn: (d) => d === value,
        onDay: (d) => {
          onChange(d);
          close();
        },
        foot: (
          <>
            <Button
              variant="quiet"
              onClick={() => {
                onChange(isoDay(new Date()));
                close();
              }}
            >
              {t.today}
            </Button>
            <Button
              variant="quiet"
              onClick={() => {
                onChange(null);
                close();
              }}
            >
              {t.clear}
            </Button>
          </>
        ),
      })}
    </Picker>
  );
}
export interface DateRangeProps extends Common {
  value: Range | null;
  onChange: (value: Range | null) => void;
}
/** A first and a last day, with quick choices. */
export function DateRange({ value, onChange, ...own }: DateRangeProps) {
  const p = useControl(own);
  const { format, t } = useHadi();
  const [first, setFirst] = useState<string | null>(null);
  const now = isoDay(new Date());
  const quick: [string, Range][] = [
    [t.today, { from: now, to: now }],
    [t.last7, { from: addDays(now, -6), to: now }],
    [t.thisMonth, { from: `${now.slice(0, 8)}01`, to: now }],
  ];
  return (
    <Picker
      {...p}
      face={
        value
          ? value.from === value.to
            ? format.date(value.from)
            : `${format.dateShort(value.from)} – ${format.date(value.to)}`
          : t.chooseDate
      }
      empty={!value}
      start={value?.from ?? null}
      onClose={() => setFirst(null)}
    >
      {(close) => ({
        isOn: (d) => (first ? d === first : d === value?.from || d === value?.to),
        isIn: (d) => !first && !!value && d > value.from && d < value.to,
        onDay: (d) => {
          if (!first) return setFirst(d);
          onChange(d < first ? { from: d, to: first } : { from: first, to: d });
          setFirst(null);
          close();
        },
        foot: (
          <>
            {quick.map(([name, r]) => (
              <Button
                key={name}
                variant="quiet"
                onClick={() => {
                  onChange(r);
                  close();
                }}
              >
                {name}
              </Button>
            ))}
            <Button
              variant="quiet"
              onClick={() => {
                onChange(null);
                close();
              }}
            >
              {t.clear}
            </Button>
          </>
        ),
      })}
    </Picker>
  );
}
interface Days {
  isOn: (day: string) => boolean;
  isIn?: (day: string) => boolean;
  onDay: (day: string) => void;
  foot: React.ReactNode;
}
function Picker({
  label,
  min,
  max,
  id,
  weekStart,
  face,
  empty,
  start,
  onClose,
  children,
  ...aria
}: Common & {
  face: string;
  empty: boolean;
  start: string | null;
  onClose?: () => void;
  children: (close: () => void) => Days;
}) {
  const { t, format, portal, dir, locale } = useHadi();
  const today = isoDay(new Date()),
    [open, setOpen] = useState(false),
    [at, setAt] = useState(start ?? today);
  const grid = useRef<HTMLTableElement>(null),
    moved = useRef(false);
  const begin = weekStart ?? (locale.startsWith("ar") ? 6 : 1),
    monthStart = `${at.slice(0, 7)}-01`;
  const lead = (new Date(`${monthStart}T12:00:00`).getDay() - begin + 7) % 7,
    days = Array.from({ length: 42 }, (_, i) => addDays(monthStart, i - lead));
  const weeks = Array.from({ length: 6 }, (_, i) => days.slice(i * 7, i * 7 + 7)).filter((w) =>
    w.some((d) => d.slice(0, 7) === at.slice(0, 7)),
  );
  const month = (n: number) => {
    const d = new Date(`${monthStart}T12:00:00`);
    d.setMonth(d.getMonth() + n);
    return isoDay(d);
  };
  const off = (d: string) => (!!min && d < min) || (!!max && d > max);
  useEffect(() => {
    if (open && moved.current) {
      grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
      moved.current = false;
    }
  }, [at, open]);
  const weekday = (d: string) => (new Date(`${d}T12:00:00`).getDay() - begin + 7) % 7;
  const key = (e: KeyboardEvent) => {
    const f = dir === "rtl" ? -1 : 1,
      step = { ArrowRight: f, ArrowLeft: -f, ArrowDown: 7, ArrowUp: -7 }[e.key];
    const to =
      step !== undefined
        ? addDays(at, step)
        : e.key === "PageUp"
          ? month(-1)
          : e.key === "PageDown"
            ? month(1)
            : e.key === "Home"
              ? addDays(at, -weekday(at))
              : e.key === "End"
                ? addDays(at, 6 - weekday(at))
                : null;
    if (to) {
      e.preventDefault();
      moved.current = true;
      setAt(to);
    }
  };
  const set = children(() => {
      setOpen(false);
      onClose?.();
    }),
    Back = dir === "rtl" ? ChevronRight : ChevronLeft,
    On = dir === "rtl" ? ChevronLeft : ChevronRight;
  return (
    <Pop.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setAt(start ?? today);
        else onClose?.();
      }}
    >
      <Pop.Trigger asChild>
        <button type="button" id={id} className="hd-input hd-choose" aria-label={`${label}: ${face}`} {...aria}>
          <CalendarDays aria-hidden />
          <span className={cx("hd-grow", empty && "hd-muted")}>{face}</span>
        </button>
      </Pop.Trigger>
      <Pop.Portal container={portal}>
        <Pop.Content
          className="hd-float hd-calendar"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          aria-label={label}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
          }}
        >
          <div className="hd-cal-head">
            <IconButton label={t.previousMonth} icon={<Back />} tip={false} onClick={() => setAt(month(-1))} />
            <strong aria-live="polite">{format.month(at)}</strong>
            <IconButton label={t.nextMonth} icon={<On />} tip={false} onClick={() => setAt(month(1))} />
          </div>
          <table ref={grid} role="grid" aria-label={format.month(at)} onKeyDown={key}>
            <thead>
              <tr>
                {days.slice(0, 7).map((d) => (
                  <th key={d} scope="col">
                    {format.weekday(d)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((w) => (
                <tr key={w[0]}>
                  {w.map((d) => (
                    <td key={d} data-in={set.isIn?.(d) || undefined} aria-selected={set.isOn(d)}>
                      <button
                        type="button"
                        tabIndex={d === at ? 0 : -1}
                        disabled={off(d)}
                        data-out={d.slice(0, 7) !== at.slice(0, 7) || undefined}
                        aria-current={d === today ? "date" : undefined}
                        aria-label={format.date(d)}
                        onClick={() => {
                          setAt(d);
                          set.onDay(d);
                        }}
                      >
                        {format.number(Number(d.slice(8)))}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="hd-cal-foot">{set.foot}</div>
        </Pop.Content>
      </Pop.Portal>
    </Pop.Root>
  );
}
/** A time of day, as `14:30`. The browser's own control: it already speaks every language and works by keyboard. */
export const TimeInput = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type">>(
  function TimeInput({ className, ...own }, ref) {
    const p = useControl(own);
    return <input ref={ref} type="time" className={cx("hd-input", className)} {...p} />;
  },
);
