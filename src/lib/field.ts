import { useId } from "react";

/** What the label, hint and error of a control are called, and how the control points at them. */
export interface FieldText {
  /** The visible label. */
  label: React.ReactNode;
  /** Help under the control. */
  hint?: React.ReactNode;
  /** What's wrong. Marks the control invalid and is read out with it. */
  error?: React.ReactNode;
}

export function useField(id: string | undefined, { hint, error }: Omit<FieldText, "label">) {
  const own = useId();
  const field = id ?? own;
  const hintId = `${field}-hint`;
  const errorId = `${field}-error`;
  return {
    hintId,
    errorId,
    control: {
      id: field,
      "aria-describedby": [error && errorId, hint && hintId].filter(Boolean).join(" ") || undefined,
      "aria-invalid": error ? true : undefined,
    },
  };
}
