import * as Ctx from "@radix-ui/react-context-menu";
import * as RD from "@radix-ui/react-dialog";
import * as Drop from "@radix-ui/react-dropdown-menu";
import * as Pop from "@radix-ui/react-popover";
import * as Tip from "@radix-ui/react-tooltip";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import {
  Fragment,
  type CSSProperties,
  type KeyboardEvent as Keys,
  type MouseEvent,
  type PointerEvent as Pointer,
  type ReactElement,
  type ReactNode,
  type RefObject,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  cx,
  focusPath,
  giveBack,
  givingBack,
  keepPath,
  useMedia,
  useOverPage,
  useStored,
  useSwap,
} from "../foundation/hooks";
import { goesWith, movedUnder } from "../foundation/press";
import { Link, useHadi } from "../foundation/provider";
import { Button, IconButton } from "./button";
import { isHidden, liesOver, showOver } from "./whole";

/** Words shown on hover and focus. Never the only place something is said. */
export function Tooltip({
  words,
  side,
  children,
}: {
  words: ReactNode;
  /** `end` stands beside it, for signs one under the other. Default: over it. */
  side?: "end";
  children: ReactElement;
}) {
  const { portal, dir } = useHadi();
  return (
    <Tip.Root>
      <Tip.Trigger asChild onFocus={(e) => givingBack.now && e.preventDefault()}>
        {children}
      </Tip.Trigger>
      <Tip.Portal container={portal}>
        <Tip.Content
          className="hd-tip"
          side={side && (dir === "rtl" ? "left" : "right")}
          sideOffset={6}
          collisionPadding={8}
        >
          {words}
        </Tip.Content>
      </Tip.Portal>
    </Tip.Root>
  );
}

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  /** Asks the question, or names the form. */
  title: string;
  /** One sentence: what will change. */
  children?: ReactNode;
  /** Buttons, the safe one first. */
  actions?: ReactNode;
  /** There is typed text: closing asks first. A window that goes from one record to another while it is open needs a `key` for each, or the answer about one is taken for the next. */
  dirty?: boolean;
  wide?: boolean;
  /** `drawer` comes in from the end edge, for a phone menu or a long form. */
  kind?: "dialog" | "drawer" | "alert";
}

/** Stops the person for one decision or a short form. Focus goes in, stays in and comes back. */
export function Dialog({ open, onClose, title, children, actions, dirty, wide, kind = "dialog" }: DialogProps) {
  const { portal, t } = useHadi(),
    overPage = useOverPage(open);
  const [asking, setAsking] = useState(false);
  // Asked about what stood here then: with another name it is another form.
  useEffect(() => setAsking(false), [open, title]);
  // The question's row comes and goes at the foot, and the form moves with it: a second press would fall on a button or a box of the form.
  const leave = () => {
    if (!dirty) return onClose();
    movedUnder();
    setAsking(true);
  };
  // The question and the window's own buttons stand in one place: a double press on "Keep editing" is not one on "Cancel" too.
  const swap = useSwap(),
    late = (e: MouseEvent) => {
      if (!swap.late(e)) return;
      e.preventDefault();
      e.stopPropagation();
    };
  return (
    <RD.Root open={open} onOpenChange={(o) => !o && leave()}>
      <RD.Portal container={portal}>
        <RD.Overlay className="hd-scrim" />
        <RD.Content
          role={kind === "alert" ? "alertdialog" : "dialog"}
          className={cx(kind === "drawer" ? "hd-drawer" : "hd-dialog", wide && "hd-wide")}
          aria-describedby={undefined}
          {...overPage}
          // The dialog hears the key before what stands in it does: a cell being written in, a search with words.
          onEscapeKeyDown={(e) => (e.target as Element | null)?.closest?.("[data-escape]") && e.preventDefault()}
          onOpenAutoFocus={(e) => {
            const safe = (e.currentTarget as HTMLElement).querySelector<HTMLElement>("[data-autofocus]");
            if (safe) {
              e.preventDefault();
              safe.focus();
            }
          }}
        >
          <div className="hd-dialog-head">
            <RD.Title className="hd-title-2">{title}</RD.Title>
            <IconButton label={t.close} icon={<X />} tip={false} onClick={leave} />
          </div>
          <div className="hd-dialog-body">
            {/* What is picked in a window takes nothing from the panel under it. */}
            <Leaving.Provider value={null}>{children}</Leaving.Provider>
          </div>
          {/* Two keys, two rows of buttons: else "Keep editing" would become the window's own button under the press, and send its form. */}
          {asking ? (
            <div key="asked" className="hd-actions">
              <span className="hd-grow" role="alert">
                {t.unsaved}
              </span>
              <Button
                autoFocus
                onClick={(e) => {
                  swap.now(e);
                  setAsking(false);
                }}
              >
                {t.keep}
              </Button>
              <Button variant="danger" onClick={(e) => e.detail < 2 && onClose()}>
                {t.discard}
              </Button>
            </div>
          ) : (
            actions && (
              <div key="own" className="hd-actions" onClickCapture={late}>
                {actions}
              </div>
            )
          )}
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}

export interface ConfirmOptions {
  title: string;
  body?: ReactNode;
  /** Names the result, such as "Close order 1042". */ confirm: string;
  cancel?: string;
  danger?: boolean;
}
/** Asks before something that cannot be undone. `const [confirm, dialog] = useConfirm()`; put `dialog` in the page. */
export function useConfirm(): [(o: ConfirmOptions) => Promise<boolean>, ReactNode] {
  const { t } = useHadi();
  const [ask, setAsk] = useState<(ConfirmOptions & { n: number; done: (yes: boolean) => void }) | null>(null),
    [open, setOpen] = useState(false),
    waits = useRef<(yes: boolean) => void>(undefined);
  const confirm = useCallback(
    (o: ConfirmOptions) =>
      new Promise<boolean>((done) => {
        // A question that another one takes the place of was not agreed to. Nobody waits for it for ever.
        waits.current?.(false);
        waits.current = done;
        setAsk((last) => ({ ...o, done, n: (last?.n ?? 0) + 1 }));
        setOpen(true);
      }),
    [],
  );
  const answer = (yes: boolean) => {
    ask?.done(yes);
    setOpen(false);
  };
  return [
    confirm,
    ask && (
      <Dialog
        open={open}
        kind="alert"
        title={ask.title}
        onClose={() => answer(false)}
        actions={
          // Each question has buttons of its own and starts on the safe one, a second one right after the first too. What is left of a double press on the first does not answer it.
          <Fragment key={ask.n}>
            <Button data-autofocus autoFocus onClick={() => answer(false)}>
              {ask.cancel ?? t.cancel}
            </Button>
            <Button variant={ask.danger ? "danger" : "main"} onClick={(e) => e.detail < 2 && answer(true)}>
              {ask.confirm}
            </Button>
          </Fragment>
        }
      >
        {ask.body}
      </Dialog>
    ),
  ];
}

export interface PopoverProps {
  trigger: ReactElement;
  children: ReactNode | ((close: () => void) => ReactNode);
  label: string;
  align?: "start" | "center" | "end";
  side?: "bottom" | "top" | "left" | "right";
  className?: string;
  /** A mouse resting on it shows the panel too, and a press keeps it open. For words that explain, never for controls. */
  hover?: boolean;
  /** What the panel hangs under when that is not the trigger. With `hover`, resting on it shows the panel, and a press on it keeps its own action. When the trigger stands inside it, pass a function: it is given the trigger and returns the element. */
  anchor?: ReactElement | ((trigger: ReactElement) => ReactElement);
}
/** A small panel off a button. A press outside or Escape closes it. */
export function Popover({
  trigger,
  children,
  label,
  align = "start",
  side = "bottom",
  className,
  hover,
  anchor,
}: PopoverProps) {
  const { portal } = useHadi();
  const [open, setOpen] = useState(false),
    kept = useRef(false),
    back = useRef(false),
    wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(wait.current), []);
  const soon = (to: boolean, ms: number) => {
    clearTimeout(wait.current);
    wait.current = setTimeout(() => {
      if (to) setOpen(true);
      else if (!kept.current) {
        back.current = false;
        setOpen(false);
      }
    }, ms);
  };
  const change = (o: boolean) => {
    clearTimeout(wait.current);
    back.current = kept.current;
    kept.current = o;
    setOpen(o);
  };
  const rest = hover
    ? {
        onPointerEnter: (e: Pointer) => {
          if (e.pointerType !== "touch") soon(true, 250);
        },
        onPointerLeave: (e: Pointer) => {
          if (e.pointerType !== "touch") soon(false, 200);
        },
      }
    : {};
  const stay = hover
    ? {
        ...rest,
        onPointerEnter: () => clearTimeout(wait.current),
        onOpenAutoFocus: (e: Event) => {
          if (!kept.current) e.preventDefault();
        },
        onCloseAutoFocus: (e: Event) => {
          if (!back.current) e.preventDefault();
        },
      }
    : {};
  const press = (over: object = {}) => (
    <Pop.Trigger
      asChild
      {...over}
      onClick={
        hover
          ? (e) => {
              if (open && !kept.current) {
                e.preventDefault();
                kept.current = true;
              }
            }
          : undefined
      }
    >
      {trigger}
    </Pop.Trigger>
  );
  return (
    <Pop.Root open={open} onOpenChange={change}>
      {typeof anchor === "function" ? (
        <Pop.Anchor asChild {...rest}>
          {anchor(press())}
        </Pop.Anchor>
      ) : (
        <>
          {anchor && (
            <Pop.Anchor asChild {...rest}>
              {anchor}
            </Pop.Anchor>
          )}
          {press(rest)}
        </>
      )}
      <Pop.Portal container={portal}>
        <Pop.Content
          className={cx("hd-float", className)}
          align={align}
          side={side}
          sideOffset={6}
          collisionPadding={8}
          aria-label={label}
          {...stay}
        >
          {typeof children === "function" ? children(() => change(false)) : children}
        </Pop.Content>
      </Pop.Portal>
    </Pop.Root>
  );
}

export type MenuEntry =
  | {
      label: string;
      onSelect: () => void;
      icon?: ReactNode;
      danger?: boolean;
      disabled?: boolean;
      /** Shown at the end, such as "Ctrl+C". */ keys?: string;
    }
  | "line";
const entries = (
  items: MenuEntry[],
  Item: typeof Drop.Item | typeof Ctx.Item,
  Line: typeof Drop.Separator | typeof Ctx.Separator,
) =>
  items.map((m, i) =>
    m === "line" ? (
      <Line key={i} className="hd-menu-line" />
    ) : (
      <Item
        key={m.label}
        className={cx("hd-menu-item", m.danger && "hd-danger")}
        disabled={m.disabled}
        onSelect={() => m.onSelect()}
      >
        {m.icon}
        <span className="hd-grow">{m.label}</span>
        {m.keys && <kbd>{m.keys}</kbd>}
      </Item>
    ),
  );

/** A list of actions off a button. Arrow keys and first letters move in it. */
export function Menu({
  trigger,
  items,
  align = "end",
}: {
  trigger: ReactElement;
  items: MenuEntry[];
  align?: "start" | "end";
}) {
  const { portal } = useHadi();
  const beside = useRef(false);
  return (
    <Drop.Root modal={false} onOpenChange={(on) => void (on && (beside.current = false))}>
      <Drop.Trigger asChild>{trigger}</Drop.Trigger>
      <Drop.Portal container={portal}>
        <Drop.Content
          className="hd-float hd-menu"
          align={align}
          sideOffset={4}
          collisionPadding={8}
          onInteractOutside={() => void (beside.current = true)}
          onCloseAutoFocus={(e) => {
            const button = document.getElementById((e.target as Element).getAttribute("aria-labelledby") ?? "");
            // Who pressed beside the menu is done with it. Something opened by one of its lines has the focus by now.
            if (beside.current || !button || (document.activeElement && document.activeElement !== document.body))
              return;
            e.preventDefault();
            giveBack(button);
          }}
        >
          {entries(items, Drop.Item, Drop.Separator)}
        </Drop.Content>
      </Drop.Portal>
    </Drop.Root>
  );
}

/** The same list on a right click, or the keyboard's menu key. Every action must also exist somewhere visible. */
export function ContextMenu({ items, children }: { items: MenuEntry[]; children: ReactElement }) {
  const { portal } = useHadi();
  const from = useRef<HTMLElement[]>([]);
  return (
    <Ctx.Root modal={false}>
      <Ctx.Trigger
        asChild
        // A long press on glass opens it without the second of these, the menu key without the first.
        onPointerDown={(e) => void (from.current = focusPath(e.target as Element))}
        onContextMenu={(e) => void (from.current = focusPath(e.target as Element))}
      >
        {children}
      </Ctx.Trigger>
      <Ctx.Portal container={portal}>
        <Ctx.Content ref={(el) => keepPath(el, from.current)} className="hd-float hd-menu" collisionPadding={8}>
          {entries(items, Ctx.Item, Ctx.Separator)}
        </Ctx.Content>
      </Ctx.Portal>
    </Ctx.Root>
  );
}

export interface SidePanelProps {
  title: ReactNode;
  sub?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
  /** Change it when another row is opened, so the focus moves to the new title, and with `dirty` an answer about one row does not close the next. */ panelKey?: string;
  /** Leaves the focus where it is, for a panel that is there from the start. */ quiet?: boolean;
  /** From the open row to the one before and the one after it, without going back to the list. `keys` are those of the list in its order: `onShown` of `DataTable` gives them. The table brings the row into view by its `openKey`. */
  steps?: { keys: string[]; now: string; onGo: (key: string) => void };
  /** Opens the same thing as a page of its own: the address of that page. It is a link, so it can be sent, opened in another tab, and the browser's Back comes back here. */
  full?: string;
  /** What was open in this panel before, when one thing in it led to another. `to` names it. Left out, there is nothing to go back to. */
  back?: { to: string; onBack: () => void };
  /** The rest is still on its way: the title and whatever is known already stand, with quiet lines under them. */ waiting?: boolean;
  /** There is typed text: closing, going on to another row, by its arrows or by a press in the `DataTable` beside it, going back and opening the page all ask first. What the application opens in the panel by itself asks through `useLeave`. */ dirty?: boolean;
}
/** The row that was stepped to last, and which way: the panel of the next row may be another one, and its button takes the focus. */
let stepped: {
  key: string;
  by: 1 | -1;
  when: number;
  /** The rows passed on the way, which may be drawn yet: the next press goes on from `key`. */ via: string[];
} | null = null;
type Leave = (go: () => void) => void;
/** A panel, or a frame in a panel, as what stands round it knows it. */
interface Known {
  /** Its question, for the typed words of all that `whose` finds. `near`: it is what was pressed, or stands right beside it. */ ask: (
    go: () => void,
    whose: Whose,
    near: boolean,
  ) => void;
  title: ReactNode;
  /** Something typed waits in it now. */ dirty: boolean;
  now?: string;
  /** The panels that stand in it. */ inner: Panels;
}
type One = RefObject<Known | null>;
type Panels = Set<One>;
type Whose = () => One[];
interface LeavingFrom {
  from: "list" | "panel";
  /** All that stand there: one may be kept, hidden, behind another. */ panels: Panels;
  /** The panel that this is the inside of. */ self?: One;
  /** The one round it, for a list whose own frame has no panel open. */ outer?: LeavingFrom | null;
}
/** The open panel's own question before typed words are lost, for what takes its place: a row pressed in the list beside it, or a part pressed in it. */
const Leaving = createContext<LeavingFrom | null>(null);
/** Every panel on the page, for a press that takes the whole page away. */
const onPage: Panels = new Set();
/** Those of them, and of what stands in them, in which something typed waits. */
const typedIn = (panels: Iterable<One>, only: (one: Known) => boolean = () => true): One[] =>
  [...panels].flatMap((at) => {
    const one = at.current;
    return one && only(one) ? [...(one.dirty ? [at] : []), ...typedIn(one.inner)] : [];
  });
const askOf = (at: LeavingFrom | null): Leave | null => {
  if (!at) return null;
  const { self } = at;
  // A list whose own frame has no panel open stands beside the one round it.
  if (!at.panels.size && at.from === "list" && at.outer?.from === "list") return askOf(at.outer);
  const whose = () => typedIn(self ? [self] : at.panels),
    first = whose()[0];
  return first ? (go) => first.current?.ask(go, whose, first === self || (!self && at.panels.has(first))) : null;
};
/** What stands in the panel that a frame lies in, also where it lies in the list of another frame there. */
const panelRound = (at: LeavingFrom | null | undefined): Panels | null =>
  at ? (at.from === "panel" ? at.panels : panelRound(at.outer)) : null;
/** For a control that opens something else in the `SidePanel`, in the panel itself or in the list beside it: `leave(() => setPart(id))`. With `dirty` the panel asks first, without it `go` runs at once. */
export function useLeave(): Leave {
  const at = useContext(Leaving);
  return (go) => {
    const ask = askOf(at);
    if (ask) ask(go);
    else go();
  };
}
/** The same for a table, which asks only from beside the panel: one that stands in it may open something else than the panel. */
export function useOpenBeside(): Leave {
  const at = useContext(Leaving),
    leave = useLeave();
  return (go) => (at?.from === "list" ? leave(go) : go());
}
/** What can be pressed in a panel, in its order. */
const pressable = (body: HTMLElement | null) => [
  ...(body?.querySelectorAll<HTMLElement>("a[href],button,[role=button],[tabindex='0']") ?? []),
];
/** Keys with Alt belong to these. */
const TYPED =
  "textarea,select,[role=combobox],[role=slider],[role=separator],[role=listbox],input:not([type=checkbox],[type=button],[type=submit])";
/** Quiet lines where the rest will stand. */
const Waiting = ({ label }: { label: string }) => (
  <div className="hd-loading" role="status">
    <span className="hd-sr">{label}</span>
    {[88, 64, 80, 58].map((w) => (
      <i key={w} style={{ inlineSize: `${w}%` }} aria-hidden />
    ))}
  </div>
);
/** The details of a row beside the list, which stays usable. Under 900px it takes the page. Put it in `Beside`. */
export function SidePanel({
  title,
  sub,
  onClose,
  children,
  actions,
  panelKey,
  quiet,
  steps,
  full,
  back,
  waiting,
  dirty,
}: SidePanelProps) {
  const { t, format, dir } = useHadi();
  const [confirm, question] = useConfirm();
  const shown = steps?.now ?? panelKey,
    latest = useRef({ shown, keys: steps?.keys });
  useLayoutEffect(() => {
    latest.current = { shown, keys: steps?.keys };
  });
  /** One question for all of them. It says whose words they are, but for its own, which are in sight. */
  const ask = async (go: () => void, whose: Whose, near: boolean) => {
    const were = whose().map((at) => ({ at, now: at.current?.now, title: at.current?.title })),
      plain = near && were.length === 1 && were[0]!.at === own && !isHidden(panel.current),
      yes = await confirm({
        title: t.unsaved,
        body: plain
          ? undefined
          : were.map(({ title }, i) => (
              <div key={i}>
                <bdi>{title}</bdi>
              </div>
            )),
        confirm: t.discard,
        cancel: t.keep,
        danger: true,
      });
    // Another record may have come in meanwhile, here or there: what was typed in that was not asked about.
    const same = (at: One) => were.some((was) => was.at === at && was.now === at.current?.now);
    if (yes && latest.current.shown === shown && whose().every(same)) go();
  };
  const panel = useRef<HTMLElement>(null),
    around = useContext(Leaving),
    beside = around?.from === "panel" ? around.panels : null,
    own = useRef<Known | null>(null),
    [inner] = useState<Panels>(() => new Set()),
    [inside] = useState(() => ({ from: "panel" as const, self: own, panels: inner }));
  /** Asks before typed words go with it: its own, those of a panel in it, and what `others` finds. */
  const leave = (go: () => void, others: Whose = () => []) => {
    const whose = () => [...new Set([...typedIn([own]), ...others()])];
    if (whose().length) void ask(go, whose, true);
    else go();
  };
  // With a way back it stands before what it goes back to, and closing takes both away.
  const close0 = () => leave(onClose, () => (back && beside ? typedIn(beside) : []));
  useLayoutEffect(() => {
    own.current = { ask: (...of) => void ask(...of), title, dirty: !!dirty, now: shown, inner };
  });
  useLayoutEffect(() => {
    onPage.add(own);
    return () => void onPage.delete(own);
  }, []);
  useLayoutEffect(() => {
    beside?.add(own);
    return () => void beside?.delete(own);
  }, [beside]);
  const asked = useRef(false);
  /** The link of the page. In this tab what was typed is asked about first, and then the same link is pressed again, so that the router has it. */
  const enlarge = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    // The second press of a double one, while the page is on its way.
    if (e.detail > 1) return e.preventDefault();
    if (asked.current || !typedIn(onPage).length) return;
    e.preventDefault();
    const link = e.currentTarget;
    leave(
      () => {
        asked.current = true;
        link.click();
        asked.current = false;
      },
      () => typedIn(onPage),
    );
  };
  const place = steps ? steps.keys.indexOf(steps.now) : -1,
    goes = useRef<HTMLDivElement>(null),
    nowKey = useRef<string | null>(null);
  const step = (by: 1 | -1) => {
    if (!steps) return;
    // Whoever presses fast is further than what is drawn.
    const going = stepped && Date.now() - stepped.when < 1500 && stepped.via.includes(steps.now) ? stepped : null,
      from = going ? steps.keys.indexOf(going.key) : place,
      key = steps.keys[(from < 0 ? place : from) + by];
    if (key === undefined) return;
    const on = () => {
      // It may have left the list while the question stood: then on to the one that is there now.
      const keys = latest.current.keys ?? [],
        here = keys.indexOf(steps.now),
        to = keys.includes(key) ? key : here < 0 ? undefined : keys[here + by];
      if (to === undefined) return;
      stepped = {
        key: to,
        by,
        when: Date.now(),
        via: [...(going?.via ?? []), steps.now, ...(going ? [going.key] : [])],
      };
      const since = Date.now();
      steps.onGo(to);
      // The browser's own question (`confirm`) holds everything while it stands, and tells nobody of its answer.
      if (stepped?.key === to && Date.now() - since > 300) stepped = { ...stepped, via: [] };
    };
    // One kept behind it goes on too, where both step over the same rows.
    leave(on, () => (beside ? typedIn(beside, (one) => one.now !== undefined && steps.keys.includes(one.now)) : []));
  };
  const id = useId(),
    head = useRef<HTMLHeadingElement>(null),
    body = useRef<HTMLDivElement>(null),
    /** How far each thing that was open here had been read, and what was pressed in it, for `back`. */
    left = useRef(new Map<string, { top: number; on?: { at: number; says: string | null } }>()),
    goesBack = useRef(0),
    pressedIn = useRef(0),
    drawn = useRef(panelKey),
    close = useRef(onClose),
    go = useRef<(by: 1 | -1) => boolean>(() => false),
    before = useRef<HTMLElement[]>([]),
    small = useMedia("(max-width: 900px)");
  useEffect(() => {
    close.current = close0;
    go.current = (by) => {
      if (place < 0) return false;
      step(by);
      return true;
    };
    if (steps) nowKey.current = steps.now;
  });
  useLayoutEffect(() => {
    const was = drawn.current;
    drawn.current = panelKey;
    if (was === panelKey || !body.current) return;
    // From row to row the eye stays on the same drawing. A new thing is read from its top, and one that was left from where it was.
    if (stepped && stepped.key === steps?.now && Date.now() - stepped.when < 1500) return;
    const old = Date.now() - goesBack.current < 1500 ? left.current.get(panelKey ?? "") : undefined;
    body.current.scrollTop = old?.top ?? 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- when another thing opens
  }, [panelKey]);
  // Before the title takes the focus.
  useLayoutEffect(() => showOver(panel.current), []);
  // Beside a list longer than the window it is as high as what is left of the window under its top, and reads in itself.
  useLayoutEffect(() => {
    const el = panel.current,
      beside = el?.parentElement;
    if (!el || small || !beside?.matches(".hd-beside")) return;
    let next = 0,
      was = "",
      mid = "",
      sized = true,
      area: HTMLElement | null = null,
      bar: HTMLElement | null = null,
      tall = 0,
      follows = false;
    const inner = body.current,
      // What it scrolls in: an area of the application's own, the panel it lies in, or the page, where the bar on top covers a part.
      measure = () => {
        area = beside.parentElement;
        while (area && area !== document.body && !/auto|scroll|hidden/.test(getComputedStyle(area).overflowY))
          area = area.parentElement;
        if (area === document.body) area = null;
        if (!area) return;
        // How high the area can get, asked with a panel of twice the window. One that follows it, such as a card, is no limit, and nothing stays in place in it.
        const read = inner?.scrollTop ?? 0;
        el.style.minBlockSize = `${window.innerHeight * 2}px`;
        tall = area.getBoundingClientRect().height;
        follows = tall > window.innerHeight * 2 - 2;
        el.style.minBlockSize = "";
        if (inner && inner.scrollTop !== read) inner.scrollTop = read;
      },
      place = () => {
        if (sized) measure();
        sized = false;
        // Asked each time: the shell changes its bar with the width of the window.
        const now = area
          ? null
          : (el.closest(".hd-shell")?.querySelector<HTMLElement>(".hd-workbar,.hd-smallbar") ?? null);
        if (now && now !== bar) see?.observe(now);
        bar = now;
        if (area) el.style.setProperty("--hd-beside-top", "0px");
        else if (bar) el.style.setProperty("--hd-beside-top", `${bar.offsetHeight}px`);
        // Without a bar of the shell the application may say it itself, for a head of its own.
        else el.style.removeProperty("--hd-beside-top");
        const top = area?.getBoundingClientRect().top ?? 0,
          first = top + (parseFloat(getComputedStyle(el).insetBlockStart) || 0),
          foot = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hd-bottom-size")) || 0,
          end = area ? Math.min(top + tall, window.innerHeight) : window.innerHeight - foot,
          room = Math.ceil(end - Math.max(first, el.getBoundingClientRect().top)),
          high = area && follows ? "none" : `${Math.max(Math.min(320, end - first), room)}px`;
        if (high !== was) el.style.setProperty("--hd-panel-room", high);
        was = high;
        // Whole in sight it keeps the wheel to itself. In a card, or with its head or foot out of sight, the page has to move for the rest of it.
        const seen = el.getBoundingClientRect();
        el.toggleAttribute(
          "data-stays",
          high !== "none" &&
            seen.top >= Math.max(first, 0) - 1 &&
            seen.bottom <= Math.min(end, window.innerHeight - foot) + 2,
        );
        // The grip of the edge stands at the middle of the panel, wherever that is beside a long list.
        const within = area ? area.clientTop + (parseFloat(getComputedStyle(area).paddingTop) || 0) : 0,
          at = `${Math.round(el.getBoundingClientRect().top - top - within + el.offsetHeight / 2)}px`;
        if (at !== mid && beside.querySelector(":scope>.hd-edge")) beside.style.setProperty("--hd-grip-at", at);
        mid = at;
      },
      soon = () => {
        cancelAnimationFrame(next);
        next = requestAnimationFrame(place);
      },
      again = () => {
        sized = true;
        soon();
      },
      see = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(again);
    place();
    // Whatever changes its place changes the size of one of these.
    for (let up: HTMLElement | null = el; up; up = up.parentElement) see?.observe(up);
    window.addEventListener("scroll", soon, { capture: true, passive: true });
    window.addEventListener("resize", again);
    return () => {
      cancelAnimationFrame(next);
      see?.disconnect();
      window.removeEventListener("scroll", soon, true);
      window.removeEventListener("resize", again);
      el.style.removeProperty("--hd-beside-top");
      el.style.removeProperty("--hd-panel-room");
      el.removeAttribute("data-stays");
      beside.style.removeProperty("--hd-grip-at");
    };
  }, [small]);
  useEffect(() => {
    return () => {
      requestAnimationFrame(() => {
        // After steps that is the row that was open last, not the one that was pressed first.
        const last = nowKey.current,
          row =
            last === null
              ? null
              : [...document.querySelectorAll<HTMLElement>("[data-key]")].find((el) => el.dataset.key === last),
          to = row?.querySelector<HTMLElement>(".hd-open,.hd-card-head .hd-btn") ?? before.current[0];
        if (to?.isConnected && (document.activeElement === document.body || !document.activeElement)) giveBack(to);
      });
    };
  }, []);
  useEffect(() => {
    // The row that was opened, now or in an open panel: the focus goes back to it. From a menu that is the button of the menu, and from a question asked in here the row as it was.
    const path = focusPath().filter(
      (el) => !panel.current?.contains(el) && !el.closest(".hd-dialog,.hd-drawer,.hd-float"),
    );
    if (path.length) before.current = path;
    // A question asked in here goes back to the title while the panel stands, and to the row when its answer closed the panel.
    keepPath(panel.current, [head.current!, ...before.current]);
    const by = stepped && stepped.key === nowKey.current && Date.now() - stepped.when < 1500 ? stepped.by : 0;
    if (by) {
      // At the end of the list the button that was pressed is off, and the other one has the focus.
      const [back, on] = goes.current?.querySelectorAll<HTMLButtonElement>("button") ?? [],
        [one, other] = by > 0 ? [on, back] : [back, on];
      (one?.disabled ? other : one)?.focus({ preventScroll: true });
      stepped = null;
    } else if (!quiet) {
      const on = Date.now() - goesBack.current < 1500 ? left.current.get(panelKey ?? "")?.on : undefined,
        was = on && pressable(body.current)[on.at];
      // Where the page scrolls in place of the panel, what was opened in the panel, or gone back to, is brought into sight. A row of the list leaves the page where it is.
      const el = body.current,
        still = !!el && el.scrollHeight > el.clientHeight + 1,
        far = !still && (goesBack.current > 0 || Date.now() - pressedIn.current < 1500);
      goesBack.current = pressedIn.current = 0;
      if (was && was.textContent === on.says) was.focus({ preventScroll: !far });
      else head.current?.focus({ preventScroll: !small && !far });
    }
  }, [panelKey, small, quiet, steps?.now]);
  useEffect(() => {
    // One that is kept, hidden, behind another has no key of its own.
    const over = () =>
      !!document.querySelector(".hd-dialog,.hd-drawer,.hd-float") || isHidden(panel.current) || liesOver(panel.current);
    let was = false;
    // Fast presses go on from the row that is not drawn yet. Anything else pressed since, such as "Cancel" in a question that the application asked before it, ends that.
    const slow = (e: Event) => {
      // The arrows of any panel: each one on the page listens here.
      if (stepped?.via.length && !(e.target instanceof Element && e.target.closest(".hd-panel-steps")))
        stepped = { ...stepped, via: [] };
    };
    // Looked at before anything takes the key: a window that it closes may be gone by the time the key arrives here.
    const before = (e: KeyboardEvent) => {
        if (e.key === "Escape") was = over();
        if (!e.altKey && e.key !== "Alt") slow(e);
      },
      key = (e: KeyboardEvent) => {
        const by = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
        // In a field these keys are the field's: they open a list, and on a Mac they go over a paragraph.
        if (by && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.defaultPrevented) {
          const at = e.target instanceof HTMLElement ? e.target : null;
          if (at?.isContentEditable || at?.matches(TYPED) || over()) return;
          if (go.current(by)) e.preventDefault();
        }
        if (e.key === "Escape" && !e.defaultPrevented && !e.isComposing && !was && !over()) close.current();
      };
    window.addEventListener("click", slow, true);
    window.addEventListener("keydown", before, true);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("click", slow, true);
      window.removeEventListener("keydown", before, true);
      window.removeEventListener("keydown", key);
    };
  }, []);
  // The wheel anywhere over it but over its body reads the panel as well, and leaves the page: over its head, its foot, and a room that the application gives it. React would hear it too late to hold the page.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const reads = (e: WheelEvent) => {
      const to = body.current,
        line = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? (to?.clientHeight ?? 0) : 1;
      if (e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (!to || !(e.target instanceof Element) || to.contains(e.target)) return;
      const more = (at: Element) =>
        at.scrollHeight > at.clientHeight + 1 &&
        /auto|scroll/.test(getComputedStyle(at).overflowY) &&
        (e.deltaY < 0 ? at.scrollTop > 0 : at.scrollTop + at.clientHeight < at.scrollHeight - 1);
      // A field or a list in there that scrolls by itself has the wheel first.
      for (let at: Element | null = e.target; at && at !== el; at = at.parentElement) if (more(at)) return;
      // With nothing more to read in the panel the page stays too, but where it has to move for the rest of the panel.
      if (!more(to) && !el.hasAttribute("data-stays")) return;
      e.preventDefault();
      to.scrollBy({ top: e.deltaY * line, behavior: "instant" });
    };
    el.addEventListener("wheel", reads, { passive: false });
    return () => el.removeEventListener("wheel", reads);
  }, []);
  return (
    <aside className="hd-panel" aria-labelledby={id} ref={panel}>
      <header className="hd-panel-head" data-steps={place >= 0 || !!back || undefined}>
        {back && (
          <Button
            variant="quiet"
            className="hd-panel-back"
            icon={dir === "rtl" ? <ArrowRight /> : <ArrowLeft />}
            aria-label={`${t.back}: ${back.to}`}
            onClick={goesWith(() =>
              leave(() => {
                goesBack.current = Date.now();
                back.onBack();
              }),
            )}
          >
            <span className="hd-clip" dir="auto">
              {back.to}
            </span>
          </Button>
        )}
        {place >= 0 && (
          <div className="hd-panel-steps" ref={goes}>
            <IconButton
              tip={false}
              label={t.previousRow}
              title={`${t.previousRow} (Alt ↑)`}
              aria-keyshortcuts="Alt+ArrowUp"
              icon={dir === "rtl" ? <ChevronRight /> : <ChevronLeft />}
              disabled={place === 0}
              onClick={() => step(-1)}
            />
            <IconButton
              tip={false}
              label={t.nextRow}
              title={`${t.nextRow} (Alt ↓)`}
              aria-keyshortcuts="Alt+ArrowDown"
              icon={dir === "rtl" ? <ChevronLeft /> : <ChevronRight />}
              disabled={place === steps!.keys.length - 1}
              onClick={() => step(1)}
            />
            <span className="hd-note" role="status">
              {format.number(place + 1)} {t.of} {format.number(steps!.keys.length)}
            </span>
          </div>
        )}
        <div className="hd-grow">
          <h2 className="hd-title-2" id={id} ref={head} tabIndex={-1}>
            {title}
          </h2>
          {sub && <p className="hd-muted">{sub}</p>}
        </div>
        <div className="hd-panel-ends">
          {full && (
            <Link
              href={full}
              className="hd-btn hd-btn-quiet hd-btn-icon"
              aria-label={t.wholePage}
              title={t.wholePage}
              onClick={enlarge}
            >
              <Maximize2 aria-hidden />
            </Link>
          )}
          <IconButton label={t.close} icon={<X />} onClick={close0} />
        </div>
      </header>
      <div
        className="hd-panel-body"
        aria-busy={waiting || undefined}
        ref={body}
        onScroll={(e) => {
          if (e.target === e.currentTarget && !waiting)
            left.current.set(panelKey ?? "", { ...left.current.get(panelKey ?? ""), top: e.currentTarget.scrollTop });
        }}
        onClickCapture={(e) => {
          pressedIn.current = Date.now();
          const all = pressable(e.currentTarget),
            at = all.findLastIndex((el) => el.contains(e.target as Node));
          left.current.set(panelKey ?? "", {
            top: e.currentTarget.scrollTop,
            on: at < 0 ? undefined : { at, says: all[at]!.textContent },
          });
        }}
      >
        <Leaving.Provider value={inside}>{children}</Leaving.Provider>
        {waiting && <Waiting label={t.loading} />}
      </div>
      {actions && <footer className="hd-actions">{actions}</footer>}
      {question}
    </aside>
  );
}
const USUAL = 400;
/** All that stands round `el`, and so what scrolls the page, each with how far it is. */
const placesOf = (el: Element | null) => {
  const all: { el: Element; top: number }[] = [];
  for (let at = el?.parentElement; at; at = at.parentElement) all.push({ el: at, top: at.scrollTop });
  return all;
};
/** A list and, when there is one, its side panel. */
export function Beside({
  children,
  panel,
  name,
  width,
}: {
  children: ReactNode;
  panel?: ReactNode;
  /** How wide the panel is, in pixels, until a person pulls its edge. Default: 400. The list keeps its 480px before that. */
  width?: number;
  /** Gives the edge between them a grip, and keeps under this name how wide the person made the panel. The panel takes at least 300px and leaves the list 480px. */
  name?: string;
}) {
  const { t } = useHadi(),
    small = useMedia("(max-width: 900px)"),
    [kept, keep] = useStored<number | null>(name && `panel.${name}`, null),
    [pulled, setPulled] = useState<number | null>(null),
    size = pulled ?? (typeof kept === "number" && kept > 0 ? kept : null),
    // As it always was where the application says nothing.
    usual = width && width > 0 && Number.isFinite(width) ? width : USUAL,
    now = size ?? (usual === USUAL ? null : usual),
    both = useRef<HTMLDivElement>(null),
    [panels] = useState<Panels>(() => new Set()),
    outer = useContext(Leaving),
    list = useMemo(() => ({ from: "list" as const, panels, outer }), [panels, outer]),
    [side] = useState(() => ({ from: "panel" as const, panels })),
    round = panelRound(outer),
    open = !!panel,
    [was, setWas] = useState(open),
    [place] = useState(() => ({ all: [] as ReturnType<typeof placesOf> }));
  // The panel that this stands in asks for the typed words of the ones in here.
  useLayoutEffect(() => {
    const frame = { current: { ask: () => {}, title: null, dirty: false, inner: panels } };
    round?.add(frame);
    return () => void round?.delete(frame);
  }, [round, panels]);
  // Read while drawing: once the panel stands in place of a long list, the page is short and has moved up already.
  if (open !== was) {
    setWas(open);
    if (open) place.all = small ? placesOf(both.current) : [];
  }
  useLayoutEffect(() => {
    if (open) return;
    // At once, also on a page that scrolls smoothly.
    if (small)
      for (const { el, top } of place.all) if (el.scrollTop !== top) el.scrollTo?.({ top, behavior: "instant" });
    place.all = [];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once each way
  }, [open]);
  return (
    <div
      ref={both}
      className={cx("hd-beside", open && "hd-beside-open")}
      data-sized={((!!name || now !== null) && !small) || undefined}
      style={now && !small ? ({ "--hd-panel-size": `${now}px` } as CSSProperties) : undefined}
    >
      <div className="hd-beside-main">
        <Leaving.Provider value={list}>{children}</Leaving.Provider>
      </div>
      <Leaving.Provider value={side}>{panel}</Leaving.Provider>
      {!!panel && name && !small && (
        <EdgeGrip
          label={t.panelWidth}
          least={300}
          leaves={480}
          usual={usual}
          size={size}
          onPull={setPulled}
          onKeep={keep}
        />
      )}
    </div>
  );
}
/** The edge of what stands at the end of the page: pulled with a mouse, or a finger that rests on it first, moved with the arrows, put back by a double press. It stands inside what holds both, before what it sizes. */
export function EdgeGrip({
  label,
  least,
  leaves,
  usual,
  size,
  onPull,
  onKeep,
}: {
  label: string;
  /** The narrowest it gets, and the least it leaves for what stands before it. */
  least: number;
  leaves: number;
  usual: number;
  size: number | null;
  /** While it is pulled, and null when it is let go. */
  onPull: (size: number | null) => void;
  onKeep: (size: number | null) => void;
}) {
  const { dir, t } = useHadi(),
    turn = dir === "rtl" ? -1 : 1,
    grip = useRef<HTMLSpanElement>(null),
    stop = useRef(() => {}),
    [room, setRoom] = useState(0),
    [held, hold] = useState(false);
  useLayoutEffect(() => {
    const both = grip.current?.closest(".hd-beside,.hd-shell");
    if (!both || typeof ResizeObserver === "undefined") return;
    const see = new ResizeObserver(() => setRoom(both.clientWidth));
    see.observe(both);
    return () => see.disconnect();
  }, []);
  useEffect(() => () => stop.current(), []);
  const most = Math.max(least, (room || Number.MAX_SAFE_INTEGER) - leaves),
    within = (w: number) => Math.round(Math.max(least, Math.min(w, most))),
    width = within(size ?? usual);
  const pull = (e: Pointer<HTMLElement>) => {
    if (e.button || !e.isPrimary) return;
    stop.current();
    const el = e.currentTarget,
      from = e.clientX,
      top = e.clientY;
    let on = e.pointerType === "mouse",
      to: number | null = null;
    // No text is marked on the way.
    if (on) e.preventDefault();
    hold(on);
    const timer = on
      ? undefined
      : setTimeout(() => {
          on = true;
          hold(true);
        }, 350);
    el.setPointerCapture?.(e.pointerId);
    const move = (m: globalThis.PointerEvent) => {
      if (!on) {
        // A thumb that only passes moves nothing.
        if (Math.hypot(m.clientX - from, m.clientY - top) > 8) stop.current();
        return;
      }
      if (to === null && Math.abs(m.clientX - from) < 3) return;
      to = within(width - (m.clientX - from) * turn);
      onPull(to);
    };
    const end = () => {
      clearTimeout(timer);
      hold(false);
      el.removeEventListener("pointermove", move);
      for (const over of ["pointerup", "pointercancel"] as const) el.removeEventListener(over, end);
      stop.current = () => {};
      if (to !== null) onKeep(to);
      onPull(null);
    };
    stop.current = end;
    el.addEventListener("pointermove", move);
    for (const over of ["pointerup", "pointercancel"] as const) el.addEventListener(over, end);
  };
  const press = (e: Keys) => {
    const to = { ArrowLeft: width + 16 * turn, ArrowRight: width - 16 * turn, Home: least, End: most }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onKeep(within(to));
  };
  return (
    <span
      ref={grip}
      className="hd-edge"
      data-held={held || undefined}
      hidden={room > 0 && room < least + leaves}
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={width}
      aria-valuemin={least}
      aria-valuemax={room ? most : undefined}
      title={t.panelWidthHow}
      tabIndex={0}
      onPointerDown={pull}
      onDoubleClick={() => onKeep(null)}
      onKeyDown={press}
    />
  );
}
