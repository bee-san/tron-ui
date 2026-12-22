import { useId, useRef, useState } from "react";
import type { FieldText } from "../lib/field";
import { Field } from "./Field";
import { Icon } from "./Icon";

export interface TokenFieldProps extends Omit<FieldText, "label"> {
  label: string;
  /** The words so far. */
  value: readonly string[];
  onChange: (value: string[]) => void;
  /** Offered while typing. */
  suggestions?: readonly string[];
  placeholder?: string;
}

/** A list of words typed one at a time. Enter or a comma adds one, Backspace takes the last one back. */
export function TokenField({ label, hint, error, value, onChange, suggestions, placeholder }: TokenFieldProps) {
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const add = (text: string) => {
    const word = text.trim();
    if (word && !value.includes(word)) onChange([...value, word]);
    setDraft("");
  };
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <div className="tr-tokens">
          {value.length > 0 && (
            <ul className="tr-tokens__list" aria-label={`${label}: added`}>
              {value.map((word) => (
                <li className="tr-token" key={word}>
                  {word}
                  <button
                    type="button"
                    aria-label={`Remove ${word}`}
                    onClick={() => {
                      onChange(value.filter((w) => w !== word));
                      input.current?.focus();
                    }}
                  >
                    <Icon name="x" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <input
            ref={input}
            className="tr-tokens__input"
            value={draft}
            placeholder={placeholder}
            autoComplete="off"
            list={suggestions ? listId : undefined}
            onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value.slice(0, -1)) : setDraft(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && draft.trim()) {
                e.preventDefault();
                add(draft);
              } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
            }}
            {...control}
          />
          {suggestions && (
            <datalist id={listId}>
              {suggestions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          )}
        </div>
      )}
    </Field>
  );
}
