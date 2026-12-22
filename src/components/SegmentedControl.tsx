import { useId } from "react";
import { cx, type Tone } from "../lib/cx";

export interface SegmentedControlProps<T extends string = string> {
  /** What is being chosen, for screen readers. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** @default "m" */
  size?: "s" | "m";
  tone?: Tone;
}

/** Two to five short choices in one strip. Radio buttons underneath, so the arrow keys work. */
export function SegmentedControl<T extends string>({ label, options, value, onChange, size = "m", tone }: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <div className={cx("tr-segmented", size === "s" && "tr-segmented--s")} role="radiogroup" aria-label={label} data-tone={tone}>
      {options.map((o) => (
        <label className="tr-segmented__item" key={o.value}>
          <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}
