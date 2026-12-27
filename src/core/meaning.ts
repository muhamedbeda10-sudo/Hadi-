import type { ReactNode } from "react";
import type { Tone } from "../foundation/provider";

/** The colour of a part in a drawing: what it means, `main` for the application's own, `rest` for what is left. */
export type Ink = Tone | "main" | "rest";
/** What the card says of a figure, a state, a column or a name. It draws what it is given and works nothing out. */
export interface Meaning {
  /** What it is called. In a column: the name of the column, when left out. */
  title?: string;
  /** Of what, under the title: the order, the material. */
  of?: string;
  /** `Sign`, the same one its page has in the menu. */
  sign?: ReactNode;
  /** The colour of a state, where no sign stands. */
  tone?: Tone;
  value?: { text: string; unit?: string; tone?: Tone };
  states?: { label: string; tone: Tone }[];
  /** What it is, in one sentence: what is in it and what is left out. */
  counts?: ReactNode;
  /** The sum that makes it, each line with its sign. The last one is the figure. Lines that do not make their total are not drawn. */
  lines?: { label: string; amount: number; tone?: Ink }[];
  /** What it is made of: each list is one bar with its parts named under it. */
  shares?: { label?: string; of: { label: string; amount: number; tone?: Ink }[] }[];
  /** How it goes over the months, weeks or days: under zero is missing, null is not known. `at` is the one the figure is of. The line is grey, since the card cannot know whether more is better: `tone` says it, `success` for a balance, `danger` for a rate of rejects. */
  course?: {
    label: string;
    names: string[];
    values: (number | null)[];
    at?: number;
    tone?: Ink;
    /** What it is held to, as a dashed line with its words: the pace that is needed, a limit, the plan of a day. */ held?: {
      value: number;
      label: string;
    };
    /** A bar for each in place of the line: for what is counted anew each day, such as pieces made. */ bars?: boolean;
  };
  /** The stages it goes through, in their order, and where it stands: `at` is the place of that stage from 0, and as many as there are stages means that all are done. */
  stages?: { names: string[]; at: number; tone?: Ink };
  /** Two days on one line, and what lies between them: planned and actual, asked and promised. */
  days?: { label: string; date: string; tone?: Ink; note?: string }[];
  /** Where a state stands among the others, the worst first. */
  scale?: { steps: { label: string; tone: Ink }[]; at: number };
  /** `of` and `by` are a second line under each. */
  facts?: { label: string; value: ReactNode; of?: string; by?: string; tone?: Tone }[];
  /** The application's own part, such as one that is fetched when the card opens. It has nothing to press. */
  body?: ReactNode;
  /** The rule behind it. */
  rule?: ReactNode;
  /** The file, the system or the person it comes from. */
  source?: ReactNode;
  /** What a press on it does. */
  press?: string;
}

type Ask = () => Meaning | null | undefined;
type AskTable = (column: string, row: string | null) => Meaning | null | undefined;
const marks = new WeakMap<Element, Ask>(),
  tables = new WeakMap<Element, AskTable>();
/** Says what is not in sight about one thing, for the card of `Explains`: `<li ref={explain(() => ({ title, facts }))}>`. It is asked only when somebody rests on it. */
export const explain = (ask: Ask) => (el: Element | null) => {
  if (el) marks.set(el, ask);
};
export const askMark = (el: Element) => marks.get(el)?.() ?? null;
/** A table answers for its cells. */
export const tellTable = (el: Element | null, ask: AskTable | undefined) => {
  if (!el) return;
  if (ask) tables.set(el, ask);
  else tables.delete(el);
};
export const askTable = (el: Element, column: string, row: string | null) => {
  for (let e: Element | null = el; e; e = e.parentElement) {
    const ask = tables.get(e);
    if (ask) return ask(column, row) ?? null;
  }
  return null;
};
