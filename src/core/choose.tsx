import * as Pop from "@radix-ui/react-popover";
import { Check, ChevronDown, Search, X } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx, useMedia } from "../foundation/hooks";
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
const MANY = 8;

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
    shown = p.options.find((o) => o.value === value)?.label ?? (filter && value !== null ? value : undefined),
    none = all ?? placeholder ?? (filter ? p.label : undefined);
  return (
    <Chooser
      {...p}
      filter={filter}
      all={all}
      on={value !== null}
      face={shown ?? (filter ? none : <span className="hd-muted">{none ?? "—"}</span>)}
      faces={() => [none ?? "", ...p.options.map((o) => o.label)]}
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
    words =
      value.length === 0
        ? null
        : value.length === 1
          ? (p.options.find((o) => o.value === value[0])?.label ?? value[0])
          : t.selected(value.length);
  return (
    <Chooser
      {...p}
      many
      filter={filter}
      on={value.length > 0}
      face={filter ? (words ? `${p.label}: ${words}` : p.label) : (words ?? <span className="hd-muted">—</span>)}
      faces={() => [t.selected(p.options.length), ...p.options.map((o) => o.label)].map((w) => `${p.label}: ${w}`)}
      spoken={words ?? undefined}
      chosen={value}
      onPick={(v) => v !== null && onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])}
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
    [at, setAt] = useState(0);
  const button = useRef<HTMLButtonElement>(null),
    find = useRef<HTMLInputElement>(null),
    list = useRef<HTMLUListElement>(null),
    typed = useRef({ word: "", until: 0 }),
    listId = useId();
  const lines = useMemo<(Omit<Option, "value"> & { value: string | null })[]>(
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
  const show = (to: boolean, first = "") => {
    setOpen(to);
    setText(long ? first : "");
    typed.current = { word: first, until: Date.now() + 700 };
    const begins = first ? lines.findIndex((o) => fold(o.label).startsWith(fold(first))) : -1,
      now = lines.findIndex((o) => isOn(o.value));
    setAt(first && long ? 0 : Math.max(0, begins >= 0 ? begins : now));
  };
  const close = () => show(false);
  const move = (to: number) => {
    const n = Math.max(0, Math.min(found.length - 1, to));
    setAt(n);
    list.current?.children[n]?.scrollIntoView?.({ block: "nearest" });
  };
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
  const pick = (o: (typeof found)[number] | undefined) => o && !o.disabled && onPick(o.value, close);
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
              onClick={() => {
                onNone();
                button.current?.focus();
              }}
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
            list.current?.children[at]?.scrollIntoView?.({ block: "nearest" });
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
                    setAt(0);
                  }}
                  onKeyDown={key}
                />
              </div>
            )}
            <ul
              ref={list}
              id={listId}
              role="listbox"
              aria-label={label}
              aria-multiselectable={many || undefined}
              aria-activedescendant={now}
              className="hd-options"
              tabIndex={long ? -1 : 0}
              onKeyDown={key}
            >
              {found.map((o, i) => (
                <li
                  key={o.value ?? "\u0000"}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={isOn(o.value)}
                  aria-disabled={o.disabled || undefined}
                  data-at={i === at || undefined}
                  data-apart={(o.value === null && found.length > 1) || undefined}
                  onPointerMove={() => i !== at && setAt(i)}
                  onClick={() => pick(o)}
                >
                  {many && <i className="hd-tick" aria-hidden />}
                  {o.tone && <i className="hd-dot" data-tone={o.tone} aria-hidden />}
                  <span className="hd-grow">{lit(o.label, long ? text.trim() : "")}</span>
                  {counted && o.count !== undefined && <span className="hd-muted">{format.number(o.count)}</span>}
                  {!many && <Check aria-hidden />}
                </li>
              ))}
              {found.length === 0 && (
                <li className="hd-muted hd-none" role="presentation">
                  {t.noResults}
                </li>
              )}
            </ul>
            {many && (
              <div className="hd-chooser-end">
                <Button
                  variant="quiet"
                  onClick={() => onAll!(found.flatMap((o) => (o.disabled || o.value === null ? [] : [o.value])))}
                >
                  {t.all}
                </Button>
                <Button variant="quiet" disabled={chosen.length === 0} onClick={onNone}>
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
