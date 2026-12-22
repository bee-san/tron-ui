import type { ReactNode } from "react";
import { cx, type Tone } from "../lib/cx";
import { Icon, type IconName } from "./Icon";

export interface BadgeProps {
  children: ReactNode;
  /** @default "accent" */
  tone?: Tone;
  /** Filled with the tone.
   * @default false */
  solid?: boolean;
  icon?: IconName;
}

/** A word or two about a thing's state. */
export function Badge({ children, tone = "accent", solid = false, icon }: BadgeProps) {
  return (
    <span className={cx("tr-badge", solid && "tr-badge--solid")} data-tone={tone}>
      {icon && <Icon name={icon} />}
      {children}
    </span>
  );
}
