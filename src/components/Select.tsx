import { forwardRef, type SelectHTMLAttributes } from "react";
import { cx } from "../lib/cx";
import type { FieldText } from "../lib/field";
import { Field } from "./Field";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldText {
  /** The choices. Or pass `<option>` elements as children. */
  options?: readonly SelectOption[];
}

/** A native select, so phones and screen readers get their own. Browsers with customisable selects show a themed list. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ label, hint, error, options, id, className, children, ...rest }, ref) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      {(control) => (
        <select ref={ref} className={cx("tr-select", className)} {...rest} {...control}>
          {options?.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
          {children}
        </select>
      )}
    </Field>
  );
});
