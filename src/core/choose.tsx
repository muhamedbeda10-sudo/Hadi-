import { ChevronDown } from "lucide-react";
import * as Pop from "@radix-ui/react-popover";
import { type KeyboardEvent, useId, useMemo, useRef, useState } from "react";
import { cx } from "../foundation/hooks";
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

interface Common {
  label: string;
  options: Option[];
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}
export interface ComboboxProps extends Common {
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
}
/** One choice out of many, found by typing. For under eight choices use `Select`. */
export function Combobox({ value, onChange, placeholder, ...own }: ComboboxProps) {
  const p = useControl(own);
  const shown = p.options.find((o) => o.value === value)?.label;
  return (
    <Chooser
      {...p}
      field
      face={shown ?? <span className="hd-muted">{placeholder ?? "—"}</span>}
      spoken={shown}
      chosen={value === null ? [] : [value]}
      onPick={(v, close) => {
        onChange(v === value ? null : v);
        close();
      }}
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
  const words =
    value.length === 0
      ? null
      : value.length === 1
        ? (p.options.find((o) => o.value === value[0])?.label ?? value[0])
        : t.selected(value.length);
  return (
    <Chooser
      {...p}
      many
      field={look === "field"}
      on={value.length > 0}
      face={
        look === "field" ? (words ?? <span className="hd-muted">—</span>) : words ? `${p.label}: ${words}` : p.label
      }
      spoken={words ?? undefined}
      chosen={value}
      onPick={(v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])}
      onAll={(vs) => onChange([...new Set([...value, ...vs])])}
      onNone={() => onChange([])}
    />
  );
}

function Chooser({
  label,
  options,
  id,
  disabled,
  className,
  face,
  spoken,
  chosen,
  many,
  field,
  on,
  onPick,
  onAll,
  onNone,
  ...aria
}: Common & {
  face: React.ReactNode;
  spoken?: string;
  chosen: string[];
  many?: boolean;
  field?: boolean;
  on?: boolean;
  onPick: (value: string, close: () => void) => void;
  onAll?: (values: string[]) => void;
  onNone?: () => void;
}) {
  const { t, portal, format } = useHadi();
  const [open, setOpen] = useState(false),
    [text, setText] = useState(""),
    [at, setAt] = useState(0);
  const list = useRef<HTMLUListElement>(null),
    listId = useId();
  const found = useMemo(() => {
    const q = fold(text.trim());
    return q ? options.filter((o) => fold(o.label).includes(q) || fold(o.value).includes(q)) : options;
  }, [options, text]);
  const move = (to: number) => {
    const n = Math.max(0, Math.min(found.length - 1, to));
    setAt(n);
    list.current?.children[n]?.scrollIntoView?.({ block: "nearest" });
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: found.length - 1 }[e.key];
    if (step !== undefined) {
      e.preventDefault();
      move(step);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const o = found[at];
      if (o && !o.disabled) onPick(o.value, () => setOpen(false));
    }
  };
  return (
    <Pop.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        setText("");
        setAt(
          Math.max(
            0,
            options.findIndex((x) => x.value === chosen[0]),
          ),
        );
      }}
    >
      <Pop.Trigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          className={cx(field ? "hd-input hd-choose" : "hd-btn hd-btn-plain", on && !field && "hd-btn-on", className)}
          aria-label={field ? undefined : spoken ? `${label}: ${spoken}` : label}
          {...aria}
        >
          <span className="hd-clip">{face}</span>
          <ChevronDown aria-hidden />
        </button>
      </Pop.Trigger>
      <Pop.Portal container={portal}>
        <Pop.Content
          className="hd-float hd-chooser"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          aria-label={label}
        >
          <div className="hd-chooser-top">
            <input
              className="hd-input"
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-activedescendant={found[at] ? `${listId}-${at}` : undefined}
              aria-label={`${t.search}: ${label}`}
              placeholder={t.search}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setAt(0);
              }}
              onKeyDown={key}
            />
          </div>
          <ul
            ref={list}
            id={listId}
            role="listbox"
            aria-label={label}
            aria-multiselectable={many || undefined}
            className="hd-options"
            tabIndex={-1}
          >
            {found.map((o, i) => (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={chosen.includes(o.value)}
                aria-disabled={o.disabled || undefined}
                data-at={i === at || undefined}
                onPointerMove={() => i !== at && setAt(i)}
                onClick={() => !o.disabled && onPick(o.value, () => setOpen(false))}
              >
                <i className={many ? "hd-tick" : "hd-dot"} aria-hidden />
                <span className="hd-grow">{o.label}</span>
                {o.count !== undefined && <span className="hd-muted">{format.number(o.count)}</span>}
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
              <Button variant="quiet" onClick={() => onAll!(found.filter((o) => !o.disabled).map((o) => o.value))}>
                {t.all}
              </Button>
              <Button variant="quiet" disabled={chosen.length === 0} onClick={onNone}>
                {t.clear}
              </Button>
            </div>
          )}
        </Pop.Content>
      </Pop.Portal>
    </Pop.Root>
  );
}
