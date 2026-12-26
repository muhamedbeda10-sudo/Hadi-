import { X } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useHadi } from "../foundation/provider";
import { IconButton } from "./button";

export interface ToastOptions {
  undo?: () => void;
  /** Milliseconds on screen. It waits while pointed at or focused. */ time?: number;
}
type Shown = ToastOptions & { id: number; words: ReactNode };
const ToastContext = createContext<((words: ReactNode, options?: ToastOptions) => void) | null>(null);

/** Holds the one message at the foot of the page. Put it inside the provider, round the application. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useHadi();
  const [toast, setToast] = useState<Shown | null>(null);
  const [held, setHeld] = useState(false);
  const count = useRef(0),
    place = useRef<HTMLDivElement>(null);
  const show = useCallback((words: ReactNode, options: ToastOptions = {}) => {
    setHeld(false);
    setToast({ ...options, words, id: ++count.current });
  }, []);
  useEffect(() => {
    if (!toast || held) return;
    const timer = setTimeout(() => setToast(null), toast.time ?? 8000);
    return () => clearTimeout(timer);
  }, [toast, held]);
  // How high the message is: the side menu of a phone ends above it.
  useEffect(() => {
    const el = place.current,
      root = el?.closest<HTMLElement>(".hd-root");
    if (!toast || !el || !root || typeof ResizeObserver === "undefined") return;
    const see = new ResizeObserver(() => root.style.setProperty("--hd-toast-size", `${el.offsetHeight}px`));
    see.observe(el);
    return () => {
      see.disconnect();
      root.style.removeProperty("--hd-toast-size");
    };
  }, [toast]);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="hd-toasts" ref={place} role="status" aria-live="polite">
        {toast && (
          <div
            key={toast.id}
            className="hd-toast"
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
          >
            <span>{toast.words}</span>
            {toast.undo && (
              <button
                type="button"
                className="hd-toast-undo"
                onClick={() => {
                  toast.undo!();
                  setToast(null);
                }}
              >
                {t.undo}
              </button>
            )}
            <IconButton label={t.close} icon={<X />} tip={false} onClick={() => setToast(null)} />
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
/** `toast("7 rows logged", { undo })`. For what succeeded; a failure stays in the page. */
export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast needs a <ToastProvider> above it.");
  return show;
}
