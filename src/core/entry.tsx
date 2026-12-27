import { Check, Delete, Eraser, Pencil, Plus, ScanLine, TriangleAlert, X } from "lucide-react";
import { type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { numberFault } from "../foundation/format";
import { cx } from "../foundation/hooks";
import { goesWith, movedUnder } from "../foundation/press";
import { type Tone, useHadi } from "../foundation/provider";
import { Button, IconButton } from "./button";
import { type Option, parseNumber, Select, TextInput } from "./field";
import { Status } from "./show";

/** On or off, at once. For a choice that waits for a Save button use `Checkbox`. */
export function Switch({
  label,
  checked,
  onChange,
  hint,
  disabled,
  busy,
  hideLabel,
}: {
  label: string;
  checked: boolean;
  onChange: (on: boolean) => void;
  hint?: ReactNode;
  disabled?: boolean;
  /** The change is being kept. */ busy?: boolean;
  /** Where a column head or a row already says it. */ hideLabel?: boolean;
}) {
  const id = useId();
  return (
    <div className="hd-switch">
      {!hideLabel && (
        <label htmlFor={id} className="hd-grow">
          {label}
          {hint && (
            <small className="hd-note" id={`${id}-note`}>
              {hint}
            </small>
          )}
        </label>
      )}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={hint && !hideLabel ? `${id}-note` : undefined}
        aria-busy={busy || undefined}
        disabled={disabled}
        onClick={() => !busy && onChange(!checked)}
      >
        <i aria-hidden />
      </button>
    </div>
  );
}

export interface Scanned {
  code: string;
  tone: Tone;
  /** What was found, or what is wrong: "Already received at 08:10". */ words: string;
}
/** A box for a barcode reader, which types the code and presses Enter. It empties itself and keeps the focus, so the next piece can be read at once, and says aloud what became of the last one. */
export function ScanInput({
  label,
  onScan,
  last,
  hint,
  onCamera,
  busy,
}: {
  label: string;
  onScan: (code: string) => void;
  /** The last code and what became of it. */
  last?: Scanned;
  hint?: ReactNode;
  /** Opens the application's camera reader, on a phone. */
  onCamera?: () => void;
  busy?: boolean;
}) {
  const { t } = useHadi(),
    id = useId();
  const [text, setText] = useState(""),
    [waiting, setWaiting] = useState<string[]>([]),
    box = useRef<HTMLInputElement>(null),
    scan = useRef(onScan);
  useEffect(() => {
    scan.current = onScan;
  });
  // A reader does not wait: what it reads while the last one is being kept stands in line, and none is lost.
  useEffect(() => {
    if (busy || !waiting.length) return;
    setWaiting(waiting.slice(1));
    scan.current(waiting[0]!);
  }, [busy, waiting]);
  return (
    <div className="hd-scan" data-tone={last?.tone}>
      <label className="hd-label" htmlFor={id}>
        {label}
      </label>
      <div className="hd-scan-row">
        <ScanLine aria-hidden />
        <input
          ref={box}
          id={id}
          className="hd-input"
          dir="ltr"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="done"
          aria-describedby={hint ? `${id}-note` : undefined}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            const code = text.trim();
            if (!code) return;
            setText("");
            if (busy || waiting.length) setWaiting([...waiting, code]);
            else onScan(code);
          }}
        />
        {onCamera && <Button onClick={onCamera}>{t.camera}</Button>}
      </div>
      {hint && (
        <span id={`${id}-note`} className="hd-note">
          {hint}
        </span>
      )}
      <div className="hd-scan-last" role="status">
        {last && (
          <Status tone={last.tone}>
            <bdi>{last.code}</bdi>
            {": "}
            {last.words}
          </Status>
        )}
        {waiting.length > 0 && <span className="hd-note">{t.inLine(waiting.length)}</span>}
      </div>
    </div>
  );
}

/** Large keys for a number on a touch screen at a machine, with gloves on. A keyboard types into it too. */
export function NumberPad({
  label,
  value,
  onChange,
  unit,
  decimals = true,
  onDone,
  doneLabel,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  unit?: string;
  /** Set to false for pieces. */ decimals?: boolean;
  onDone?: () => void;
  doneLabel?: string;
}) {
  const { t } = useHadi();
  const [text, setText] = useState(value === null ? "" : String(value)),
    [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    if ((parseNumber(text) ?? null) !== value) setText(value === null ? "" : String(value));
  }
  const put = (next: string) => {
    if (next.replace(/\D/g, "").length > 12) return;
    setText(next);
    onChange(parseNumber(next === "." ? "" : next) ?? null);
  };
  const press = (k: string) => {
    if (k === "." && (!decimals || text.includes("."))) return;
    put(text === "0" && k !== "." ? k : text + k);
  };
  return (
    <div
      className="hd-pad"
      role="group"
      aria-label={label}
      onKeyDown={(e: KeyboardEvent) => {
        const k = /^[٠-٩]$/.test(e.key) ? String(e.key.charCodeAt(0) - 1632) : e.key;
        if (/^[0-9.]$/.test(k)) press(k);
        else if (e.key === "Backspace") put(text.slice(0, -1));
        else return;
        e.preventDefault();
      }}
    >
      <output className="hd-pad-value" aria-label={label}>
        <bdi dir="ltr">{text || "—"}</bdi>
        {unit && <small>{unit}</small>}
      </output>
      <div className="hd-pad-keys" dir="ltr">
        {["7", "8", "9", "4", "5", "6", "1", "2", "3"].map((k) => (
          <Button key={k} onClick={() => press(k)}>
            {k}
          </Button>
        ))}
        <Button disabled={!decimals} aria-label={t.point} onClick={() => press(".")}>
          .
        </Button>
        <Button onClick={() => press("0")}>0</Button>
        <Button aria-label={t.eraseLast} icon={<Delete />} onClick={() => put(text.slice(0, -1))} />
      </div>
      <div className="hd-row">
        <Button onClick={() => put("")}>{t.clear}</Button>
        {onDone && (
          <Button variant="main" className="hd-grow" disabled={value === null} onClick={onDone}>
            {doneLabel ?? t.done}
          </Button>
        )}
      </div>
    </div>
  );
}

/** A signature by finger, pen or mouse, given back as a picture. The name is typed too: a drawing alone does not say who, and a keyboard cannot draw. */
export function Signature({
  label,
  name,
  onName,
  onChange,
}: {
  label: string;
  name: string;
  onName: (name: string) => void;
  /** A PNG as a data address, or null when it is empty. */
  onChange: (picture: string | null) => void;
}) {
  const { t } = useHadi(),
    id = useId();
  const canvas = useRef<HTMLCanvasElement>(null),
    [drawn, setDrawn] = useState(false);
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const el = canvas.current,
      pen = el?.getContext("2d");
    if (!el || !pen) return;
    el.setPointerCapture?.(e.pointerId);
    const spot = (x: { clientX: number; clientY: number }) => {
      const r = el.getBoundingClientRect();
      return [((x.clientX - r.left) * el.width) / r.width, ((x.clientY - r.top) * el.height) / r.height] as const;
    };
    pen.strokeStyle = "#13201a";
    pen.lineWidth = 3.5;
    pen.lineCap = pen.lineJoin = "round";
    pen.beginPath();
    pen.moveTo(...spot(e));
    pen.lineTo(...spot(e));
    pen.stroke();
    const move = (m: globalThis.PointerEvent) => {
      pen.lineTo(...spot(m));
      pen.stroke();
    };
    const stop = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", stop);
      el.removeEventListener("pointercancel", stop);
      setDrawn(true);
      onChange(el.toDataURL("image/png"));
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
  };
  return (
    <div className="hd-field hd-signature">
      <span className="hd-label">{label}</span>
      <div className="hd-sign-box">
        <canvas
          ref={canvas}
          width={800}
          height={260}
          role="img"
          aria-label={`${label}: ${drawn ? t.signed : t.signHere}`}
          onPointerDown={down}
        />
        {!drawn && <span aria-hidden>{t.signHere}</span>}
        {drawn && (
          <IconButton
            label={t.clear}
            icon={<Eraser />}
            onClick={() => {
              const el = canvas.current;
              el?.getContext("2d")?.clearRect(0, 0, el.width, el.height);
              setDrawn(false);
              onChange(null);
            }}
          />
        )}
      </div>
      <label className="hd-label" htmlFor={id}>
        {t.fullName}
      </label>
      <TextInput id={id} value={name} autoComplete="name" onChange={(e) => onName(e.target.value)} />
    </div>
  );
}

export interface EditCellProps {
  /** Names the cell for a screen reader: "Quantity, order 1042". */
  label: string;
  value: string | number | null;
  /** What the cell shows. Default: the value. */
  children?: ReactNode;
  kind?: "text" | "number";
  /** A choice in place of typing. */
  options?: Option[];
  /** Returns what is wrong, or null. */
  check?: (value: string | number | null) => string | null;
  /** Keeps it. When it fails, throw an `Error` whose message a person can act on: what was typed stays, with the reason. */
  onSave: (value: string | number | null) => void | Promise<void>;
  disabled?: boolean;
}
/** A cell of a table that is corrected in its place, as in a spreadsheet: press, type, Enter. It says while it is being kept and when that failed. Use it as a column's `cell`. */
export function EditCell({ label, value, children, kind = "text", options, check, onSave, disabled }: EditCellProps) {
  const { t, format } = useHadi();
  const [text, setText] = useState<string | null>(null),
    [state, setState] = useState<"" | "busy" | "saved">(""),
    [wrong, setWrong] = useState<string | null>(null),
    id = useId();
  const open = useRef<HTMLButtonElement>(null),
    box = useRef<HTMLSpanElement>(null),
    done = useRef(false),
    /** The value the person had before them when they began to write, and whether they wrote. */
    from = useRef(""),
    wrote = useRef(false),
    /** It saved, and `value` is still the one from before: what is shown is not what is kept. */
    behind = useRef(false);
  // 10 and "10.00" are one figure.
  const form = (v: string | number | null) =>
      kind === "number" && v !== null && v !== "" && Number.isFinite(Number(v)) ? String(Number(v)) : String(v ?? ""),
    now = form(value);
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    if (state !== "saved") return;
    const timer = setTimeout(() => setState(""), 1600);
    return () => clearTimeout(timer);
  }, [state]);
  useEffect(() => {
    behind.current = false;
    if (now === from.current) setAsked(false);
  }, [now]);
  const back = () => requestAnimationFrame(() => open.current?.focus({ preventScroll: true }));
  const leave = () => {
    done.current = true;
    setText(null);
    setWrong(null);
    setAsked(false);
    back();
  };
  const save = async (typed: string, stay: boolean, over = false) => {
    if (done.current || state === "busy") return;
    const same = () => {
      done.current = true;
      setText(null);
      setWrong(null);
      setAsked(false);
      if (stay) back();
    };
    // Nothing was written: what somebody else kept meanwhile stands.
    if (!wrote.current) return same();
    const next = kind === "number" ? parseNumber(typed) : typed.trim() === "" ? null : typed.trim();
    const bad = next === undefined ? numberFault(typed, t) : (check?.(next) ?? null);
    if (bad) return setWrong(bad);
    if (!behind.current && (next === value || (next === null && value === ""))) return same();
    // Somebody else changed it while it was open: it is not written over unseen.
    if (now !== from.current && !over) {
      setWrong(null);
      movedUnder();
      return setAsked(true);
    }
    from.current = now;
    setAsked(false);
    behind.current = true;
    setState("busy");
    setWrong(null);
    try {
      await onSave(next as string | number | null);
      // By now the person may be typing in another cell: the focus is taken back only from here.
      const at = document.activeElement,
        here = !at || at === document.body || !!box.current?.contains(at);
      done.current = true;
      setText(null);
      setState("saved");
      if (stay && here) back();
    } catch (e) {
      setState("");
      setWrong(e instanceof Error && e.message ? e.message : t.notSaved);
    }
  };
  const plain = (v: string | number | null) =>
    v === null || v === "" ? "—" : kind === "number" ? format.number(v) : v;
  const face = children ?? plain(value);
  const inWords = (v: string | number | null) =>
    String(options?.find((o) => o.value === String(v ?? ""))?.label ?? plain(v));
  if (text === null)
    return (
      <span className="hd-editcell" data-kind={kind}>
        {disabled ? (
          face
        ) : (
          <button
            ref={open}
            type="button"
            onClick={() => {
              done.current = false;
              setWrong(null);
              setAsked(false);
              from.current = now;
              wrote.current = false;
              setText(String(value ?? ""));
            }}
          >
            <span className="hd-sr">
              {t.edit} {label}:{" "}
            </span>
            <span className="hd-clip">{face}</span>
            {state === "saved" ? <Check aria-hidden /> : <Pencil aria-hidden />}
          </button>
        )}
        <span className="hd-sr" role="status">
          {state === "saved" ? t.saved : ""}
        </span>
      </span>
    );
  const shared = {
    autoFocus: true,
    "aria-label": label,
    "aria-invalid": wrong || asked ? true : undefined,
    "aria-describedby": wrong || asked ? id : undefined,
    value: text,
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        void save(text, true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        // What is on its way cannot be called back: the cell stays open until it is known what became of it.
        if (state !== "busy") leave();
      }
    },
    // Leaving the cell keeps it, as in a spreadsheet. A wrong value stays open with its reason.
    onBlur: () => void save(text, false),
  };
  return (
    <span
      ref={box}
      className="hd-editcell"
      data-open
      data-escape
      data-kind={kind}
      aria-busy={state === "busy" || undefined}
    >
      {options ? (
        <Select
          {...shared}
          options={options}
          onChange={(e) => {
            if (state === "busy") return;
            wrote.current = true;
            setText(e.target.value);
            setAsked(false);
          }}
        />
      ) : (
        <TextInput
          {...shared}
          inputMode={kind === "number" ? "decimal" : undefined}
          readOnly={state === "busy"}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            wrote.current = true;
            setText(e.target.value);
            setWrong(null);
            setAsked(false);
          }}
        />
      )}
      {asked && (
        <span
          id={id}
          className="hd-error"
          role="alert"
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key !== "Escape") return;
            e.preventDefault();
            leave();
          }}
        >
          <TriangleAlert aria-hidden /> {t.changedTo.replace("{value}", () => inWords(value))}{" "}
          <button
            type="button"
            className="hd-link"
            onClick={() => {
              movedUnder();
              // This button goes: the focus stays in the cell, also when the save fails.
              box.current?.querySelector<HTMLElement>("input, select")?.focus();
              void save(text, true, true);
            }}
          >
            {t.putMine.replace("{value}", () => inWords(kind === "number" ? (parseNumber(text) ?? text) : text.trim()))}
          </button>{" "}
          <button
            type="button"
            className="hd-link"
            onClick={() => {
              movedUnder();
              leave();
            }}
          >
            {t.leaveTheirs.replace("{value}", () => inWords(value))}
          </button>
        </span>
      )}
      {wrong && (
        <span id={id} className="hd-error" role="alert">
          <TriangleAlert aria-hidden /> {wrong}
        </span>
      )}
    </span>
  );
}

export interface ConditionField {
  value: string;
  label: string;
  kind: "text" | "number" | "date" | "choice";
  options?: Option[];
}
export interface Condition {
  field: string;
  /** `is`, `not`, `has`, `more`, `less`, `empty`. */ test: string;
  value: string;
}
const TESTS = {
  text: ["is", "not", "has", "empty"],
  choice: ["is", "not", "empty"],
  number: ["is", "more", "less", "empty"],
  date: ["is", "more", "less", "empty"],
} as const;
/** Conditions joined by "and": when an alert is sent, which rows a rule takes. Reads as a sentence. */
export function Conditions({
  label,
  fields,
  value,
  onChange,
}: {
  label: string;
  fields: ConditionField[];
  value: Condition[];
  onChange: (value: Condition[]) => void;
}) {
  const { t } = useHadi();
  const set = (i: number, next: Partial<Condition>) => onChange(value.map((c, j) => (j === i ? { ...c, ...next } : c)));
  const words = (kind: ConditionField["kind"], test: string) =>
    ({
      is: t.testIs,
      not: t.testNot,
      has: t.testHas,
      more: kind === "date" ? t.testAfter : t.testMore,
      less: kind === "date" ? t.testBefore : t.testLess,
      empty: t.testEmpty,
    })[test] ?? test;
  return (
    <fieldset className="hd-conditions">
      <legend className="hd-label">{label}</legend>
      <ul>
        {value.map((c, i) => {
          const f = fields.find((x) => x.value === c.field) ?? fields[0]!,
            name = `${t.condition} ${i + 1}`;
          return (
            <li key={i}>
              <span className="hd-muted">{i === 0 ? t.when : t.and}</span>
              <Select
                aria-label={`${name}: ${t.field}`}
                value={f.value}
                options={fields.map((x) => ({ value: x.value, label: x.label }))}
                onChange={(e) => {
                  const next = fields.find((x) => x.value === e.target.value)!;
                  set(i, { field: next.value, test: TESTS[next.kind][0], value: "" });
                }}
              />
              <Select
                aria-label={`${name}: ${t.test}`}
                value={c.test}
                options={TESTS[f.kind].map((x) => ({ value: x, label: words(f.kind, x) }))}
                onChange={(e) => set(i, { test: e.target.value })}
              />
              {c.test !== "empty" &&
                (f.kind === "choice" ? (
                  <Select
                    aria-label={`${name}: ${t.value}`}
                    value={c.value}
                    placeholder="—"
                    options={f.options ?? []}
                    onChange={(e) => set(i, { value: e.target.value })}
                  />
                ) : (
                  <TextInput
                    aria-label={`${name}: ${t.value}`}
                    type={f.kind === "date" ? "date" : "text"}
                    inputMode={f.kind === "number" ? "decimal" : undefined}
                    value={c.value}
                    onChange={(e) => set(i, { value: e.target.value })}
                  />
                ))}
              <IconButton
                label={`${t.remove}: ${name}`}
                icon={<X />}
                onClick={goesWith(() => onChange(value.filter((_, j) => j !== i)))}
              />
            </li>
          );
        })}
      </ul>
      <Button
        icon={<Plus />}
        onClick={() => onChange([...value, { field: fields[0]!.value, test: TESTS[fields[0]!.kind][0], value: "" }])}
      >
        {t.addCondition}
      </Button>
    </fieldset>
  );
}

/** Which kind of person may do what: a row for each act, a column for each role. */
export function Permissions({
  label,
  roles,
  groups,
  has,
  onChange,
  readOnly,
}: {
  label: string;
  roles: { id: string; name: string; /** Always has everything: its ticks cannot be taken away. */ all?: boolean }[];
  /** Acts, grouped by page or by subject. */
  groups: { name: string; acts: { id: string; name: string; note?: string }[] }[];
  has: (role: string, act: string) => boolean;
  onChange: (role: string, act: string, on: boolean) => void;
  readOnly?: boolean;
}) {
  const { t } = useHadi();
  return (
    <div className="hd-table-wrap hd-permissions">
      <div className="hd-scroll" tabIndex={0} role="region" aria-label={label}>
        <table className="hd-table hd-table-auto">
          <caption className="hd-sr">{label}</caption>
          <thead>
            <tr>
              <th scope="col">{t.act}</th>
              {roles.map((r) => (
                <th key={r.id} scope="col">
                  {r.name}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.name}>
              <tr className={cx("hd-permissions-group")}>
                <th scope="rowgroup" colSpan={roles.length + 1}>
                  {g.name}
                </th>
              </tr>
              {g.acts.map((a) => (
                <tr key={a.id}>
                  <th scope="row">
                    {a.name}
                    {a.note && <small>{a.note}</small>}
                  </th>
                  {roles.map((r) => (
                    <td key={r.id}>
                      <input
                        type="checkbox"
                        className="hd-box"
                        aria-label={`${r.name}: ${a.name}`}
                        checked={r.all || has(r.id, a.id)}
                        disabled={r.all || readOnly}
                        onChange={(e) => onChange(r.id, a.id, e.target.checked)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
}
