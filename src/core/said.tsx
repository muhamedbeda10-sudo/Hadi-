import { type ReactNode, useState } from "react";
import { Link, type Tone, useWords } from "../foundation/provider";
import { TALK } from "../words/talk";
import { Button } from "./button";
import { Checkbox } from "./field";
import { Dialog } from "./overlay";
import { RichText } from "./rich";
import { Loading, Notice, Status } from "./show";
import { Person } from "./work";

/** An answer in its parts. They are always drawn in this order, so people learn once where to look. Words are plain, or the simple Markdown models write. */
export interface AnswerParts {
  /** What it comes to, in a sentence or two: the headline. */ says: string;
  /** The state of the one thing it speaks of: its sign stands before the headline, and `state` is its word. */ tone?: Tone;
  state?: string;
  /** Two to four figures. */ figures?: { label: string; value: string; note?: string }[];
  /** Charts of the application's own functions. */ shows?: ReactNode[];
  /** Why, in points, each piece under its own head. A table among them stands beside the chart. */
  why?: { head?: string; text: string }[];
  /** The first thing to do, and the way to it. */
  step?: { head?: string; text: string; ways?: { label: string; href?: string; onPress?: () => void }[] };
  /** What was made: files to take, a `Proposal`, a message to copy. */ made?: ReactNode;
}

const FIGURE = /^=\s*([^|]+)\|([^|]+)(?:\|(.*))?$/,
  FIRST = /^(First step|أول خطوة|الخطوة الأولى)\s*:\s*(.*)$/i,
  HEAD = /^[^:|[\]]{1,60}:$/,
  LIST = /^(?:[-*•]|\d{1,2}[.)])\s/,
  thin = (said: string) =>
    said
      .replaceAll("**", "")
      .replace(/^#+\s*/, "")
      .trim();

/** Reads the parts out of the words of a model that was asked to write them one after the other: the answer first; `= name | figure | note` for a figure; a line that ends with a colon as the head of its points; a table; `First step: …`. What it writes in no such form stays words, so nothing is lost. */
export function readAnswer(text: string): AnswerParts {
  const figures: NonNullable<AnswerParts["figures"]> = [],
    why: NonNullable<AnswerParts["why"]> = [];
  let says = "",
    /** The first lines are the answer, until something else begins. */
    opening = true,
    code = false,
    step: AnswerParts["step"],
    now = { head: "", lines: [] as string[], table: false };
  const ends = () => {
    const said = now.lines.join("\n").trim();
    if (said) why.push({ ...(now.head && { head: now.head }), text: said });
    now = { head: "", lines: [], table: false };
  };
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (line.startsWith("```")) code = !code;
    if (code || line.startsWith("```")) {
      opening = false;
      if (now.table) ends();
      now.lines.push(raw);
      continue;
    }
    const figure = FIGURE.exec(line),
      first = FIRST.exec(thin(line)),
      table = line.startsWith("|"),
      // The very first line is the answer, whatever it ends with.
      head = HEAD.test(thin(line)) && !(opening && !says);
    if (opening && !figure && !first && !table && !head && !LIST.test(line)) {
      if (line) says += `${says && "\n"}${line}`;
      else if (says) opening = false;
      continue;
    }
    opening = false;
    if (figure) {
      ends();
      const note = figure[3]?.trim();
      figures.push({ label: thin(figure[1]!), value: thin(figure[2]!), ...(note && { note }) });
    } else if (first) {
      ends();
      step = { head: first[1]!, text: first[2]! };
    } else if (head) {
      ends();
      now.head = thin(line).slice(0, -1);
    } else {
      // Words after a table, or a table after words, are a piece of their own.
      if (line && now.lines.some((l) => l.trim()) && now.table !== table) ends();
      if (line) now.table = table;
      now.lines.push(raw);
    }
  }
  ends();
  return { says, ...(figures.length && { figures }), ...(why.length && { why }), ...(step && { step }) };
}

/** Words without the signs that only draw them: a name without its address, no stars. */
const bare = (said: string) => said.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/[\u2066-\u2069*`]/g, "");
/** The words of an answer, whole and without the signs that draw it: to copy, or to be read aloud. */
export function plainAnswer(of: AnswerParts | string): string {
  if (typeof of === "string") return bare(of);
  return bare(
    [
      of.says,
      of.figures?.map((x) => `${x.label}: ${x.value}${x.note ? ` (${x.note})` : ""}`).join("\n"),
      ...(of.why ?? []).map((x) => (x.head ? `${x.head}:\n${x.text}` : x.text)),
      of.step && `${of.step.head ? `${of.step.head}: ` : ""}${of.step.text}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
  );
}
/** An answer in Arabic reads from the right in an English page too, and the other way round. */
const sideOf = (said: string) => (/[\u0590-\u08ff]/.test(said) ? "rtl" : "ltr");

/** The parts of an answer in their order. `Answer` draws them, with what they rest on and the buttons under them. */
export function Said({ of }: { of: AnswerParts }) {
  const t = useWords(TALK),
    { says, tone, state, figures = [], shows = [], why = [], step, made } = of;
  const isTable = (x: { text: string }) => x.text.trimStart().startsWith("|"),
    tables = why.filter(isTable),
    words = why.filter((x) => !isTable(x)),
    // One sentence alone is an answer to a small question, and no headline.
    lone = !figures.length && !why.length && !step && !shows.length;
  return (
    <article className="hd-said" dir={sideOf(says + (words[0]?.text ?? ""))}>
      {says && (
        <div className="hd-said-says" data-lone={lone || undefined}>
          {tone && !lone && (
            <Status tone={tone}>
              <span className="hd-sr">{state}</span>
            </Status>
          )}
          <RichText text={says} />
        </div>
      )}
      {figures.length > 0 && (
        <dl className="hd-said-figures">
          {figures.map((x, i) => (
            <div key={i}>
              <dt>{x.label}</dt>
              <dd>
                <bdi>{x.value}</bdi>
              </dd>
              {x.note && (
                <dd className="hd-note">
                  <RichText text={x.note} />
                </dd>
              )}
            </div>
          ))}
        </dl>
      )}
      {shows.length + tables.length > 0 && (
        <div className="hd-said-shows" data-two={(shows.length > 0 && tables.length > 0) || undefined}>
          {shows.length > 0 && (
            <div className="hd-said-part">
              {shows.map((x, i) => (
                <div key={i}>{x}</div>
              ))}
            </div>
          )}
          {tables.length > 0 && (
            <div className="hd-said-part">
              {tables.map((x, i) => (
                <section key={i}>
                  {x.head && <h3>{x.head}</h3>}
                  <RichText text={x.text} />
                </section>
              ))}
            </div>
          )}
        </div>
      )}
      {words.map((x, i) => (
        <section key={i} className="hd-said-why">
          {x.head && <h3>{x.head}</h3>}
          <RichText text={x.text} />
        </section>
      ))}
      {step && (
        <section className="hd-said-step">
          <h3>{step.head ?? t.firstStep}</h3>
          <RichText text={step.text} />
          {!!step.ways?.length && (
            <div className="hd-row">
              {step.ways.map((w, i) =>
                w.href ? (
                  <Link key={i} href={w.href} className={i ? "hd-btn" : "hd-btn hd-btn-main"}>
                    {w.label}
                  </Link>
                ) : (
                  <Button key={i} variant={i ? "plain" : "main"} onClick={w.onPress}>
                    {w.label}
                  </Button>
                ),
              )}
            </div>
          )}
        </section>
      )}
      {made && <div className="hd-said-part">{made}</div>}
    </article>
  );
}

export interface Colleague {
  id: string;
  name: string;
  picture?: string;
  /** Sees it already. */ has?: boolean;
}
/** Who else sees an answer, or a report. It asks before it closes with a change, and says plainly what they see and what they do not. */
export function ShareDialog({
  title,
  says,
  people,
  means,
  busy,
  fault,
  onSave,
  onClose,
}: {
  title: string;
  /** Its first line, so nobody shares another one. */
  says: string;
  /** Null: they are being read. */
  people: Colleague[] | null;
  /** What they see, and what stays with this person. */
  means?: ReactNode;
  busy?: boolean;
  fault?: ReactNode;
  /** Everybody who sees it from now on. */
  onSave: (ids: string[]) => void;
  onClose: () => void;
}) {
  const t = useWords(TALK),
    /** Null: nobody was pressed yet, so it is as it stands. */
    [pressed, setPressed] = useState<string[] | null>(null),
    has = people?.filter((p) => p.has).map((p) => p.id) ?? [],
    chosen = pressed ?? has,
    same = chosen.length === has.length && chosen.every((id) => has.includes(id));
  return (
    <Dialog
      open
      title={title}
      onClose={onClose}
      dirty={!!people && !same}
      actions={
        <>
          <Button onClick={onClose}>{t.cancel}</Button>
          <Button variant="main" busy={busy} disabled={!people || same} onClick={() => onSave(chosen)}>
            {has.length && !chosen.length ? t.shareWithNobody : t.shareWith(chosen.length)}
          </Button>
        </>
      }
    >
      <div className="hd-share">
        <p dir="auto">{says}</p>
        {!people ? (
          <Loading rows={3} />
        ) : people.length ? (
          <fieldset>
            <legend>{t.whoSees}</legend>
            {people.map((p) => (
              <Checkbox
                key={p.id}
                label={<Person name={p.name} picture={p.picture} />}
                checked={chosen.includes(p.id)}
                onChange={(e) => setPressed(e.target.checked ? [...chosen, p.id] : chosen.filter((id) => id !== p.id))}
              />
            ))}
          </fieldset>
        ) : (
          <p className="hd-muted">{t.nobodyToShare}</p>
        )}
        {means && <p className="hd-note">{means}</p>}
        {fault && <Notice tone="danger">{fault}</Notice>}
      </div>
    </Dialog>
  );
}
