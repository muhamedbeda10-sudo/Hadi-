import { type ReactNode, useState } from "react";
import { FileUpload } from "../core/field";
import { ColumnMatch, type MatchField, Wizard } from "../core/flow";
import { PageHead } from "../core/nav";
import { Figure, Figures, Section } from "../core/show";
import { DataTable } from "../core/table";
import { useHadi } from "../foundation/provider";
import { Page } from "./page";

export interface RefusedRow {
  /** Its number in the file. */ row: number;
  what: string;
  /** What is wrong and how to put it right. */ why: string;
}
/** Bringing a file in: the file, which column is which, then what will happen before it happens. Rows that cannot be taken are listed with the reason, and the others are not held up by them. */
export function ImportPage({
  title,
  files,
  onFiles,
  accept = ".xlsx,.xls,.csv",
  hint,
  fields,
  columns,
  sample,
  match,
  onMatch,
  good,
  refused,
  changes,
  reading,
  busy,
  finishLabel,
  onImport,
  onCancel,
  onExportRefused,
}: {
  title: string;
  files: File[];
  onFiles: (files: File[]) => void;
  accept?: string;
  /** Under the box: where a ready file to fill in is. */ hint?: ReactNode;
  fields: MatchField[];
  /** The heads read from the file. */ columns: string[];
  sample?: Record<string, string>;
  match: Record<string, string>;
  onMatch: (match: Record<string, string>) => void;
  /** Rows that will be taken. */ good: number;
  refused: RefusedRow[];
  /** What the rows will do to what is there now: new, changed, the same. */ changes?: ReactNode;
  /** The file is being read. */ reading?: boolean;
  busy?: boolean;
  /** Names the result with its count: "Import 212 rows". */ finishLabel: string;
  onImport: () => void;
  onCancel?: () => void;
  /** Gives the refused rows back as a file, to be put right and brought in again. */ onExportRefused?: (
    rows: RefusedRow[],
  ) => void;
}) {
  const { t, format } = useHadi(),
    [at, setAt] = useState(0);
  // A choice left from an earlier file does not count.
  const found = Object.fromEntries(Object.entries(match).filter(([, column]) => columns.includes(column)));
  const missing = fields.filter((f) => f.required && !found[f.id]).map((f) => f.label);
  const go = (next: number) => {
    if (next > 1 && Object.keys(found).length < Object.keys(match).length) onMatch(found);
    setAt(next);
  };
  return (
    <Page>
      <PageHead named title={title} />
      <Wizard
        label={title}
        at={at}
        onStep={go}
        busy={busy}
        finishLabel={finishLabel}
        onFinish={onImport}
        onCancel={onCancel}
        steps={[
          {
            id: "file",
            label: t.importFile,
            stop: !files.length ? t.importNoFile : reading ? t.loading : null,
            body: <FileUpload label={title} files={files} onChange={onFiles} accept={accept} hint={hint} />,
          },
          {
            id: "columns",
            label: t.importColumns,
            stop: missing.length ? t.importNoColumn(missing.join(t.comma)) : null,
            body: (
              <ColumnMatch
                label={t.importColumns}
                fields={fields}
                columns={columns}
                sample={sample}
                value={match}
                onChange={onMatch}
              />
            ),
          },
          {
            id: "check",
            label: t.importCheck,
            stop: good === 0 ? t.importNone : null,
            body: (
              <div className="hd-stack">
                <Figures>
                  <Figure label={t.importWill} value={good} />
                  <Figure label={t.importWont} value={refused.length} tone={refused.length ? "danger" : undefined} />
                </Figures>
                {changes}
                {refused.length > 0 && (
                  <Section title={t.importWont}>
                    <DataTable
                      name="import.refused"
                      label={t.importWont}
                      rows={refused}
                      rowKey={(r) => String(r.row)}
                      onExport={onExportRefused}
                      columns={[
                        {
                          id: "row",
                          header: t.row,
                          kind: "number",
                          width: 90,
                          value: (r) => r.row,
                          cell: (r) => format.number(r.row),
                        },
                        { id: "what", header: t.value, width: 200, value: (r) => r.what },
                        { id: "why", header: t.reason, width: 360, value: (r) => r.why },
                      ]}
                    />
                  </Section>
                )}
              </div>
            ),
          },
        ]}
      />
    </Page>
  );
}
