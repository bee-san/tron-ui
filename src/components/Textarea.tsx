import { forwardRef, useState, type TextareaHTMLAttributes } from "react";
import { cx } from "../lib/cx";
import type { FieldText } from "../lib/field";
import { Field } from "./Field";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldText {
  /** Counts the characters. With `limit` it shows how many are left to use. */
  count?: boolean;
  /** The most characters. Going over is shown, not blocked, so a paste is never cut short. */
  limit?: number;
}

/** Characters as people count them, not UTF-16 units. */
export function countCharacters(text: string): number {
  let n = 0;
  for (const _ of text) n++;
  return n;
}

/** A text box with its label and an optional character counter. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, count = false, limit, id, className, value, defaultValue, onChange, ...rest },
  ref,
) {
  const [own, setOwn] = useState(String(defaultValue ?? ""));
  const used = countCharacters(String(value ?? own));
  const over = limit !== undefined && used > limit;
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      error={error ?? (over ? `${(used - limit).toLocaleString("en")} characters too many` : undefined)}
      meta={
        (count || limit !== undefined) && (
          <span className="tr-field__meta" data-over={over || undefined}>
            {used.toLocaleString("en")}
            {limit === undefined ? (used === 1 ? " character" : " characters") : ` / ${limit.toLocaleString("en")}`}
          </span>
        )
      }
    >
      {(control) => (
        <textarea
          ref={ref}
          className={cx("tr-textarea", className)}
          value={value}
          defaultValue={defaultValue}
          onChange={(e) => {
            setOwn(e.target.value);
            onChange?.(e);
          }}
          {...rest}
          {...control}
        />
      )}
    </Field>
  );
});
