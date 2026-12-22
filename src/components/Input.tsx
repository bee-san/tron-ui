import { forwardRef, type InputHTMLAttributes } from "react";
import { cx } from "../lib/cx";
import type { FieldText } from "../lib/field";
import { Field } from "./Field";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldText {}

/** A one-line text field with its label. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, hint, error, id, className, ...rest }, ref) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      {(control) => <input ref={ref} className={cx("tr-input", className)} {...rest} {...control} />}
    </Field>
  );
});
