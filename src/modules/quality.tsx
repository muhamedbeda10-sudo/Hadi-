import { type ReactNode, useState } from "react";
import { Badge, Figure, Figures, Status } from "../core/show";
import { DataTable } from "../core/table";
import { Dialog } from "../core/overlay";
import { type Tone, useHadi } from "../foundation/provider";
import type { Noun } from "../foundation/format";
import { type TableRest, useWords } from "./shared";

export type InspectionState = "waiting" | "open" | "passed" | "failed" | "conditional";
export type Severity = "minor" | "major" | "critical";
const W = {
  en: {
    waiting: "Waiting",
    open: "Being inspected",
    passed: "Passed",
    failed: "Failed",
    conditional: "Passed with a condition",
    minor: "Minor",
    major: "Major",
    critical: "Critical",
    what: "Measured",
    nominal: "Nominal",
    limits: "Limits",
    value: "Value",
    result: "Result",
    inside: "Inside",
    outside: "Outside",
    missing: "Not measured",
    noun: "measurements",
    count: { one: "measurement", other: "measurements" } as Noun,
    of: "up to here",
    first: "First-pass yield",
    rate: "Defect rate",
    openNcr: "Open NCRs",
    checked: "Inspected",
  },
  ar: {
    waiting: "في الانتظار",
    open: "قيد الفحص",
    passed: "مقبول",
    failed: "مرفوض",
    conditional: "مقبول بشرط",
    minor: "بسيط",
    major: "كبير",
    critical: "حرج",
    what: "القياس",
    nominal: "المطلوب",
    limits: "الحدود",
    value: "القيمة",
    result: "النتيجة",
    inside: "داخل الحدود",
    outside: "خارج الحدود",
    missing: "لم يقس",
    noun: "قياس",
    count: { one: "قياس", few: "قياسات", many: "قياسًا", other: "قياس" },
    of: "حتى هنا",
    first: "القبول من أول مرة",
    rate: "نسبة العيوب",
    openNcr: "تقارير عدم مطابقة مفتوحة",
    checked: "تم فحصه",
  },
};
const IT: Record<InspectionState, Tone> = {
    waiting: "neutral",
    open: "info",
    passed: "success",
    failed: "danger",
    conditional: "warning",
  },
  ST: Record<Severity, Tone> = { minor: "neutral", major: "warning", critical: "danger" };
export function InspectionStatus({ state }: { state: InspectionState }) {
  const w = useWords(W);
  return <Status tone={IT[state]}>{w[state]}</Status>;
}
export function SeverityBadge({ severity }: { severity: Severity }) {
  const w = useWords(W);
  return <Badge tone={ST[severity]}>{w[severity]}</Badge>;
}

export type NcrStep = "raised" | "contained" | "cause" | "action" | "closed";
const NW = {
  en: { raised: "Raised", contained: "Contained", cause: "Cause found", action: "Action done", closed: "Closed" },
  ar: { raised: "تم الفتح", contained: "تم الاحتواء", cause: "تحديد السبب", action: "تنفيذ الإجراء", closed: "مغلق" },
};
const STEPS: NcrStep[] = ["raised", "contained", "cause", "action", "closed"];
/** How far a non-conformance has come. */
export function NcrStatus({ step, label, late }: { step: NcrStep; label: string; late?: boolean }) {
  const w = useWords(NW),
    at = STEPS.indexOf(step);
  return (
    <ol className="hd-track-steps" aria-label={label}>
      {STEPS.map((s, i) => (
        <li
          key={s}
          data-on={i <= at || undefined}
          data-tone={i === at && late ? "danger" : undefined}
          aria-current={i === at ? "step" : undefined}
        >
          <i aria-hidden />
          <span>{w[s]}</span>
        </li>
      ))}
    </ol>
  );
}

export interface Measurement {
  id: string;
  name: string;
  unit: string;
  nominal: number;
  min: number;
  max: number;
  value: number | null;
}
/** Measured values against their limits, with the place of each inside them. */
export function InspectionResults({ measurements, ...rest }: { measurements: Measurement[] } & TableRest<Measurement>) {
  const w = useWords(W),
    { format } = useHadi(),
    ok = (m: Measurement) => m.value !== null && m.value >= m.min && m.value <= m.max;
  return (
    <DataTable
      label={w.noun}
      noun={w.count}
      rowTone={(m) => (m.value !== null && !ok(m) ? "danger" : undefined)}
      {...rest}
      rows={measurements}
      rowKey={(m) => m.id}
      columns={[
        { id: "name", header: w.what, value: (m) => m.name, width: 180, pinned: true },
        {
          id: "value",
          header: w.value,
          value: (m) => m.value,
          kind: "number",
          width: 110,
          cell: (m) => (
            <span data-tone={m.value !== null && !ok(m) ? "danger" : undefined}>
              <bdi>
                {format.number(m.value)}
                {m.value !== null && ` ${m.unit}`}
              </bdi>
            </span>
          ),
        },
        {
          id: "limits",
          header: w.limits,
          value: (m) => m.min,
          width: 220,
          sortable: false,
          filterable: false,
          cell: (m) => <Limits m={m} />,
        },
        { id: "nominal", header: w.nominal, value: (m) => m.nominal, kind: "number", width: 110 },
        {
          id: "result",
          header: w.result,
          value: (m) => (m.value === null ? w.missing : ok(m) ? w.inside : w.outside),
          width: 150,
          cell: (m) => (
            <Status tone={m.value === null ? "neutral" : ok(m) ? "success" : "danger"}>
              {m.value === null ? w.missing : ok(m) ? w.inside : w.outside}
            </Status>
          ),
        },
      ]}
    />
  );
}
function Limits({ m }: { m: Measurement }) {
  const { format } = useHadi(),
    span = m.max - m.min || 1,
    lo = m.min - span * 0.25,
    at = m.value === null ? null : Math.max(0, Math.min(100, ((m.value - lo) / (span * 1.5)) * 100));
  return (
    <span className="hd-limits" dir="ltr">
      <small>{format.number(m.min)}</small>
      <span aria-hidden>
        <i />
        {at !== null && <b style={{ left: `${at}%` }} data-out={m.value! < m.min || m.value! > m.max || undefined} />}
      </span>
      <small>{format.number(m.max)}</small>
    </span>
  );
}

/** Defects from the most to the fewest, each with its share and the running total. */
export function DefectPareto({
  defects,
  label,
  onOpen,
}: {
  defects: { name: string; count: number }[];
  label: string;
  onOpen?: (name: string) => void;
}) {
  const w = useWords(W),
    { format } = useHadi(),
    all = defects.reduce((s, d) => s + d.count, 0) || 1,
    sorted = [...defects].sort((a, b) => b.count - a.count),
    top = sorted[0]?.count || 1;
  let run = 0;
  return (
    <ol className="hd-pareto" aria-label={label}>
      {sorted.map((d) => {
        const before = run;
        run += d.count;
        return (
          <li key={d.name}>
            <div className="hd-row">
              {onOpen ? (
                <button type="button" className="hd-link" onClick={() => onOpen(d.name)}>
                  {d.name}
                </button>
              ) : (
                <b>{d.name}</b>
              )}
              <span className="hd-end">
                <b>{format.number(d.count)}</b>{" "}
                <span className="hd-muted">
                  {format.percent(run / all)} {w.of}
                </span>
              </span>
            </div>
            <div className="hd-track" aria-hidden>
              <i
                data-tone={before / all < 0.8 ? "danger" : "neutral"}
                style={{ inlineSize: `${(d.count / top) * 100}%` }}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
export interface DefectPhoto {
  id: string;
  url: string;
  /** What the picture shows. */ caption: string;
  severity?: Severity;
  when?: string;
  /** The defect's place, in hundredths of the width and height. */ mark?: { x: number; y: number };
}
/** Pictures as evidence. Each opens large with the place marked. */
export function DefectPhotos({
  photos,
  label,
  actions,
}: {
  photos: DefectPhoto[];
  label: string;
  actions?: (p: DefectPhoto) => ReactNode;
}) {
  const { format } = useHadi(),
    [open, setOpen] = useState<DefectPhoto | null>(null);
  const picture = (p: DefectPhoto) => (
    <span className="hd-photo">
      <img src={p.url} alt={p.caption} loading="lazy" />
      {p.mark && <i aria-hidden style={{ left: `${p.mark.x}%`, top: `${p.mark.y}%` }} />}
    </span>
  );
  return (
    <>
      <ul className="hd-photos" aria-label={label}>
        {photos.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => setOpen(p)}>
              {picture(p)}
            </button>
            <div className="hd-row">
              <span className="hd-grow">{p.caption}</span>
              {p.severity && <SeverityBadge severity={p.severity} />}
            </div>
          </li>
        ))}
      </ul>
      <Dialog
        open={!!open}
        wide
        onClose={() => setOpen(null)}
        title={open?.caption ?? ""}
        actions={open && actions?.(open)}
      >
        {open && (
          <>
            {picture(open)}
            {open.when && <p className="hd-note">{format.time(open.when)}</p>}
          </>
        )}
      </Dialog>
    </>
  );
}
/** First-pass yield, defect rate, open NCRs and what was inspected. The application works them out. */
export function QualityFigures({
  firstPass,
  defectRate,
  openNcrs,
  inspected,
  target,
  onOpen,
  label,
}: {
  firstPass: number | null;
  defectRate: number | null;
  openNcrs: number;
  inspected: number;
  target?: number;
  onOpen?: (which: "firstPass" | "defectRate" | "openNcrs" | "inspected") => void;
  label: string;
}) {
  const w = useWords(W),
    { format } = useHadi(),
    o = (k: Parameters<NonNullable<typeof onOpen>>[0]) => onOpen && (() => onOpen(k));
  return (
    <Figures label={label}>
      <Figure
        value={format.percent(firstPass)}
        label={w.first}
        tone={target !== undefined && firstPass !== null && firstPass < target ? "warning" : undefined}
        onOpen={o("firstPass")}
      />
      <Figure value={format.percent(defectRate)} label={w.rate} onOpen={o("defectRate")} />
      <Figure value={format.number(openNcrs)} label={w.openNcr} onOpen={o("openNcrs")} />
      <Figure value={format.number(inspected)} label={w.checked} onOpen={o("inspected")} />
    </Figures>
  );
}
