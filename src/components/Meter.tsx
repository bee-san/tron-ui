import { useId, type ReactNode } from "react";
import { fraction, type Tone, type Vars } from "../lib/cx";

export interface MeterMark {
  /** Where on the scale. */
  at: number;
  label: string;
  /** The threshold in use. */
  current?: boolean;
}

export interface MeterProps {
  label: ReactNode;
  value: number;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** How the value reads.
   * @default the number */
  format?: (value: number) => string;
  /** Named points on the scale. */
  marks?: readonly MeterMark[];
  /** Picks the tone from the value. */
  toneFor?: (value: number) => Tone;
  tone?: Tone;
}

/** A level in lit cells: a charge, a load, a score. For work that ends, use Progress. */
export function Meter({ label, value, min = 0, max = 100, format = String, marks, toneFor, tone = toneFor?.(value) }: MeterProps) {
  const id = useId();
  return (
    <div className="tr-meter" data-tone={tone}>
      <div className="tr-meter__row">
        <span id={id}>{label}</span>
        <span className="tr-meter__value">{format(value)}</span>
      </div>
      <div className="tr-meter__track" role="meter" aria-labelledby={id} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={format(value)} style={{ "--tr-value": fraction(value, min, max) } as Vars}>
        <div className="tr-meter__cells" />
        <div className="tr-meter__fill" />
      </div>
      {marks && (
        <div className="tr-meter__marks">
          {marks.map((m) => (
            <span className="tr-meter__mark" key={m.label} data-current={m.current || undefined} style={{ "--tr-at": fraction(m.at, min, max) } as Vars}>
              {m.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
