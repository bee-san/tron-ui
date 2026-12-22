import { forwardRef } from "react";
import { cx } from "../lib/cx";
import type { ButtonProps } from "./Button";
import { Icon, type IconName } from "./Icon";

export interface IconButtonProps extends Omit<ButtonProps, "icon" | "children" | "loading"> {
  icon: IconName;
  /** What the button does: its accessible name, and its tooltip on hover and keyboard focus. */
  label: string;
  /** Which side the tooltip goes. Below unless set. */
  tip?: "left" | "right" | "end";
  /** @default "ghost" */
  variant?: ButtonProps["variant"];
}

/** A button with only an icon, and a name. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, tip, variant = "ghost", size = "m", tone, className, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx("tr-btn tr-btn--icon", variant !== "outline" && `tr-btn--${variant}`, size !== "m" && `tr-btn--${size}`, className)}
      data-tone={tone}
      data-tip={label}
      data-tip-at={tip}
      aria-label={label}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  );
});
