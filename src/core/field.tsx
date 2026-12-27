import { Plus, Search, Trash2, Upload, X } from "lucide-react";
import {
  type ChangeEvent,
  cloneElement,
  createContext,
  forwardRef,
  type InputHTMLAttributes,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { numberFault } from "../foundation/format";
import { cx, toUnread } from "../foundation/hooks";
import { goesWith } from "../foundation/press";
import { type Tone, useHadi } from "../foundation/provider";
import { Button, IconButton } from "./button";

export interface FieldProps {
  label: string;
  /** One control: it receives the id and the link to the hint and the error. */
  children: ReactElement;
  hint?: ReactNode;
  /** What is wrong, as a fact: "Only 60 were ordered". */
  error?: ReactNode;
  optional?: boolean;
  /** Keeps the name for screen readers only, where the column head already says it. */
  hideLabel?: boolean;
}
type Aria = { id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean };
const FieldContext = createContext<Aria | null>(null);
/** Links a control to the `Field` around it, also through a wrapper component. A control's own id wins. */
export function useControl<P extends object>(props: P): P {
  const field = useContext(FieldContext);
  return field && !(props as Aria).id ? { ...props, ...field } : props;
}
/** A name above a control, then a hint or what is wrong. */
export function Field({ label, children, hint, error, optional, hideLabel }: FieldProps) {
  const { t } = useHadi();
  const own = useId(),
    child = children as ReactElement<Aria>;
  const id = (isValidElement(child) && child.props.id) || own;
  const link: Aria = {
    id,
    "aria-describedby": error || hint ? `${id}-note` : undefined,
    "aria-invalid": error ? true : undefined,
  };
  return (
    <div className="hd-field">
      <label htmlFor={id} className={cx("hd-label", hideLabel && "hd-sr")}>
        {label}
        {optional && <span className="hd-muted"> ({t.optional})</span>}
      </label>
      <FieldContext.Provider value={link}>{cloneElement(child, link)}</FieldContext.Provider>
      {(error || hint) && (
        <p id={`${id}-note`} className={error ? "hd-error" : "hd-note"} role={error ? "alert" : undefined}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function TextInput(
  { className, ...own },
  ref,
) {
  const p = useControl(own);
  return <input ref={ref} type="text" className={cx("hd-input", className)} {...p} />;
});
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, ...own },
  ref,
) {
  const p = useControl(own);
  return <textarea ref={ref} className={cx("hd-input", className)} {...p} />;
});

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  value: number | null;
  onChange: (value: number | null) => void;
  /** Shown at the end of the box: kg, pieces. */ unit?: string;
}
/** A number. Reads Arabic digits, never changes on the mouse wheel, and an empty box is null, not 0. What cannot be read, such as `12,50`, stays in the box with its reason, and the application gets null and never the value from before. `Form` and `Wizard` do not go on with it; a Save button of your own should not either. To empty it for another record give it another `key`: null after null changes nothing. */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { value, onChange, unit, className, ...own },
  ref,
) {
  const { t } = useHadi();
  const { onBlur, onKeyDown, ...p } = useControl(own);
  const [text, setText] = useState(plain(value)),
    [seen, setSeen] = useState(value),
    [told, tell] = useState(false),
    [asked, ask] = useState(false),
    note = useId();
  const read = parseNumber(text),
    unread = read === undefined;
  if (seen !== value) {
    setSeen(value);
    // What the application makes of our own null, such as 0, does not take the place of what was typed.
    if (!asked && read !== value) setText(plain(value));
  }
  useEffect(() => {
    if (asked) ask(false);
  }, [asked]);
  const change = (e: ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    tell(false);
    const n = parseNumber(e.target.value);
    if (n !== undefined) {
      setSeen(n);
      onChange(n);
    }
  };
  // Not while typing: "1," is on its way to "1,250", and "-" to "-5".
  const settle = () => {
    if (!unread) return;
    tell(true);
    if (value === null) return;
    ask(true);
    onChange(null);
  };
  const wrong = unread && told;
  const box = (
    <input
      ref={ref}
      inputMode="decimal"
      dir="ltr"
      className={cx("hd-input hd-input-num", className)}
      value={text}
      onChange={change}
      {...p}
      onBlur={(e) => {
        settle();
        if (!unread) setText(plain(value));
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") settle();
        onKeyDown?.(e);
      }}
      data-unread={unread || undefined}
      aria-invalid={wrong || p["aria-invalid"]}
      aria-describedby={cx(p["aria-describedby"], wrong && note) || undefined}
    />
  );
  return (
    <>
      {unit ? (
        <span className="hd-unit">
          {box}
          <span aria-hidden>{unit}</span>
        </span>
      ) : (
        box
      )}
      {wrong && (
        <span id={note} className="hd-error" role="alert">
          {numberFault(text, t)}
        </span>
      )}
    </>
  );
});
/** As a person would type it: 0.0000005, not 5e-7. */
const plain = (n: number | null) =>
  n === null
    ? ""
    : /e/.test(String(n))
      ? n.toLocaleString("en", { useGrouping: false, maximumFractionDigits: 20 })
      : String(n);
/** "1,250.5", "١٢٥٠٫٥" → 1250.5; "" → null; anything else → undefined. A comma or a space only parts thousands: "12,50" is undefined, never 1250. */
export function parseNumber(text: string): number | null | undefined {
  const s = text
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/٫/g, ".")
    .replace(/^[−-]\s*/, "-")
    .replace(/^(-?[1-9]\d{0,2})([,٬\s])\d{3}(?:\2\d{3})*(?=\.|$)/, (n) => n.replace(/[,٬\s]/g, ""));
  if (s === "") return null;
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : undefined;
}

export interface Option {
  value: string;
  label: string;
  count?: number;
  disabled?: boolean;
  /** A dot of this colour before the name, where the page gives it one. In `Combobox` and `MultiSelect`. */
  tone?: Tone;
}
export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & { options: Option[]; /** The empty first choice. */ placeholder?: string }
>(function Select({ options, placeholder, className, ...own }, ref) {
  const p = useControl(own);
  return (
    <select ref={ref} className={cx("hd-input hd-select", className)} {...p}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
    </select>
  );
});

export function Checkbox({
  label,
  hint,
  className,
  ...p
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: ReactNode; hint?: ReactNode }) {
  return (
    <label className={cx("hd-check", className)}>
      <input type="checkbox" {...p} />
      <span>
        {label}
        {hint && <small className="hd-note">{hint}</small>}
      </span>
    </label>
  );
}
export function RadioGroup({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: (Option & { hint?: string })[];
}) {
  const name = useId();
  return (
    <fieldset className="hd-radios">
      <legend className="hd-label">{label}</legend>
      {options.map((o) => (
        <label key={o.value} className="hd-check">
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            disabled={o.disabled}
            onChange={() => onChange(o.value)}
          />
          <span>
            {o.label}
            {o.hint && <small className="hd-note">{o.hint}</small>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
}
/** A search box with its own clear button. Escape clears it. */
export function SearchInput({ value, onChange, label, placeholder, className }: SearchInputProps) {
  const { t } = useHadi();
  return (
    <span className={cx("hd-search", className)}>
      <Search aria-hidden />
      <input
        type="search"
        className="hd-input"
        data-escape={value ? "" : undefined}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.preventDefault();
            onChange("");
          }
        }}
      />
      {value && <IconButton label={t.clear} icon={<X />} tip={false} onClick={() => onChange("")} />}
    </span>
  );
}

/** A form in columns that fold on a phone. Enter submits, but not while a `NumberInput` in it cannot be read. */
export function Form({
  children,
  onSubmit,
  actions,
}: {
  children: ReactNode;
  onSubmit?: () => void;
  actions?: ReactNode;
}) {
  return (
    <form
      noValidate
      className="hd-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!toUnread(e.currentTarget)) onSubmit?.();
      }}
    >
      <div className="hd-form-grid">{children}</div>
      {actions && <div className="hd-actions hd-start">{actions}</div>}
    </form>
  );
}
/** Lines of the same kind, added and removed: components of an order, defects of a sample. */
export function RepeatSection<T>({
  title,
  items,
  onChange,
  make,
  children,
  addLabel,
  max,
}: {
  title: string;
  items: T[];
  onChange: (items: T[]) => void;
  make: () => T;
  children: (item: T, set: (next: T) => void, index: number) => ReactNode;
  addLabel?: string;
  max?: number;
}) {
  const { t } = useHadi(),
    box = useRef<HTMLFieldSetElement>(null),
    added = useRef(false);
  useEffect(() => {
    if (!added.current) return;
    added.current = false;
    [...(box.current?.querySelectorAll(".hd-repeat-line") ?? [])]
      .at(-1)
      ?.querySelector<HTMLElement>("input,select,textarea,button")
      ?.focus();
  }, [items.length]);
  return (
    <fieldset ref={box} className="hd-repeat">
      <legend className="hd-label">{title}</legend>
      {items.map((item, i) => (
        <div className="hd-repeat-line" key={i}>
          <div className="hd-form-grid">
            {children(item, (next) => onChange(items.map((x, j) => (j === i ? next : x))), i)}
          </div>
          <IconButton
            label={`${t.remove} ${i + 1}`}
            icon={<Trash2 />}
            onClick={goesWith(() => onChange(items.filter((_, j) => j !== i)))}
          />
        </div>
      ))}
      <Button
        icon={<Plus />}
        disabled={max !== undefined && items.length >= max}
        onClick={() => {
          added.current = true;
          onChange([...items, make()]);
        }}
      >
        {addLabel ?? t.add}
      </Button>
    </fieldset>
  );
}

export interface FileUploadProps {
  label: string;
  files: File[];
  onChange: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxBytes?: number;
  hint?: ReactNode;
  /** 0 to 1 for a file being sent, by its name. */ progress?: Record<string, number>;
}
/** Drop or choose files. Refuses a wrong type or size with the reason, and shows small pictures of images. */
export function FileUpload({
  label,
  files,
  onChange,
  accept,
  multiple = true,
  maxBytes,
  hint,
  progress,
}: FileUploadProps) {
  const { t } = useHadi();
  const input = useRef<HTMLInputElement>(null),
    id = useId();
  const [over, setOver] = useState(false),
    [refused, setRefused] = useState<string[]>([]);
  const fits = (f: File) =>
    !accept ||
    accept
      .split(",")
      .map((a) => a.trim().toLowerCase())
      .some((a) =>
        a.startsWith(".")
          ? f.name.toLowerCase().endsWith(a)
          : a.endsWith("/*")
            ? f.type.startsWith(a.slice(0, -1))
            : f.type === a,
      );
  const take = (list: FileList | null) => {
    if (!list) return;
    const bad: string[] = [],
      good: File[] = [];
    for (const f of Array.from(list))
      !fits(f)
        ? bad.push(`${f.name}: ${t.wrongType}`)
        : maxBytes && f.size > maxBytes
          ? bad.push(`${f.name}: ${t.tooBig}`)
          : good.push(f);
    setRefused(bad);
    if (good.length) onChange(multiple ? [...files, ...good] : good.slice(0, 1));
  };
  return (
    <div className="hd-field">
      <span className="hd-label" id={id}>
        {label}
      </span>
      <div
        className="hd-drop"
        data-over={over || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files);
        }}
      >
        <Upload aria-hidden />
        <span>
          {t.dropFiles}{" "}
          <button type="button" className="hd-link" aria-describedby={id} onClick={() => input.current?.click()}>
            {t.chooseFiles}
          </button>
        </span>
        {hint && <span className="hd-note">{hint}</span>}
        <input
          ref={input}
          type="file"
          hidden
          aria-label={label}
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            take(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {refused.length > 0 && (
        <ul className="hd-error" role="alert">
          {refused.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      )}
      {files.length > 0 && (
        <ul className="hd-files">
          {files.map((f, i) => (
            <li key={`${f.name}${i}`}>
              <Thumb file={f} />
              <span className="hd-grow hd-clip">{f.name}</span>
              <span className="hd-note">{Math.max(1, Math.round(f.size / 1024))} KB</span>
              {progress?.[f.name] !== undefined && <progress max={1} value={progress[f.name]} aria-label={f.name} />}
              <IconButton
                label={`${t.remove} ${f.name}`}
                icon={<X />}
                onClick={goesWith(() => onChange(files.filter((_, j) => j !== i)))}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
function Thumb({ file }: { file: File }) {
  const [url] = useState(() =>
    file.type.startsWith("image/") && typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : null,
  );
  return url ? <img src={url} alt="" width={36} height={36} onLoad={() => URL.revokeObjectURL(url)} /> : null;
}
