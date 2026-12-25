import * as Ctx from "@radix-ui/react-context-menu";
import * as RD from "@radix-ui/react-dialog";
import * as Drop from "@radix-ui/react-dropdown-menu";
import * as Pop from "@radix-ui/react-popover";
import * as Tip from "@radix-ui/react-tooltip";
import { X } from "lucide-react";
import {
  Fragment,
  type PointerEvent as Pointer,
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx, focusPath, giveBack, givingBack, keepPath, useMedia, useOverPage } from "../foundation/hooks";
import { useHadi } from "../foundation/provider";
import { Button, IconButton } from "./button";
import { showOver } from "./whole";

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
  /** There is typed text: closing asks first. */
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
  useEffect(() => {
    if (!open) setAsking(false);
  }, [open]);
  const leave = () => (dirty ? setAsking(true) : onClose());
  return (
    <RD.Root open={open} onOpenChange={(o) => !o && leave()}>
      <RD.Portal container={portal}>
        <RD.Overlay className="hd-scrim" />
        <RD.Content
          role={kind === "alert" ? "alertdialog" : "dialog"}
          className={cx(kind === "drawer" ? "hd-drawer" : "hd-dialog", wide && "hd-wide")}
          aria-describedby={undefined}
          {...overPage}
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
          <div className="hd-dialog-body">{children}</div>
          {asking ? (
            <div className="hd-actions">
              <span className="hd-grow" role="alert">
                {t.unsaved}
              </span>
              <Button onClick={() => setAsking(false)} autoFocus>
                {t.keep}
              </Button>
              <Button variant="danger" onClick={onClose}>
                {t.discard}
              </Button>
            </div>
          ) : (
            actions && <div className="hd-actions">{actions}</div>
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
  /** Change it when another row is opened, so the focus moves to the new title. */ panelKey?: string;
  /** Leaves the focus where it is, for a panel that is there from the start. */ quiet?: boolean;
}
/** The details of a row beside the list, which stays usable. Under 900px it takes the page. Put it in `Beside`. */
export function SidePanel({ title, sub, onClose, children, actions, panelKey, quiet }: SidePanelProps) {
  const { t } = useHadi();
  const id = useId(),
    head = useRef<HTMLHeadingElement>(null),
    panel = useRef<HTMLElement>(null),
    close = useRef(onClose),
    before = useRef<HTMLElement[]>([]),
    small = useMedia("(max-width: 900px)");
  useEffect(() => {
    close.current = onClose;
  });
  // Before the title takes the focus.
  useLayoutEffect(() => showOver(panel.current), []);
  useEffect(() => {
    return () => {
      requestAnimationFrame(() => {
        const to = before.current[0];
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
    if (!quiet) head.current?.focus({ preventScroll: !small });
  }, [panelKey, small, quiet]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector(".hd-dialog,.hd-drawer,.hd-float"))
        close.current();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <aside className="hd-panel" aria-labelledby={id} ref={panel}>
      <header className="hd-panel-head">
        <div className="hd-grow">
          <h2 className="hd-title-2" id={id} ref={head} tabIndex={-1}>
            {title}
          </h2>
          {sub && <p className="hd-muted">{sub}</p>}
        </div>
        <IconButton label={t.close} icon={<X />} onClick={onClose} />
      </header>
      <div className="hd-panel-body">{children}</div>
      {actions && <footer className="hd-actions">{actions}</footer>}
    </aside>
  );
}
/** A list and, when there is one, its side panel. */
export function Beside({ children, panel }: { children: ReactNode; panel?: ReactNode }) {
  return (
    <div className={cx("hd-beside", !!panel && "hd-beside-open")}>
      <div className="hd-beside-main">{children}</div>
      {panel}
    </div>
  );
}
