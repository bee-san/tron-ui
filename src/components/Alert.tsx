import type { ReactNode } from "react";
import { cx, type Tone } from "../lib/cx";
import { Icon, type IconName } from "./Icon";
import { IconButton } from "./IconButton";

export const TONE_ICON: Record<Tone, IconName> = { accent: "info", ok: "check", warn: "alert", danger: "alert", neutral: "info" };

export interface AlertProps {
  title: ReactNode;
  children?: ReactNode;
  /** @default "accent" */
  tone?: Tone;
  /** Filled with the tone. For the one alarm that matters most.
   * @default false */
  solid?: boolean;
  /** Read out when it appears: `polite` waits its turn, `assertive` interrupts. Leave it out for a notice that was there all along. */
  live?: "polite" | "assertive";
  /** Adds a close button. */
  onDismiss?: () => void;
}

/** A message in the page, with an icon that tells its tone without colour. */
export function Alert({ title, children, tone = "accent", solid = false, live, onDismiss }: AlertProps) {
  return (
    <div className={cx("tr-alert", solid && "tr-alert--solid")} data-tone={tone} role={live === "assertive" ? "alert" : live === "polite" ? "status" : undefined}>
      <Icon name={TONE_ICON[tone]} />
      <div className="tr-alert__main">
        <p className="tr-alert__title">{title}</p>
        {children && <div>{children}</div>}
      </div>
      {onDismiss && <IconButton icon="x" label="Dismiss" size="s" tip="left" onClick={onDismiss} />}
    </div>
  );
}
