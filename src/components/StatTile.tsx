import type { ReactNode } from "react";
import type { Tone } from "../lib/cx";

export interface StatTileProps {
  label: ReactNode;
  value: ReactNode;
  unit?: string;
  /** Where the number comes from, or how it moved. */
  note?: ReactNode;
  tone?: Tone;
  /** Goes under the number: a Sparkline, usually. */
  children?: ReactNode;
}

/** One number, large. */
export function StatTile({ label, value, unit, note, tone, children }: StatTileProps) {
  return (
    <div className="tr-stat" data-tone={tone}>
      <span className="tr-stat__label">{label}</span>
      <span className="tr-stat__value">
        {value}
        {unit && <span className="tr-stat__unit">{unit}</span>}
      </span>
      {note && <span className="tr-stat__note">{note}</span>}
      {children}
    </div>
  );
}
