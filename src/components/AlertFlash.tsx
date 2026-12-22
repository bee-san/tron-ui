import type { ReactNode } from "react";
import { clamp, type Tone, type Vars } from "../lib/cx";

/** Three flashes a second is the WCAG limit. A faster rate is brought down to it. */
export const MAX_FLASH_RATE = 3;

export interface AlertFlashProps {
  /** Whether the alarm is on. */
  active: boolean;
  /** The words on the band, read out when the alarm starts. */
  message: ReactNode;
  /** Flashes a second, 3 at most.
   * @default 1 */
  rate?: number;
  /** @default "danger" */
  tone?: Tone;
  /** What the alarm goes around. */
  children?: ReactNode;
}

/** An alarm around a panel: the edges flash, the contents hold still. With reduced motion the edges stay lit. */
export function AlertFlash({ active, message, rate = 1, tone = "danger", children }: AlertFlashProps) {
  const ms = 1000 / clamp(rate, 0.2, MAX_FLASH_RATE);
  return (
    <div className="tr-flash" data-active={active} style={{ "--tr-flash": `${Math.round(ms)}ms` } as Vars}>
      <div role="alert">{active && (<p className="tr-flash__band" data-tone={tone}>{message}</p>)}</div>
      {children}
      <span className="tr-flash__edge" data-tone={tone} aria-hidden="true" />
    </div>
  );
}
