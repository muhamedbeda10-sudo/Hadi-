import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import * as RD from "@radix-ui/react-dialog";
import {
  createContext,
  useCallback,
  type CSSProperties,
  Fragment,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx, useDrawnByServer, useMedia, useOverPage, useShortcut, useStored } from "../foundation/hooks";
import { movedUnder } from "../foundation/press";
import { Link, useHadi } from "../foundation/provider";
import { Button, IconButton } from "./button";
import { fold } from "./choose";
import { EdgeGrip, Popover, Tooltip } from "./overlay";

export interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  /** Work waiting there. Nothing waiting, no count. `null` while it is still being counted: its room is kept, so the menu does not move when it arrives. */ count?:
    number | null;
  current?: boolean;
  /** One short word for the narrow menu, when the name is long: "Orders" for "Order readiness". */ short?: string;
  /** Entries with the same group stand together, parted by a line. */ group?: string;
}
const groups = (items: NavItem[]) =>
  [...new Set(items.map((i) => i.group ?? ""))].map((g) => items.filter((i) => (i.group ?? "") === g));

/** What the frame with a corner leaves to the first line of a page: the day of the data stands at its start. `inPage` while it is the page's to draw, so that it never stands in two places at once: what an application puts into it would be told that it is gone. `answered` once a bar has said that it is there. */
const Corner = createContext<{
  start: ReactNode;
  inPage: boolean;
  answered: boolean;
  take: (by: 1 | -1) => void;
} | null>(null);
export interface AppShellProps {
  /** Logo and name of the application. */
  brand: ReactNode;
  /** The logo alone, for the narrow menu. */
  mark?: ReactNode;
  items: NavItem[];
  /** Where the pages stand. Chosen for each application from its work: `side` for several jobs and wide tables, `top` for two to five pages; on a wide screen their names stand there without their signs. */
  nav?: "side" | "top";
  /** How the side menu starts: `narrow` is a sign with its word under it, `wide` a sign beside its name. The person's own choice is kept. `always-narrow` stays narrow: no button widens it, and a choice kept earlier is neither read nor changed. */
  menu?: "narrow" | "wide" | "always-narrow";
  children: ReactNode;
  /** `corner` for `nav="side"`: no bar on top. The search, the story, the assistant and the bell stand in the corner at the end of the page's first line, at one place on every page, and `PageBar` leaves their room free and begins with `start`. It gives a page of a long list one line more. Default: `bar`. */
  top?: "bar" | "corner";
  /** At the start of the top bar, or after the pages when they stand on top: the day and shift, or the date and age of the data with its Import. It stands at one place at a time and moves with the page and the width: whoever fills a place in it from elsewhere (a portal) takes that place with a `ref` that is a function, and is told of the new one. */
  start?: ReactNode;
  /** Opens the command palette, from the top bar. */
  onSearch?: () => void;
  /** What the search finds, in its box: "Order, part or page". */
  searchWords?: string;
  /** `Notifications`, in the top bar after the search. */
  notifications?: ReactNode;
  /** `ReportProblem`: in the top bar, and in the menu on a small screen. */
  report?: ReactNode;
  /** `StoryButton`, on a page that has a story. */
  story?: ReactNode;
  /** `AssistantButton`, last in the top bar. */
  assistant?: ReactNode;
  /** `Assistant` while it is open. It stands beside the page, and covers it on a small screen. */
  panel?: ReactNode;
  /** `Banner`: one line over everything, such as no connection. */
  banner?: ReactNode;
  /** At the foot of the menu: the account. */
  foot?: ReactNode;
  /** Name of the open page, for the bar on a phone. */
  title: string;
  /** Up to five entries as a bar at the foot of a phone. */
  bottomBar?: boolean;
}
/** The frame of an application: the pages in a menu at the side with one thin bar on top for what every page shares, or the pages on top in that bar. The menu is a drawer on a tablet and may be a bar at the foot of a phone. */
export function AppShell({
  brand,
  mark,
  items,
  nav = "side",
  menu = "narrow",
  top = "bar",
  children,
  start,
  onSearch,
  searchWords,
  notifications,
  report,
  story,
  assistant,
  panel,
  banner,
  foot,
  title,
  bottomBar,
}: AppShellProps) {
  const { t, portal, dir } = useHadi();
  const fixed = menu === "always-narrow";
  const [narrow, setNarrow] = useStored(fixed ? undefined : "menu.narrow", menu !== "wide"),
    [drawer, setDrawer] = useState(false);
  const overPage = useOverPage(drawer),
    small = useMedia("(max-width: 1023px)"),
    phone = useMedia("(max-width: 640px)"),
    bar = phone && bottomBar;
  // What stands above the menu at the foot asks for its height: long names take two lines, and a phone has a line of its own under it.
  const bottom = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = bottom.current,
      root = el?.closest<HTMLElement>(".hd-root");
    if (!el || !root || typeof ResizeObserver === "undefined") return;
    const see = new ResizeObserver(() => root.style.setProperty("--hd-bottom-size", `${el.offsetHeight}px`));
    see.observe(el);
    return () => {
      see.disconnect();
      root.style.removeProperty("--hd-bottom-size");
    };
  }, [bar]);
  const list = (inDrawer = false, slim = false) =>
    groups(items).map((g, i) => (
      <ul key={i}>
        {g.map((n) => {
          // A menu that never widens says the whole name to the keyboard too, not only to a mouse.
          // The words hang on the line, because an application's own link may not hand on a ref.
          const told = slim && fixed && !!n.short,
            whole = slim && n.short ? n.label : undefined;
          const line = (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={n.current ? "page" : undefined}
                title={told ? undefined : whole}
                aria-description={told ? whole : undefined}
                onClick={inDrawer ? () => setDrawer(false) : undefined}
              >
                {n.icon}
                <span>{slim ? (n.short ?? n.label) : n.label}</span>
                {n.count === null
                  ? !slim && <b className="hd-count-wait" aria-hidden />
                  : !!n.count && <b className={slim ? "hd-count" : undefined}>{n.count > 999 ? "999+" : n.count}</b>}
              </Link>
            </li>
          );
          return told ? (
            <Tooltip key={n.href} words={n.label} side="end">
              {line}
            </Tooltip>
          ) : (
            line
          );
        })}
      </ul>
    ));
  const Close = dir === "rtl" ? PanelLeftOpen : PanelLeftClose,
    Open = dir === "rtl" ? PanelLeftClose : PanelLeftOpen;
  const any = !!(start || onSearch || notifications || report || story || assistant),
    corner = !small && nav === "side" && top === "corner" && any,
    bared = !small && nav === "side" && !corner && any;
  // A page whose first line takes the day of the data draws it there; on any other it stands in the corner.
  // Until the page was asked it is left to the page: there it stands most of the time, and it does not move then.
  const [taken, setTaken] = useState(0),
    [asked, setAsked] = useState(false),
    answered = taken > 0,
    inPage = corner && (answered || !asked),
    cornered = nav === "side" && top === "corner" && any,
    take = useCallback((by: 1 | -1) => {
      setTaken((n) => n + by);
      setAsked(true);
    }, []),
    room = useMemo(
      () => (cornered ? { start, inPage, answered, take } : null),
      [cornered, start, inPage, answered, take],
    );
  const cornerBox = useRef<HTMLDivElement>(null),
    mainBox = useRef<HTMLElement>(null);
  // After the page's own, which answer first. A bar that the server sent and whose code is still on its way shows the day already: it is waited for as long as it stands there.
  useLayoutEffect(() => {
    const main = mainBox.current;
    if (!corner || asked || !main) return;
    const ask = () => main.querySelector(".hd-pagebar:not([data-inside])") || setAsked(true);
    ask();
    const see = new MutationObserver(ask);
    see.observe(main, { childList: true, subtree: true });
    return () => see.disconnect();
  }, [corner, asked]);
  useLayoutEffect(() => {
    const el = cornerBox.current,
      main = mainBox.current;
    if (!corner || !el || !main) return;
    const say = () => main.style.setProperty("--hd-corner-size", `${el.offsetWidth}px`);
    say();
    if (typeof ResizeObserver === "undefined") return;
    const see = new ResizeObserver(say);
    see.observe(el);
    return () => {
      see.disconnect();
      main.style.removeProperty("--hd-corner-size");
    };
  }, [corner]);
  const beside = useMedia("(min-width: 968px)") && !!panel,
    [keptPanel, keepPanel] = useStored<number | null>("panel.assistant", null),
    [pulled, setPulled] = useState<number | null>(null),
    panelSize = pulled ?? (typeof keptPanel === "number" && keptPanel > 0 ? keptPanel : null);
  return (
    <div
      className="hd-shell"
      data-nav={nav}
      data-small={small || undefined}
      data-bar={bared || undefined}
      data-start={(small && !!start) || undefined}
      data-corner={corner || undefined}
      data-panel={!!panel || undefined}
      style={panelSize && beside ? ({ "--hd-assistant-size": `${panelSize}px` } as CSSProperties) : undefined}
      data-banner={!!banner || undefined}
    >
      <a className="hd-skip" href="#hd-main">
        {t.main}
      </a>
      {banner && <div className="hd-shell-banner">{banner}</div>}
      {small ? (
        <header className="hd-smallbar">
          {!bar && (
            <RD.Root open={drawer} onOpenChange={setDrawer}>
              <RD.Trigger asChild>
                <IconButton label={t.menu} icon={<MenuIcon />} tip={false} />
              </RD.Trigger>
              <RD.Portal container={portal}>
                <RD.Overlay className="hd-scrim" />
                <RD.Content
                  className="hd-drawer hd-drawer-menu"
                  aria-describedby={undefined}
                  {...overPage}
                  onOpenAutoFocus={(e) => {
                    const here = (e.currentTarget as HTMLElement).querySelector<HTMLElement>(
                      "nav [aria-current], nav a",
                    );
                    if (!here) return;
                    e.preventDefault();
                    here.focus();
                  }}
                >
                  <RD.Title className="hd-sr">{t.menu}</RD.Title>
                  <div className="hd-side-top">{brand}</div>
                  <nav className="hd-side-list" aria-label={t.menu}>
                    {list(true)}
                  </nav>
                  {(foot || report) && (
                    <div className="hd-side-foot">
                      {foot}
                      {report && (
                        <div className="hd-row hd-side-report">
                          {report}
                          <span aria-hidden>{t.problemHere}</span>
                        </div>
                      )}
                    </div>
                  )}
                </RD.Content>
              </RD.Portal>
            </RD.Root>
          )}
          <strong className="hd-grow hd-clip">{title}</strong>
          {onSearch && <IconButton label={t.search} icon={<Search />} tip={false} onClick={onSearch} />}
          {bar && report}
          {story}
          {notifications}
          {assistant}
          {start && (
            // Made anew when a bar answers that the server had sent with the day in it: whoever fills a place in it is told of this one last.
            <div className="hd-smallbar-start" key={cornered && answered ? "answered" : "alone"}>
              {start}
            </div>
          )}
        </header>
      ) : nav === "top" ? (
        <header className="hd-topbar">
          <div className="hd-topbar-brand">{brand}</div>
          <nav aria-label={t.menu}>
            {items.map((n) => (
              <Link key={n.href} href={n.href} aria-current={n.current ? "page" : undefined}>
                {n.label}
                {n.count === null ? <b className="hd-count-wait" aria-hidden /> : !!n.count && <b>{n.count}</b>}
              </Link>
            ))}
          </nav>
          <div className="hd-end hd-row">
            {start && <div className="hd-row">{start}</div>}
            {onSearch && <IconButton label={t.search} icon={<Search />} onClick={onSearch} />}
            {report}
            {story}
            {notifications}
            {assistant}
            {foot}
          </div>
        </header>
      ) : (
        <header className="hd-side" data-narrow={narrow || undefined}>
          <div className="hd-side-top">
            {narrow ? (
              (mark ?? brand)
            ) : (
              <>
                <span className="hd-grow">{brand}</span>
                <IconButton label={t.narrow} icon={<Close />} onClick={() => setNarrow(true)} />
              </>
            )}
          </div>
          <nav className="hd-side-list" aria-label={t.menu}>
            {list(false, narrow)}
          </nav>
          <div className="hd-side-foot">
            {foot}
            {narrow && !fixed && <IconButton label={t.wide} icon={<Open />} onClick={() => setNarrow(false)} />}
          </div>
        </header>
      )}
      <div className="hd-work">
        {bared && (
          <section className="hd-workbar" aria-label={t.topBar}>
            {start && <div className="hd-workbar-start">{start}</div>}
            <div className="hd-workbar-end">
              {onSearch && (
                <Button
                  className="hd-workbar-search"
                  icon={<Search />}
                  onClick={onSearch}
                  aria-keyshortcuts="Control+K"
                >
                  <span className="hd-grow hd-clip">{searchWords ?? t.search}</span>
                  <kbd>Ctrl K</kbd>
                </Button>
              )}
              {report}
              {story}
              {notifications}
              {assistant}
            </div>
          </section>
        )}
        <main id="hd-main" className="hd-main" tabIndex={-1} ref={mainBox}>
          {corner && (
            <div
              className="hd-corner"
              data-alone={(asked && !answered) || undefined}
              role="group"
              aria-label={t.topBar}
              ref={cornerBox}
            >
              {start && !inPage && <div className="hd-row">{start}</div>}
              {onSearch && (
                <IconButton label={t.search} icon={<Search />} onClick={onSearch} aria-keyshortcuts="Control+K" />
              )}
              {report}
              {story}
              {assistant}
              {notifications}
            </div>
          )}
          <Corner.Provider value={room}>{children}</Corner.Provider>
          {beside && (
            <EdgeGrip
              label={t.assistantWidth}
              least={320}
              leaves={648}
              usual={400}
              size={panelSize}
              onPull={setPulled}
              onKeep={keepPanel}
            />
          )}
        </main>
      </div>
      {panel}
      {bar && (
        <nav className="hd-bottom" aria-label={t.menu} ref={bottom}>
          {items.slice(0, 5).map((n) => (
            <Link key={n.href} href={n.href} aria-current={n.current ? "page" : undefined}>
              {n.icon}
              <span>{n.label}</span>
              {!!n.count && <b className="hd-count">{n.count}</b>}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

/** What stands at the top of a page: a line about it and its actions. The page's name is only heard, because the menu already shows which page is open; with `named` it is drawn too. */
export function PageHead({
  title,
  named,
  sub,
  actions,
  path,
}: {
  title: ReactNode;
  /** Draw the name. For a record (an order, a machine) and for a page the menu does not show. */
  named?: boolean;
  sub?: ReactNode;
  actions?: ReactNode;
  path?: Crumb[];
}) {
  if (!named && !sub && !actions && !path) return <h1 className="hd-sr">{title}</h1>;
  return (
    <header className="hd-pagehead">
      {path && <Breadcrumbs path={path} />}
      <div className="hd-pagehead-row">
        <div className="hd-grow">
          <h1 className={named ? undefined : "hd-sr"}>{title}</h1>
          {sub && <p className={named ? "hd-muted" : "hd-soft"}>{sub}</p>}
        </div>
        {actions && <div className="hd-row">{actions}</div>}
      </div>
    </header>
  );
}

export interface PageBarProps {
  /** Names the bar for a screen reader, such as "Orders: views and filters". */
  label: string;
  /** The views of this page, first: `Tabs` or a `Segmented`. A view never repeats the page's name. */
  views?: ReactNode;
  /** What narrows the rows, in this order: the line or the day, the search, then the filters. On a narrow screen they wait behind one button. */
  filters?: ReactNode;
  /** How many filters are on. That button says it. */
  on?: number;
  /** At the far end, the main action last. */
  actions?: ReactNode;
  /** A bar inside the page, over one section or one list of it, and not the page's own: the day of the data (`start` of `AppShell`) stays at the head of the page. */
  inside?: boolean;
}
/** The one bar above a page's work: its views, then what narrows the rows, then its actions, always in that order and from the same edge. */
export function PageBar({ label, views, filters, on = 0, actions, inside }: PageBarProps) {
  const { t } = useHadi(),
    small = useMedia("(max-width: 900px)"),
    frame = useContext(Corner),
    corner = inside ? null : frame,
    take = corner?.take,
    drawnByServer = useDrawnByServer(),
    // What the server sent is first drawn as it was sent, also when the frame shows the day elsewhere by now. Then the frame is told, and it has one place again.
    day = corner && (corner.inPage || (drawnByServer && !corner.answered)) && corner.start;
  useLayoutEffect(() => {
    take?.(1);
    return () => take?.(-1);
  }, [take]);
  return (
    <div className="hd-pagebar" data-inside={inside || undefined} role="group" aria-label={label}>
      {(views || day) && (
        <div className="hd-pagebar-views">
          {day && <Fragment key={corner?.inPage ? "own" : "sent"}>{day}</Fragment>}
          {views}
        </div>
      )}
      {filters &&
        (small ? (
          <Popover
            label={t.filters}
            trigger={
              <Button icon={<SlidersHorizontal />}>
                {t.filters}
                {on > 0 && <b className="hd-pagebar-on">{on}</b>}
              </Button>
            }
          >
            <div className="hd-pagebar-sheet">{filters}</div>
          </Popover>
        ) : (
          <div className="hd-pagebar-narrow">{filters}</div>
        ))}
      {actions && <div className="hd-pagebar-actions">{actions}</div>}
    </div>
  );
}
export interface Crumb {
  label: string;
  href?: string;
}
/** Where a record stands. Only for depth of three or more; a phone shows the way back one step. */
export function Breadcrumbs({ path }: { path: Crumb[] }) {
  const { t, dir } = useHadi();
  const On = dir === "rtl" ? ChevronLeft : ChevronRight;
  return (
    <nav className="hd-crumbs" aria-label={t.path}>
      <ol>
        {path.map((c, i) => (
          <li key={c.label}>
            {i > 0 && <On aria-hidden />}
            {c.href && i < path.length - 1 ? (
              <Link href={c.href}>{c.label}</Link>
            ) : (
              <span aria-current={i === path.length - 1 ? "page" : undefined}>{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export interface Tab {
  value: string;
  label: string;
  /** How many there are. With `look="filled"` it is not drawn: there a figure means that work waits. */
  count?: number;
  /** A sign before the name, from `lucide-react` or a `Sign`. */
  icon?: ReactNode;
  /** What waits for somebody there: 11, or in words "11 to answer". In the colour of what waits; 0 draws nothing. */
  waits?: number | string;
  href?: string;
}
/** How much of the tab beside the open one is brought in view with it. */
const NEXT = 28;
/** Pages of one menu entry, or views of one thing. With `href` they are links, without it arrow keys move between them. */
export function Tabs({
  tabs,
  value,
  onChange,
  label,
  look = "line",
}: {
  tabs: Tab[];
  value: string;
  onChange?: (value: string) => void;
  label: string;
  /** `filled`: the open one is a filled button on a quiet track, for the views of a whole page. At most one row of them on a page. */
  look?: "line" | "filled";
}) {
  const { dir, format } = useHadi();
  const linked = tabs.some((t) => t.href),
    row = useRef<HTMLElement>(null),
    list = JSON.stringify(tabs.map((t) => t.value));
  // The open one stays in sight: when it is opened from elsewhere, when tabs come or go, and when the row gets another width.
  // Only the row is scrolled, never the page. Whoever scrolls it by hand is left where they are.
  useLayoutEffect(() => {
    const el = row.current,
      open = el?.querySelector<HTMLElement>('[aria-selected="true"],[aria-current]');
    if (!el || !open) return;
    let was = "";
    const show = () => {
      const now = `${el.clientWidth} ${open.offsetWidth}`;
      if (now === was) return;
      was = now;
      const [a, b] = [el.getBoundingClientRect(), open.getBoundingClientRect()],
        // A bit of the next one shows that there is more.
        rest = Math.max(0, Math.min(NEXT, (a.width - b.width) / 2)),
        before = b.left - rest - a.left,
        after = b.right + rest - a.right;
      if (before >= 0 && after <= 0) return;
      // The next tab may lie under the hand now.
      movedUnder(true);
      el.scrollBy?.({ left: before < 0 ? before : after, behavior: "instant" });
    };
    show();
    if (typeof ResizeObserver === "undefined") return;
    const see = new ResizeObserver(show);
    see.observe(el);
    see.observe(open);
    return () => see.disconnect();
  }, [value, linked, list]);
  const body = (t: Tab) => (
    <>
      {t.icon}
      {t.label}
      {look === "line" && t.count !== undefined && <b>{t.count}</b>}
      {/* A database may hand a count over as text. The space is for who hears it: "Papers 2 missing". */}
      {!!t.waits && Number(t.waits) !== 0 && (
        <>
          {" "}
          <b data-waits>{Number.isNaN(Number(t.waits)) ? t.waits : format.number(t.waits)}</b>
        </>
      )}
    </>
  );
  if (linked)
    return (
      <nav ref={row} className="hd-tabs" data-look={look} aria-label={label}>
        {tabs.map((t) => (
          <Link key={t.value} href={t.href ?? "#"} aria-current={t.value === value ? "page" : undefined}>
            {body(t)}
          </Link>
        ))}
      </nav>
    );
  return (
    <div
      ref={row as RefObject<HTMLDivElement | null>}
      className="hd-tabs"
      data-look={look}
      role="tablist"
      aria-label={label}
      onKeyDown={(e) => arrows(e, dir, "tab")}
    >
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={t.value === value}
          tabIndex={t.value === value ? 0 : -1}
          onClick={() => onChange?.(t.value)}
        >
          {body(t)}
        </button>
      ))}
    </div>
  );
}
function arrows(e: KeyboardEvent<HTMLElement>, dir: string, role: string) {
  const f = dir === "rtl" ? -1 : 1,
    step = { ArrowRight: f, ArrowLeft: -f }[e.key];
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>(`[role="${role}"]:not([disabled])`)],
    at = all.indexOf(document.activeElement as HTMLElement);
  const to =
    step !== undefined
      ? all[(at + step + all.length) % all.length]
      : e.key === "Home"
        ? all[0]
        : e.key === "End"
          ? all.at(-1)
          : undefined;
  if (to) {
    e.preventDefault();
    to.focus();
    to.click();
  }
}
/** Two to four choices that change what the page shows, all in view. */
export function Segmented({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: string; label: string; icon?: ReactNode }[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const { dir } = useHadi(),
    box = useRef<HTMLDivElement>(null);
  // In one line as long as each choice can be seen whole. Only then in more, so that none is cut off at the end.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    // It measures from one line each time, so its own turn into more changes nothing the next time.
    const fit = () => {
      el.removeAttribute("data-lines");
      const { left, right } = el.getBoundingClientRect();
      el.toggleAttribute(
        "data-lines",
        [...el.children].some((c) => {
          const at = c.getBoundingClientRect();
          return at.left < left - 1 || at.right > right + 1;
        }),
      );
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    // In the next frame: its own height changes with it, and the browser reports what changes while it is being told.
    let soon = 0;
    const see = new ResizeObserver(() => {
      cancelAnimationFrame(soon);
      soon = requestAnimationFrame(fit);
    });
    see.observe(el);
    if (el.parentElement) see.observe(el.parentElement);
    return () => {
      cancelAnimationFrame(soon);
      see.disconnect();
    };
  }, [options]);
  return (
    <div
      ref={box}
      className="hd-segmented"
      role="radiogroup"
      aria-label={label}
      onKeyDown={(e) => arrows(e, dir, "radio")}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          onClick={() => onChange(o.value)}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
/** Counts that filter the table under them. They may overlap: say so under the table. */
export function CountFilter({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: string; label: string; count: number }[];
  value: string[];
  onChange: (value: string[]) => void;
  label: string;
}) {
  const { format } = useHadi();
  return (
    <div className="hd-tabs" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])}
          >
            <b>{format.number(o.count)}</b>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export interface Command {
  id: string;
  label: string;
  group: string;
  icon?: ReactNode;
  /** Other words people may type. */ words?: string;
  keys?: string;
  run: () => void;
}
export interface CommandPaletteProps {
  open: boolean;
  onOpen: (open: boolean) => void;
  commands: Command[];
  /** Records found on the server for what is typed. */ find?: (text: string) => Promise<Command[]>;
  /** Opens it. Set to null to leave the keys alone. */ shortcut?: string | null;
}
/** Search for pages, records and actions from anywhere. */
export function CommandPalette({ open, onOpen, commands, find, shortcut = "ctrl+k" }: CommandPaletteProps) {
  const { t, portal } = useHadi(),
    overPage = useOverPage(open);
  const [text, setText] = useState(""),
    [at, setAt] = useState(0),
    [found, setFound] = useState<Command[]>([]),
    [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null),
    ask = useRef(find);
  useEffect(() => {
    ask.current = find;
  });
  useShortcut(shortcut ?? "f24", () => onOpen(!open), shortcut !== null);
  useEffect(() => {
    if (open) {
      setText("");
      setAt(0);
      setFound([]);
    }
  }, [open]);
  useEffect(() => {
    const q = text.trim();
    if (!ask.current || q.length < 2) {
      setFound([]);
      setBusy(false);
      return;
    }
    let live = true;
    setBusy(true);
    const timer = setTimeout(
      () =>
        ask.current!(q)
          .then(
            (r) => live && setFound(r),
            () => live && setFound([]),
          )
          .finally(() => live && setBusy(false)),
      200,
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [text]);
  const shown = useMemo(() => {
    const q = fold(text.trim());
    const own = q
      ? commands.filter((c) => q.split(/\s+/).every((w) => fold(`${c.label} ${c.words ?? ""} ${c.group}`).includes(w)))
      : commands;
    const all = [...own, ...found];
    return [...new Set(all.map((c) => c.group))].flatMap((g) => all.filter((c) => c.group === g));
  }, [commands, found, text]);
  const go = (c?: Command) => {
    if (c) {
      onOpen(false);
      c.run();
    }
  };
  const key = (e: KeyboardEvent) => {
    const n = e.key === "ArrowDown" ? at + 1 : e.key === "ArrowUp" ? at - 1 : null;
    if (n !== null) {
      e.preventDefault();
      const to = (n + shown.length) % Math.max(1, shown.length);
      setAt(to);
      list.current?.querySelectorAll('[role="option"]')[to]?.scrollIntoView?.({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(shown[at]);
    }
  };
  return (
    <RD.Root open={open} onOpenChange={onOpen}>
      <RD.Portal container={portal}>
        <RD.Overlay className="hd-scrim" />
        <RD.Content className="hd-dialog hd-palette" aria-describedby={undefined} {...overPage}>
          <RD.Title className="hd-sr">{t.commands}</RD.Title>
          <div className="hd-palette-top">
            <Search aria-hidden />
            <input
              role="combobox"
              aria-expanded
              aria-controls="hd-palette-list"
              aria-activedescendant={shown[at] ? `hd-cmd-${at}` : undefined}
              aria-label={t.commands}
              placeholder={t.commands}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setAt(0);
              }}
              onKeyDown={key}
            />
            {busy && <span className="hd-spin" role="status" aria-label={t.loading} />}
          </div>
          <div
            ref={list}
            id="hd-palette-list"
            role="listbox"
            aria-label={t.commands}
            className="hd-options"
            tabIndex={-1}
          >
            {shown.map((c, i) => (
              <Fragment key={c.id}>
                {shown[i - 1]?.group !== c.group && (
                  <div className="hd-option-group" role="presentation">
                    {c.group}
                  </div>
                )}
                <div
                  id={`hd-cmd-${i}`}
                  role="option"
                  aria-selected={i === at}
                  data-at={i === at || undefined}
                  onPointerMove={() => i !== at && setAt(i)}
                  onClick={() => go(c)}
                >
                  {c.icon}
                  <span className="hd-grow">{c.label}</span>
                  {c.keys && <kbd>{c.keys}</kbd>}
                </div>
              </Fragment>
            ))}
            {shown.length === 0 && !busy && (
              <div className="hd-none hd-muted" role="presentation">
                {t.noResults}
              </div>
            )}
          </div>
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}

export interface Note {
  id: string;
  title: string;
  body?: string;
  when: string;
  read?: boolean;
  href?: string;
  onOpen?: () => void;
  /** Of a task: its day has passed. */
  late?: boolean;
}
/** Work given to a person: one that is due on no day has no `when`. */
export type Task = Omit<Note, "when"> & { when?: string };
/** What happened that this person should know, and over it what waits for them. The bell counts what is unread and the open tasks. */
export function Notifications({
  notes,
  tasks,
  onReadAll,
}: {
  notes: Note[];
  /** Work given to this person and not done. `when` is the day it is due, and is left out where there is none. A task stands here until it is done, read or not. */
  tasks?: Task[];
  onReadAll?: () => void;
}) {
  const { t, format } = useHadi();
  const unread = notes.filter((n) => !n.read).length,
    fresh = unread + (tasks?.length ?? 0);
  const line = (n: Task, close: () => void, task = false) => {
    const body = (
      <>
        <span className="hd-note-title">{n.title}</span>
        {n.body && <span>{n.body}</span>}
        {n.when && (
          <time className="hd-note" dateTime={n.when} data-tone={n.late ? "warning" : undefined}>
            {task ? format.date(n.when) : format.time(n.when)}
          </time>
        )}
      </>
    );
    const press = () => {
      n.onOpen?.();
      close();
    };
    return (
      <li key={n.id} data-new={(!task && !n.read) || undefined}>
        {n.href ? (
          <Link href={n.href} onClick={press}>
            {body}
          </Link>
        ) : (
          <button type="button" onClick={press}>
            {body}
          </button>
        )}
      </li>
    );
  };
  return (
    <Popover
      label={t.notifications}
      align="end"
      className="hd-notes"
      trigger={
        <button
          type="button"
          className="hd-btn hd-btn-quiet hd-btn-icon"
          aria-label={fresh ? `${t.notifications}: ${fresh}` : t.notifications}
        >
          <Bell />
          {fresh > 0 && <b className="hd-count">{fresh > 99 ? "99+" : fresh}</b>}
        </button>
      }
    >
      {(close) => (
        <>
          <div className="hd-notes-head">
            <strong>{t.notifications}</strong>
            {unread > 0 && onReadAll && (
              <Button variant="quiet" onClick={onReadAll}>
                {t.allRead}
              </Button>
            )}
          </div>
          {tasks && tasks.length > 0 && (
            <>
              <h3 className="hd-notes-part">
                {t.forYou} <b>{format.number(tasks.length)}</b>
              </h3>
              <ul>{tasks.map((n) => line(n, close, true))}</ul>
              {notes.length > 0 && <h3 className="hd-notes-part">{t.whatHappened}</h3>}
            </>
          )}
          {notes.length > 0 ? (
            <ul>{notes.map((n) => line(n, close))}</ul>
          ) : (
            !tasks?.length && <p className="hd-none hd-muted">{t.noNotifications}</p>
          )}
        </>
      )}
    </Popover>
  );
}
/** The frame narrows its entries by what a person may open: pass only those. */
export const allowed = <T extends { need?: string }>(items: T[], may: readonly string[]) =>
  items.filter((i) => !i.need || may.includes(i.need));
export { cx };
