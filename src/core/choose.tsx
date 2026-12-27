import { defaultRangeExtractor, type Range, useVirtualizer } from "@tanstack/react-virtual";
import * as Pop from "@radix-ui/react-popover";
import { Check, ChevronDown, Search, X } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx, useMedia } from "../foundation/hooks";
import { goesWith, movedUnder } from "../foundation/press";
import { useHadi } from "../foundation/provider";
import { Button } from "./button";
import { type Option, useControl } from "./field";

/** Case, Arabic letter forms and marks do not matter in a search. */
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");

/** From here on a choice is found faster by typing than by reading. */
const MANY = 8,
  /** Past here only the lines in view are drawn. */
  ALL_DRAWN = 200;

interface Common {
  label: string;
  options: Option[];
  id?: string;
  disabled?: boolean;
  className?: string;
  /** With `look="filter"`: the button is as wide as its longest choice, so the bar does not move when another is taken. */
  steady?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}
const keyed = (options: Option[], values: string[]) => options.filter((o) => values.includes(o.value));
/** The choices, and at the end those that are on though they are offered no more, as when the last row of one is closed. What holds a list back stays in sight under its own name, and can be taken off. */
function useKept(options: Option[], chosen: string[], on: boolean): Option[] {
  const [seen, setSeen] = useState<Option[]>([]),
    key = JSON.stringify(chosen);
  useEffect(() => {
    if (!on) return;
    const now = keyed(options, chosen);
    if (now.length)
      setSeen((was) => {
        const next = [...keyed(was, chosen).filter((o) => !now.some((n) => n.value === o.value)), ...now];
        return next.length === was.length && next.every((o) => was.includes(o)) ? was : next;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is what is chosen
  }, [options, key, on]);
  return useMemo(() => {
    const gone = on ? chosen.filter((v) => !options.some((o) => o.value === v)) : [];
    if (!gone.length) return options;
    const counted = options.some((o) => o.count !== undefined);
    return [
      ...options,
      ...gone.map((value) => ({
        label: value || "—",
        ...seen.find((o) => o.value === value),
        value,
        count: counted ? 0 : undefined,
        disabled: undefined,
      })),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is what is chosen
  }, [options, key, on, seen]);
}
export interface ComboboxProps extends Common {
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  /** `field` is a control in a form. `filter` is a button in a bar: coloured while it is on, with a cross that takes it off. */
  look?: "field" | "filter";
  /** The first line of the list, which stands for no choice: "All lines". It gives `null`. */
  all?: string;
}
/** One choice out of many. From nine lines on it is found by typing. */
export function Combobox({ value, onChange, placeholder, look = "field", all, ...own }: ComboboxProps) {
  const p = useControl(own);
  const filter = look === "filter",
    options = useKept(p.options, value ? [value] : [], filter),
    shown = options.find((o) => o.value === value)?.label ?? (filter && value !== null ? value : undefined),
    none = all ?? placeholder ?? (filter ? p.label : undefined);
  return (
    <Chooser
      {...p}
      filter={filter}
      all={all}
      on={value !== null}
      face={shown ?? (filter ? none : <span className="hd-muted">{none ?? "—"}</span>)}
      options={options}
      faces={() => [none ?? "", ...options.map((o) => o.label)]}
      spoken={shown ?? (none === p.label ? undefined : none)}
      chosen={value === null ? [] : [value]}
      onPick={(v, close) => {
        // With a line for "all" the choice that is on stays; without one it is taken off by a second press.
        const next = v === value && all === undefined ? null : v;
        close();
        if (next !== value) onChange(next);
      }}
      onNone={() => onChange(null)}
    />
  );
}
export interface MultiSelectProps extends Common {
  value: string[];
  onChange: (value: string[]) => void;
  /** `filter` is a button in a toolbar, `field` a control in a form. */ look?: "filter" | "field";
}
/** Several choices with their counts, and "Choose all". A choice applies at once. */
export function MultiSelect({ value, onChange, look = "filter", ...own }: MultiSelectProps) {
  const p = useControl(own);
  const { t } = useHadi();
  const filter = look === "filter",
    options = useKept(p.options, value, true),
    words =
      value.length === 0
        ? null
        : value.length === 1
          ? (options.find((o) => o.value === value[0])?.label ?? value[0])
          : t.selected(value.length);
  return (
    <Chooser
      {...p}
      many
      filter={filter}
      on={value.length > 0}
      face={filter ? (words ? `${p.label}: ${words}` : p.label) : (words ?? <span className="hd-muted">—</span>)}
      options={options}
      faces={() => [t.selected(options.length), ...options.map((o) => o.label)].map((w) => `${p.label}: ${w}`)}
      spoken={words ?? undefined}
      chosen={value}
      onPick={(v) => {
        if (v === null) return;
        const off = value.includes(v);
        // Offered no more, its line goes with it, and another comes under the hand.
        if (off && !p.options.some((o) => o.value === v)) movedUnder();
        onChange(off ? value.filter((x) => x !== v) : [...value, v]);
      }}
      onAll={(vs) => onChange([...new Set([...value, ...vs])])}
      onNone={() => onChange([])}
    />
  );
}

/** How much of the window the keyboard of a phone covers, for the sheet that stands on it. */
function useKeys(open: boolean) {
  useEffect(() => {
    const seen = window.visualViewport,
      root = document.documentElement;
    if (!open || !seen) return;
    const place = () => {
      const covered = window.innerHeight - seen.height * seen.scale - seen.offsetTop;
      root.style.setProperty("--hd-keys", `${Math.max(0, Math.round(covered))}px`);
    };
    place();
    seen.addEventListener("resize", place);
    seen.addEventListener("scroll", place);
    return () => {
      seen.removeEventListener("resize", place);
      seen.removeEventListener("scroll", place);
      root.style.removeProperty("--hd-keys");
    };
  }, [open]);
}
/** What was typed, marked in the name where it stands in it letter for letter. */
function lit(name: string, text: string): ReactNode {
  const from = text ? name.toLowerCase().indexOf(text.toLowerCase()) : -1,
    to = from + text.length;
  return from < 0 ? (
    name
  ) : (
    <>
      {name.slice(0, from)}
      <mark>{name.slice(from, to)}</mark>
      {name.slice(to)}
    </>
  );
}
/** A key that writes a letter. */
const writes = (e: KeyboardEvent) => e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey;

/** A choice, or with `null` the line that stands for none. */
type Item = Omit<Option, "value"> & { value: string | null };
const itemKey = (o: Item) => o.value ?? "\u0000";
/** The lines whose names are longest: letters are not equally wide, so more than one. */
const longest = (of: Item[]) => [...of].sort((a, b) => b.label.length - a.label.length).slice(0, 8);

/** The lines of a chooser. A list of thousands draws those in view alone, and stands as long and as wide as it would with all of them. */
function Lines({
  list,
  id,
  label,
  many,
  focusable,
  found,
  at,
  asked,
  isOn,
  face,
  onAt,
  onPick,
  onKey,
}: {
  list: RefObject<HTMLUListElement | null>;
  id: string;
  label: string;
  many?: boolean;
  focusable: boolean;
  found: Item[];
  at: number;
  /** The line to bring in view: a new object for each time. */
  asked: { i: number };
  isOn: (value: string | null) => boolean;
  face: (o: Item) => ReactNode;
  onAt: (i: number) => void;
  onPick: (o: Item) => void;
  onKey: (e: KeyboardEvent) => void;
}) {
  const { t } = useHadi();
  const some = found.length > ALL_DRAWN;
  // The height of a line is read from some of them, before anything is painted: it differs with the density and with a finger.
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    if (!some || height) return;
    const seen = [...list.current!.querySelectorAll<HTMLElement>(':scope>[role="option"]')].map(
      (el) => el.offsetHeight,
    );
    setHeight(Math.min(...seen) || 36);
  }, [some, height, list]);
  const v = useVirtualizer<HTMLUListElement, HTMLLIElement>({
    count: found.length,
    enabled: some && height > 0,
    getScrollElement: () => list.current,
    getItemKey: useCallback((i: number) => (found[i] ? itemKey(found[i]) : i), [found]),
    estimateSize: () => height,
    // A long name takes more lines, and the line for "all" stands apart from the rest.
    measureElement: (el) =>
      el.getBoundingClientRect().height + (el.dataset.apart ? parseFloat(getComputedStyle(el).marginBlockEnd) || 0 : 0),
    // The line that is said stays drawn wherever the list is scrolled to, or a screen reader would lose it.
    rangeExtractor: useCallback(
      (range: Range) =>
        [...new Set([...defaultRangeExtractor(range), ...(at < range.count ? [at] : [])])].sort((a, b) => a - b),
      [at],
    ),
    overscan: 10,
  });
  const near = some && height ? v.getVirtualItems().filter((d) => d.index < found.length) : [],
    // Until the list has a height, and where nothing is laid out, as in a test: those about the line that is said.
    from = some && !near.length ? Math.max(0, at - 10) : 0,
    drawn = near.length
      ? near.map((d, n) => ({ o: found[d.index]!, i: d.index, gap: d.start - (near[n - 1]?.end ?? 0) }))
      : found.slice(from, some ? from + 21 : undefined).map((o, n) => ({ o, i: from + n, gap: 0 })),
    after = near.length ? v.getTotalSize() - near.at(-1)!.end : 0;
  useLayoutEffect(() => {
    const show = () =>
      list.current?.querySelector(`:scope>[data-index="${asked.i}"]`)?.scrollIntoView?.({ block: "nearest" });
    show();
    if (!some) return;
    // The lines about it are drawn and measured in the next frames.
    let frames = 4,
      next = requestAnimationFrame(function again() {
        show();
        if (--frames) next = requestAnimationFrame(again);
      });
    return () => cancelAnimationFrame(next);
  }, [asked, some, height, list]);
  const widest = useMemo(
    () => (some ? [...longest(found), ...longest(found.filter((o) => isOn(o.value)))] : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a choice made while it is open does not make the list wider under the pointer
    [some, found],
  );
  const gap = (size: number, key: string) =>
    size > 0.5 && <li key={key} role="presentation" aria-hidden style={{ blockSize: size }} />;
  return (
    <ul
      ref={list}
      id={id}
      role="listbox"
      aria-label={label}
      aria-multiselectable={many || undefined}
      aria-activedescendant={found[at] ? `${id}-${at}` : undefined}
      className="hd-options"
      data-some={some || undefined}
      tabIndex={focusable ? 0 : -1}
      onKeyDown={onKey}
    >
      {drawn.flatMap(({ o, i, gap: before }) => [
        gap(before, `before ${itemKey(o)}`),
        <li
          key={itemKey(o)}
          ref={some && height ? v.measureElement : undefined}
          id={`${id}-${i}`}
          role="option"
          aria-selected={isOn(o.value)}
          aria-disabled={o.disabled || undefined}
          // What is not drawn is counted too.
          aria-setsize={some ? found.length : undefined}
          aria-posinset={some ? i + 1 : undefined}
          data-index={i}
          data-at={i === at || undefined}
          data-apart={(o.value === null && found.length > 1) || undefined}
          onPointerMove={() => i !== at && onAt(i)}
          onClick={() => onPick(o)}
        >
          {face(o)}
        </li>,
      ])}
      {gap(after, "after")}
      {widest.length > 0 && (
        <li role="presentation" aria-hidden className="hd-widest">
          {widest.map((o, n) => (
            <div key={n} data-on={isOn(o.value) || undefined}>
              {face(o)}
            </div>
          ))}
        </li>
      )}
      {found.length === 0 && (
        <li className="hd-muted hd-none" role="presentation">
          {t.noResults}
        </li>
      )}
    </ul>
  );
}

function Chooser({
  label,
  options,
  id,
  disabled,
  className,
  steady,
  face,
  faces,
  spoken,
  chosen,
  all,
  many,
  filter,
  on,
  onPick,
  onAll,
  onNone,
  ...aria
}: Common & {
  face: ReactNode;
  /** All that can stand on the button. */
  faces: () => string[];
  spoken?: string;
  chosen: string[];
  all?: string;
  many?: boolean;
  filter: boolean;
  on: boolean;
  /** `null` is the line that stands for no choice. */
  onPick: (value: string | null, close: () => void) => void;
  onAll?: (values: string[]) => void;
  onNone: () => void;
}) {
  const { t, portal, format } = useHadi();
  const finger = useMedia("(pointer: coarse)");
  const [open, setOpen] = useState(false),
    [text, setText] = useState(""),
    [at, setAt] = useState(0),
    [asked, setAsked] = useState({ i: 0 });
  const button = useRef<HTMLButtonElement>(null),
    find = useRef<HTMLInputElement>(null),
    list = useRef<HTMLUListElement>(null),
    typed = useRef({ word: "", until: 0 }),
    listId = useId();
  const lines = useMemo<Item[]>(
      () => (all === undefined ? options : [{ value: null, label: all }, ...options]),
      [all, options],
    ),
    long = lines.length > MANY,
    counted = options.some((o) => o.count !== undefined);
  const wanted = long ? fold(text.trim()) : "",
    found = useMemo(
      () =>
        wanted ? lines.filter((o) => fold(o.label).includes(wanted) || fold(o.value ?? "").includes(wanted)) : lines,
      [lines, wanted],
    );
  // The search goes when the list grows short while it is open: whoever typed in it goes on in the list.
  const searched = useRef(false);
  useLayoutEffect(() => {
    if (open && searched.current && !long && document.activeElement === document.body)
      list.current?.focus({ preventScroll: true });
    searched.current = open && long;
  }, [open, long]);
  const isOn = (v: string | null) => (v === null ? chosen.length === 0 : chosen.includes(v));
  useKeys(open);
  const reach = (i: number) => {
    setAt(i);
    setAsked({ i });
  };
  const show = (to: boolean, first = "") => {
    setOpen(to);
    setText(long ? first : "");
    typed.current = { word: first, until: Date.now() + 700 };
    const begins = first ? lines.findIndex((o) => fold(o.label).startsWith(fold(first))) : -1,
      now = lines.findIndex((o) => isOn(o.value));
    reach(first && long ? 0 : Math.max(0, begins >= 0 ? begins : now));
  };
  const close = () => show(false);
  const move = (to: number) => reach(Math.max(0, Math.min(found.length - 1, to)));
  /** Without a search a letter leads to the next line that begins with it. */
  const letter = (key: string) => {
    const now = Date.now(),
      { word, until } = typed.current,
      next = now < until && word !== key ? word + key : key,
      from = next.length === 1 ? at + 1 : at;
    typed.current = { word: next, until: now + 700 };
    const there = found.findIndex((_, i) => fold(found[(from + i) % found.length]!.label).startsWith(fold(next)));
    if (there >= 0) move((from + there) % found.length);
  };
  const pick = (o: Item | undefined) => o && !o.disabled && onPick(o.value, close);
  const key = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    const typing = e.target === find.current,
      step = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + 8, PageUp: at - 8, Home: 0, End: found.length - 1 }[
        e.key
      ],
      // In the middle of a word it is a space of the name.
      goesOn = e.key === " " && typed.current.word !== "" && Date.now() < typed.current.until;
    if (step !== undefined) move(step);
    else if (e.key === "Enter" || (e.key === " " && !typing && !goesOn)) pick(found[at]);
    else if (e.key === "Tab" && !many) close();
    else if (!typing && !long && (writes(e) || goesOn)) letter(e.key);
    else if (!typing && long && writes(e)) {
      // Typed on the list, by a keyboard beside a touch screen: it goes on in the search.
      find.current?.focus();
      return;
    } else return;
    e.preventDefault();
  };
  const now = found[at] ? `${listId}-${at}` : undefined;
  const wide = useMemo(
    () =>
      // The widest is among the longest: letters are not equally wide.
      steady && filter
        ? faces()
            .sort((a, b) => b.length - a.length)
            .slice(0, 8)
            .join("\n")
        : undefined,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `faces` is made of these
    [steady, filter, options, label, all],
  );
  const trigger = (
    <Pop.Trigger asChild>
      <button
        ref={button}
        type="button"
        id={id}
        disabled={disabled}
        className={cx("hd-input hd-choose", !filter && className)}
        aria-label={filter ? (spoken ? `${label}: ${spoken}` : label) : undefined}
        onKeyDown={(e) => {
          if (open || !(writes(e) || e.key === "ArrowDown" || e.key === "ArrowUp")) return;
          e.preventDefault();
          show(true, writes(e) ? e.key : "");
        }}
        {...aria}
      >
        <span className="hd-clip" data-wide={wide}>
          {wide === undefined ? face : <span className="hd-clip">{face}</span>}
        </span>
        <ChevronDown aria-hidden />
      </button>
    </Pop.Trigger>
  );
  return (
    <Pop.Root open={open} onOpenChange={(o) => show(o)}>
      {filter ? (
        <span className={cx("hd-filter", className)} data-on={on || undefined} data-steady={steady || undefined}>
          {trigger}
          {on && !disabled && (
            <button
              type="button"
              className="hd-filter-off"
              aria-label={`${t.clear}: ${label}`}
              onClick={goesWith(() => {
                onNone();
                button.current?.focus();
              })}
            >
              <X aria-hidden />
            </button>
          )}
        </span>
      ) : (
        trigger
      )}
      <Pop.Portal container={portal}>
        <Pop.Content
          className="hd-float hd-chooser"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          aria-label={label}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            // A finger wants to see the choices first, and not the keyboard over them.
            (long && !finger ? find.current : list.current)?.focus({ preventScroll: true });
            setAsked({ i: at });
          }}
        >
          {/* Under the sheet of a phone: a tap beside it closes it, and reaches neither the page nor a row the chooser stands in. */}
          <div
            className="hd-chooser-shade"
            aria-hidden
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
          />
          <div className="hd-chooser-sheet">
            <p className="hd-chooser-name" aria-hidden>
              {label}
            </p>
            {long && (
              <div className="hd-chooser-find">
                <Search aria-hidden />
                <input
                  ref={find}
                  type="text"
                  className="hd-input"
                  role="combobox"
                  aria-expanded
                  aria-controls={listId}
                  aria-activedescendant={now}
                  aria-label={`${t.search}: ${label}`}
                  placeholder={t.search}
                  autoComplete="off"
                  spellCheck={false}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    reach(0);
                  }}
                  onKeyDown={key}
                />
              </div>
            )}
            <Lines
              list={list}
              id={listId}
              label={label}
              many={many}
              focusable={!long}
              found={found}
              at={at}
              asked={asked}
              isOn={isOn}
              face={(o) => (
                <>
                  {many && <i className="hd-tick" aria-hidden />}
                  {o.tone && <i className="hd-dot" data-tone={o.tone} aria-hidden />}
                  <span className="hd-grow">{lit(o.label, long ? text.trim() : "")}</span>
                  {counted && o.count !== undefined && <span className="hd-muted">{format.number(o.count)}</span>}
                  {!many && <Check aria-hidden />}
                </>
              )}
              onAt={setAt}
              onPick={pick}
              onKey={key}
            />
            {many && (
              <div className="hd-chooser-end">
                <Button
                  variant="quiet"
                  onClick={goesWith(() =>
                    onAll!(found.flatMap((o) => (o.disabled || o.value === null ? [] : [o.value]))),
                  )}
                >
                  {t.all}
                </Button>
                <Button variant="quiet" disabled={chosen.length === 0} onClick={goesWith(onNone)}>
                  {t.clear}
                </Button>
                <Button className="hd-chooser-done" onClick={close}>
                  {t.done}
                </Button>
              </div>
            )}
          </div>
        </Pop.Content>
      </Pop.Portal>
    </Pop.Root>
  );
}
