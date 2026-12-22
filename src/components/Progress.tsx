import { useId, type ReactNode } from "react";
import { fraction, type Tone, type Vars } from "../lib/cx";

export interface ProgressProps {
  /** What is under way. */
  label: ReactNode;
  /** How far it is. Leave it out while the end isn't known. */
  value?: number;
  /** @default 100 */
  max?: number;
  /** The value in words. A percentage unless set. */
  valueText?: string;
  /** Hides the label from the screen, not from screen readers.
   * @default false */
  quiet?: boolean;
  tone?: Tone;
}

/** A light ribbon that runs to the right as a job gets done. */
export function Progress({ label, value, max = 100, valueText, quiet = false, tone }: ProgressProps) {
  const id = useId();
  const part = value === undefined ? undefined : fraction(value, 0, max);
  const words = valueText ?? (part === undefined ? undefined : `${Math.round(part * 100)}%`);
  return (
    <div className="tr-progress" data-tone={tone} data-indeterminate={part === undefined || undefined}>
      <div className={quiet ? "tr-sr" : "tr-progress__row"}>
        <span id={id}>{label}</span>
        <span className="tr-progress__value">{words}</span>
      </div>
      <div className="tr-progress__track" role="progressbar" aria-labelledby={id} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={words} style={{ "--tr-value": part } as Vars}>
        <div className="tr-progress__fill" />
      </div>
    </div>
  );
}
