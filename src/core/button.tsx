import { type ButtonHTMLAttributes, forwardRef, type ReactNode } from "react";
import { cx } from "../foundation/hooks";
import { Tooltip } from "./overlay";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `main` is the one main action of a page, `danger` commits something that cannot be undone. */
  variant?: "main" | "plain" | "quiet" | "danger";
  icon?: ReactNode;
  /** Work is running: the button keeps its size, says so to a screen reader and cannot be pressed twice. */
  busy?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "plain", icon, busy, className, children, onClick, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx("hd-btn", `hd-btn-${variant}`, className)}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      onClick={busy ? (e) => e.preventDefault() : onClick}
      {...rest}
    >
      {busy ? <span className="hd-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, "children" | "icon"> {
  /** What it does. Spoken, and shown on hover. */
  label: string;
  icon: ReactNode;
  /** Set to false where the words already stand beside it. */
  tip?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, tip = true, variant = "quiet", className, ...rest },
  ref,
) {
  const button = (
    <Button
      ref={ref}
      variant={variant}
      className={cx("hd-btn-icon", className)}
      aria-label={label}
      icon={icon}
      {...rest}
    />
  );
  return tip ? <Tooltip words={label}>{button}</Tooltip> : button;
});
