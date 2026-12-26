import { type MouseEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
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
/** A day that there is not (2026-12-9, 31/12/2026) is none: its note stays out, and the console names it. */
const day = (date: string) => {
  const d = date.slice(0, 10);
  return /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) ? d : "";
};
const today = () => new Date().toISOString().slice(0, 10);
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
export function newsSeen(items: News[], seen: Seen, now = today()): Seen {
  let last = items.reduce((d, n) => (day(n.date) > d ? day(n.date) : d), "");
  if (!last) return seen;
  // A year written wrong (2062) would keep back all that comes until then.
  if (last > now) last = now;
  const until = before(last) > seen.until ? before(last) : seen.until,
    all = [...Object.entries(seen.ids), ...items.map((n) => [n.id, day(n.date)] as const)];
  // Also one that this person may not see today: it does not come up when they may again.
  return { until, ids: Object.fromEntries(all.filter(([, d]) => d > until)) };
}

/** Something stands over the page already, or takes the person round it. */
const OVER =
  "dialog[open],[role=dialog],[role=alertdialog],[role=menu],[role=listbox],.hd-lit,.hd-ring-over,.hd-stepbar,.hd-opens";
/** Only what can be seen: a chat's closed window, or the opening logo where motion is reduced, stays in the page unseen. */
const covered = () =>
  [...document.querySelectorAll(OVER)].some((x) => x.checkVisibility?.({ visibilityProperty: true }) ?? true);
/** The page of an address, without what a search or a filter writes behind it, and without a place on the page (`#notes`). */
const pageOf = ({ pathname, hash }: { pathname: string; hash: string }) =>
  pathname + (/^#!?\//.test(hash) ? `#${hash.slice(1).split(/[?#]/)[0]}` : "");
const here = () => pageOf(location);
const FIELD =
  "textarea,select,[contenteditable]:not([contenteditable=false]),input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=range])";
/** What was typed in is still there, on the page itself: its address may have changed with it, as when a new record gets its number. A search in the frame is there on every page and says nothing. */
const stillThere = (field: Element | null) =>
  !!field?.isConnected && (!!field.closest("main,[role=main]") || !document.querySelector("main,[role=main]"));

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
    typed = useRef<{ on: string; field: Element | null; to?: string }>({ on: "", field: null });
  const show = (what: News[]) => {
    setShown(what);
    setOpen(true);
  };
  const waits = !open && !hold && left.length > 0;
  useEffect(() => {
    const note = (e: Event) => void (typed.current = { on: here(), field: e.target as Element });
    const go = (e: Event) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (link) typed.current.to = pageOf(link) === here() ? undefined : pageOf(link);
    };
    document.addEventListener("input", note, true);
    document.addEventListener("click", go, true);
    return () => {
      document.removeEventListener("input", note, true);
      document.removeEventListener("click", go, true);
    };
  }, []);
  const look = useEvent(() => {
    const { on, field, to } = typed.current;
    // A field that has the focus is about to be typed in, or a scanner writes there.
    // Where a link has led to another page, a field that both share says nothing.
    if (on === here() || (to !== here() && stillThere(field)) || document.activeElement?.matches(FIELD)) return;
    if (waits && !covered()) show(left);
  });
  useEffect(() => {
    if (!waits) return;
    // Asked again and again: another page was opened, or what stood over this one has gone.
    const every = setInterval(look, 600);
    return () => clearInterval(every);
  }, [waits, look]);
  useEffect(() => {
    for (const n of items) if (!day(n.date)) console.error(`useNews: "${n.id}" has no day like 2026-12-31: ${n.date}`);
  }, [items]);
  return {
    left,
    again: () => show(newsLeft(items, { until: "", ids: {} })),
    window: {
      open,
      onClose: () => {
        setOpen(false);
        // What came in meanwhile was not shown: it is still left.
        if (left.length) keep(newsSeen(shown, seen));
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
/** The way to it opened beside this page: the window stays. */
const beside = (e: MouseEvent) => e.ctrlKey || e.metaKey || e.shiftKey;
/** What changed in the application since this person last opened it, in the words of their work. `useNews` opens it, once for each person, and it is read again from the account's menu. */
export function WhatsNew({ open, onClose, items, link }: WhatsNewProps) {
  const { t, format } = useHadi(),
    own = useWords(NEWS),
    [all, setAll] = useState(false),
    drawn = all ? items : items.slice(0, FIRST),
    days = [...new Set(drawn.map((n) => day(n.date)))],
    list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) setAll(false);
  }, [open]);
  // The button is gone: reading goes on at the first one that it brought.
  useEffect(() => {
    if (all) list.current?.querySelectorAll<HTMLElement>("li")[FIRST]?.focus();
  }, [all]);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t.whatsNew}
      actions={
        <Button variant="main" onClick={onClose}>
          {t.gotIt}
        </Button>
      }
    >
      <div className="hd-news" ref={list}>
        {!items.length && <p>{own.newsNone}</p>}
        {days.map((d, i) => (
          <section key={d}>
            {/* Reading begins here, and an Enter that was meant for the page closes nothing. */}
            <h3 className="hd-note" {...(!i && { tabIndex: -1, "data-autofocus": true })}>
              <time dateTime={d}>{format.date(d)}</time>
            </h3>
            <ul>
              {drawn
                .filter((n) => day(n.date) === d)
                .map((n) => (
                  <li key={n.id} tabIndex={-1}>
                    {n.sign}
                    <div className="hd-grow">
                      <b dir="auto">{n.title}</b>
                      {n.body && <div className="hd-soft">{n.body}</div>}
                      {link
                        ? link(n)
                        : n.href && (
                            <Link
                              href={n.href}
                              onClick={(e) => !beside(e) && onClose()}
                              aria-label={`${own.newsWhere}: ${n.title}`}
                            >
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
