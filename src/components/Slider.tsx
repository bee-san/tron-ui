import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { cx, fraction, type Tone, type Vars } from "../lib/cx";
import type { FieldText } from "../lib/field";
import { Field } from "./Field";

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "min" | "max" | "value" | "defaultValue">, FieldText {
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  value?: number;
  defaultValue?: number;
  /** How the value reads, on screen and aloud: `(v) => v + "%"`. */
  format?: (value: number) => string;
  /** Words under the ends and the points between. */
  scale?: readonly string[];
  tone?: Tone;
}

/** A native range input with its value next to the label. */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { label, hint, error, id, min = 0, max = 100, value, defaultValue = min, format = String, scale, tone, className, onChange, ...rest },
  ref,
) {
  const [own, setOwn] = useState(defaultValue);
  const now = value ?? own;
  return (
    <Field id={id} label={label} hint={hint} error={error} meta={<span className="tr-field__meta">{format(now)}</span>}>
      {(control) => (
        <>
          <input
            ref={ref}
            type="range"
            className={cx("tr-range", className)}
            data-tone={tone}
            min={min}
            max={max}
            value={now}
            aria-valuetext={format(now)}
            style={{ "--tr-value": fraction(now, min, max) } as Vars}
            onChange={(e) => {
              setOwn(e.target.valueAsNumber);
              onChange?.(e);
            }}
            {...rest}
            {...control}
          />
          {scale && (
            <div className="tr-range-scale" aria-hidden="true">
              {scale.map((word) => (
                <span key={word}>{word}</span>
              ))}
            </div>
          )}
        </>
      )}
    </Field>
  );
});
