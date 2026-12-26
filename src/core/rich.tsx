import { Fragment } from "react";
import { Link, useHadi } from "../foundation/provider";

/** Only addresses that open a page: no script, no data. */
export const safeHref = (href: string) => (/^(https?:\/\/|\/(?!\/)|#)/i.test(href.trim()) ? href.trim() : null);

type Bit = { text: string; as?: "b" | "code" | "a"; href?: string };
/** Bold, code and links inside a line. */
export function bits(line: string): Bit[] {
  const out: Bit[] = [];
  let last = 0;
  for (const m of line.matchAll(/\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    if (m.index > last) out.push({ text: line.slice(last, m.index) });
    if (m[1]) out.push({ text: m[1], as: "b" });
    else if (m[2]) out.push({ text: m[2], as: "code" });
    else {
      const href = safeHref(m[4]!);
      out.push(href ? { text: m[3]!, as: "a", href } : { text: m[3]! });
    }
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ text: line.slice(last) });
  return out;
}
type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[]; start: number }
  | { kind: "code"; text: string }
  | { kind: "table"; head: string[]; rows: string[][] };
const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());
/** Reads the small part of Markdown a model writes: headings, lists, tables, code and paragraphs. Anything else stays as words. */
export function blocks(text: string): Block[] {
  const out: Block[] = [],
    lines = text.replace(/\r/g, "").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (!line.trim()) continue;
    if (/^\s*```/.test(line)) {
      const code: string[] = [];
      while (++i < lines.length && !/^\s*```/.test(lines[i]!)) code.push(lines[i]!);
      out.push({ kind: "code", text: code.join("\n") });
    } else if (line.includes("|") && /^[\s|:-]*-[\s|:-]*$/.test(lines[i + 1] ?? "") && lines[i + 1]!.includes("|")) {
      const head = cells(line),
        rows: string[][] = [];
      i++;
      while (i + 1 < lines.length && lines[i + 1]!.includes("|")) rows.push(cells(lines[++i]!));
      out.push({ kind: "table", head, rows });
    } else if (/^#{1,6}\s/.test(line)) out.push({ kind: "h", text: line.replace(/^#+\s*/, "") });
    else {
      const mark = /^\s*(?:([-*•])|(\d+)[.)])\s+(.*)$/.exec(line);
      const last = out.at(-1),
        kind = mark ? (mark[1] ? "ul" : "ol") : "p";
      // An empty line between two points does not end a list, and one that goes on after other words keeps its number.
      if (mark && last?.kind === kind) (last as { items: string[] }).items.push(mark[3]!);
      else if (mark?.[2]) out.push({ kind: "ol", items: [mark[3]!], start: Number(mark[2]) });
      else if (mark) out.push({ kind: "ul", items: [mark[3]!] });
      else if (last?.kind === "p" && lines[i - 1]?.trim()) last.text += `\n${line}`;
      else out.push({ kind: "p", text: line });
    }
  }
  return out;
}
const Line = ({ text }: { text: string }) =>
  text.split("\n").map((l, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {bits(l).map((b, j) =>
        b.as === "a" ? (
          <Link key={j} href={b.href!}>
            {b.text}
          </Link>
        ) : b.as ? (
          <b.as key={j} dir={b.as === "code" ? "ltr" : undefined}>
            {b.text}
          </b.as>
        ) : (
          b.text
        ),
      )}
    </Fragment>
  ));
/** A cell with a figure alone, its sign and its unit in few letters. */
const isFigure = (cell: string) =>
  /^[^\p{L}\d]{0,4}\d[\d.,\u066b\u066c%]*(?:\s?\p{L}{1,4})?$/u.test(cell.replace(/[*`\u2066-\u2069]/g, "").trim());
/** Figures stand at the end of their column, as in every table. */
function Cells({ head, rows, label }: { head: string[]; rows: string[][]; label: string }) {
  const figures = head.map((_, i) => rows.some((r) => r[i]) && rows.every((r) => !r[i] || isFigure(r[i])));
  return (
    <div className="hd-scroll" tabIndex={0} role="region" aria-label={label}>
      <table className="hd-table hd-table-auto">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" data-figure={figures[i] || undefined}>
                <Line text={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, j) => (
            <tr key={j}>
              {head.map((_, i) => (
                <td key={i} data-figure={figures[i] || undefined}>
                  <Line text={r[i] ?? ""} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
/** Words written by a model or a person, with lists, tables and links. Drawn as text: HTML in it is never run, and a link opens only a page. */
export function RichText({ text }: { text: string }) {
  const { t } = useHadi();
  return (
    <div className="hd-rich" dir="auto">
      {blocks(text).map((b, i) =>
        b.kind === "table" ? (
          <Cells key={i} head={b.head} rows={b.rows} label={t.table} />
        ) : b.kind === "code" ? (
          <pre key={i} dir="ltr" tabIndex={0}>
            <code>{b.text}</code>
          </pre>
        ) : b.kind === "ul" || b.kind === "ol" ? (
          <b.kind key={i} start={b.kind === "ol" ? b.start : undefined}>
            {b.items.map((x, j) => (
              <li key={j}>
                <Line text={x} />
              </li>
            ))}
          </b.kind>
        ) : (
          <p key={i} className={b.kind === "h" ? "hd-rich-head" : undefined}>
            <Line text={b.text} />
          </p>
        ),
      )}
    </div>
  );
}
