import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useEvent, useStored } from "../foundation/hooks";
import { Link, useHadi, useWords } from "../foundation/provider";
import { NEWS } from "../words/news";
import { Button } from "./button";
import { Dialog } from "./overlay";

export interface News {
  /** Never used for another one. */
  id: string;
  /** The day it came out, as 2026-12-31. */
  date: string;
  /** What the person can do now, or what looks different, in the words of their work. */
  title: string;
  body?: ReactNode;
  /** The `Sign` of the page it is on. */
  sign?: ReactNode;
  /** Where it is: “Take me there” leads to it. */
  href?: string;
}

/** What a person has seen: everything up to a day, and after it these, each with its day. */
interface Seen {
  until: string;
  ids: Record<string, string>;
}
const day = (date: string) => date.slice(0, 10);
/** A month back: so long a note with an earlier day may still come after one with a later day. */
const before = (date: string) => {
  const d = new Date(`${day(date)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 30);
  return d.toISOString().slice(0, 10);
};
const isSeen = (x: unknown): x is Seen =>
  !!x && typeof (x as Seen).until === "string" && !!(x as Seen).ids && typeof (x as Seen).ids === "object";

/** What of these a person has not seen, the newest first. */
export function newsLeft(items: News[], seen: Seen): News[] {
  return items
    .filter((n) => day(n.date) > seen.until && !Object.hasOwn(seen.ids, n.id))
    .sort((a, b) => day(b.date).localeCompare(day(a.date)));
}
/** What is kept once all of these were seen. It stays short however many there have been. */
export function newsSeen(items: News[], seen: Seen): Seen {
  const last = items.reduce((d, n) => (day(n.date) > d ? day(n.date) : d), "");
  if (!last) return seen;
  const until = before(last) > seen.until ? before(last) : seen.until,
    all = [...Object.entries(seen.ids), ...items.map((n) => [n.id, day(n.date)] as const)];
  // Also one that this person may not see today: it does not come up when they may again.
  return { until, ids: Object.fromEntries(all.filter(([, d]) => d > until)) };
}

/** Something stands over the page already, or takes the person round it. */
const OVER = "[role=dialog],[role=alertdialog],[role=menu],[role=listbox],.hd-lit,.hd-ring-over,.hd-stepbar";
const here = () => location.pathname + location.hash;

export interface NewsOptions {
  /** What came out, from the application's own file, in the person's language, and only what they may use. */
  items: News[];
  /** The day this person came to the application. What is older is not news to them. */
  since: string;
  /** Not now: something is being filled in, or what is kept of this person has not come yet. */
  hold?: boolean;
}
/** What came out since this person was last here, once for each person: it opens by itself on the first quiet page. `const news = useNews({ items, since })`; put `<WhatsNew {...news.window} />` in the frame and `news.again` in the account's menu. Seen is kept in the `store` of `HadiProvider`, so it does not come again on the phone; without a `store`, in this browser. */
export function useNews({ items, since, hold }: NewsOptions): {
  /** What is not seen yet. */
  left: News[];
  /** Opens all of it, to read again. */
  again: () => void;
  /** For `WhatsNew`. */
  window: { open: boolean; onClose: () => void; items: News[] };
} {
  const [kept, keep] = useStored<Seen | null>("news.seen", null),
    seen = useMemo(() => (isSeen(kept) ? kept : { until: day(since), ids: {} }), [kept, since]),
    left = useMemo(() => newsLeft(items, seen), [items, seen]),
    // What the window shows stays as it was opened, whatever comes in meanwhile, and until it has gone.
    [open, setOpen] = useState(false),
    [shown, setShown] = useState<News[]>([]),
    typed = useRef("");
  const show = (what: News[]) => {
    setShown(what);
    setOpen(true);
  };
  const waits = !open && !hold && left.length > 0;
  useEffect(() => {
    const note = () => void (typed.current = here());
    document.addEventListener("input", note, true);
    return () => document.removeEventListener("input", note, true);
  }, []);
  const look = useEvent(() => {
    if (waits && typed.current !== here() && !document.querySelector(OVER)) show(left);
  });
  useEffect(() => {
    if (!waits) return;
    let timer = setTimeout(look, 600);
    // A press may have led to another page, or closed what stood over this one.
    const soon = () => {
      clearTimeout(timer);
      timer = setTimeout(look, 600);
    };
    const on = ["click", "keyup", "popstate"];
    for (const e of on) addEventListener(e, soon, true);
    return () => {
      clearTimeout(timer);
      for (const e of on) removeEventListener(e, soon, true);
    };
  }, [waits, look]);
  return {
    left,
    again: () => show(newsLeft(items, { until: "", ids: {} })),
    window: {
      open,
      onClose: () => {
        setOpen(false);
        if (left.length) keep(newsSeen(items, seen));
      },
      items: shown,
    },
  };
}

export interface WhatsNewProps {
  open: boolean;
  onClose: () => void;
  /** The newest first. Those of one day stand together. */
  items: News[];
  /** Draws the way to it in place of “Take me there”, such as a button that starts a `Tour`. */
  link?: (item: News) => ReactNode;
}
const FIRST = 6;
/** What changed in the application since this person last opened it, in the words of their work. `useNews` opens it, once for each person, and it is read again from the account's menu. */
export function WhatsNew({ open, onClose, items, link }: WhatsNewProps) {
  const { t, format } = useHadi(),
    own = useWords(NEWS),
    [all, setAll] = useState(false),
    drawn = all ? items : items.slice(0, FIRST),
    days = [...new Set(drawn.map((n) => day(n.date)))];
  useEffect(() => {
    if (!open) setAll(false);
  }, [open]);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t.whatsNew}
      actions={
        <Button variant="main" onClick={onClose} data-autofocus>
          {t.gotIt}
        </Button>
      }
    >
      <div className="hd-news">
        {days.map((d) => (
          <section key={d}>
            <h3 className="hd-note">
              <time dateTime={d}>{format.date(d)}</time>
            </h3>
            <ul>
              {drawn
                .filter((n) => day(n.date) === d)
                .map((n) => (
                  <li key={n.id}>
                    {n.sign}
                    <div className="hd-grow">
                      <b dir="auto">{n.title}</b>
                      {n.body && <div className="hd-soft">{n.body}</div>}
                      {link
                        ? link(n)
                        : n.href && (
                            <Link href={n.href} onClick={onClose} aria-label={`${own.newsWhere}: ${n.title}`}>
                              {own.newsWhere}
                            </Link>
                          )}
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        {items.length > drawn.length && (
          <Button variant="quiet" onClick={() => setAll(true)}>
            {own.newsMore(items.length - drawn.length)}
          </Button>
        )}
      </div>
    </Dialog>
  );
}
