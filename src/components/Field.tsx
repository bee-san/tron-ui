import type { ReactNode } from "react";
import { useField, type FieldText } from "../lib/field";

export interface FieldProps extends FieldText {
  id?: string;
  /** Something at the right of the label, such as a character count. */
  meta?: ReactNode;
  /** Gets the id and ARIA attributes to put on the control. */
  children: (control: ReturnType<typeof useField>["control"]) => ReactNode;
}

/** A label, a hint and an error around any control. Input, Textarea and Select have it built in. */
export function Field({ id, label, hint, error, meta, children }: FieldProps) {
  const { control, hintId, errorId } = useField(id, { hint, error });
  return (
    <div className="tr-field">
      <div className="tr-field__row">
        <label className="tr-field__label" htmlFor={control.id}>
          {label}
        </label>
        {meta}
      </div>
      {children(control)}
      {error && (
        <p className="tr-field__error" id={errorId}>
          {error}
        </p>
      )}
      {hint && (
        <p className="tr-field__hint" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}
