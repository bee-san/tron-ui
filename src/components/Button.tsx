import { forwardRef, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { cx, type Tone } from "../lib/cx";
import { Icon, type IconName } from "./Icon";
import { Spinner } from "./Spinner";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `primary` is filled with light: use one per view.
   * @default "outline" */
  variant?: "primary" | "outline" | "ghost";
  /** @default "m" */
  size?: "s" | "m" | "l";
  tone?: Tone;
  /** An icon before the label. */
  icon?: IconName;
  /** Shows a spinner and ignores presses, but keeps the focus. */
  loading?: boolean;
}

/** An action. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "outline", size = "m", tone, icon, loading = false, className, children, onClick, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx("tr-btn", variant !== "outline" && `tr-btn--${variant}`, size !== "m" && `tr-btn--${size}`, className)}
      data-tone={tone}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={(e: MouseEvent<HTMLButtonElement>) => (loading ? e.preventDefault() : onClick?.(e))}
      {...rest}
    >
      {loading ? <Spinner size={16} /> : icon && <Icon name={icon} />}
      {children}
    </button>
  );
});
