import { useId, type ReactNode } from "react";
import type { Tone } from "../lib/cx";

export interface RadioOption<T extends string = string> {
  value: T;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps<T extends string = string> {
  /** What is being chosen. */
  label: ReactNode;
  options: readonly RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  tone?: Tone;
}

/** One choice out of a few, all of them visible. */
export function RadioGroup<T extends string>({ label, options, value, onChange, tone }: RadioGroupProps<T>) {
  const name = useId();
  return (
    <fieldset className="tr-field" data-tone={tone}>
      <legend className="tr-field__label">{label}</legend>
      <div className="tr-options">
        {options.map((o) => (
          <label className="tr-check" key={o.value}>
            <input
              type="radio"
              className="tr-radio"
              name={name}
              value={o.value}
              checked={o.value === value}
              disabled={o.disabled}
              onChange={() => onChange(o.value)}
              aria-describedby={o.hint ? `${name}-${o.value}` : undefined}
            />
            <span className="tr-check__text">
              {o.label}
              {o.hint && (
                <span className="tr-check__hint" id={`${name}-${o.value}`}>
                  {o.hint}
                </span>
              )}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
