import { Fragment, useRef, type ReactNode, type TextareaHTMLAttributes } from "react";
import type { FieldText } from "../lib/field";
import { countCharacters } from "./Textarea";
import { Field } from "./Field";

export interface Highlight {
  /** Where it starts and ends in the text, as for `slice()`. */
  start: number;
  end: number;
  /** Which of the six highlight colours. */
  color?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Draws a frame around it: the match someone is pointing at. */
  active?: boolean;
}

export interface HighlighterProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">, FieldText {
  value: string;
  onChange: (value: string) => void;
  highlights: readonly Highlight[];
}

/** A text box that marks parts of its text while you type. Overlapping marks keep the first. */
export function Highlighter({ label, hint, error, id, value, onChange, highlights, ...rest }: HighlighterProps) {
  const back = useRef<HTMLDivElement>(null);
  const pieces: ReactNode[] = [];
  let at = 0;
  for (const h of [...highlights].sort((a, b) => a.start - b.start || b.end - a.end)) {
    if (h.start < at || h.end <= h.start) continue;
    pieces.push(
      <Fragment key={h.start}>
        {value.slice(at, h.start)}
        <mark data-hl={h.color ?? 1} data-active={h.active || undefined}>
          {value.slice(h.start, h.end)}
        </mark>
      </Fragment>,
    );
    at = h.end;
  }
  const used = countCharacters(value);
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      error={error}
      meta={
        <span className="tr-field__meta">
          {used.toLocaleString("en")} {used === 1 ? "character" : "characters"}
        </span>
      }
    >
      {(control) => (
        <div className="tr-highlighter">
          <div className="tr-highlighter__back" ref={back} aria-hidden="true">
            {pieces}
            {value.slice(at)}
            {"\n"}
          </div>
          <textarea
            className="tr-textarea"
            value={value}
            spellCheck={false}
            onChange={(e) => onChange(e.target.value)}
            onScroll={(e) => back.current?.scrollTo(0, e.currentTarget.scrollTop)}
            {...rest}
            {...control}
          />
        </div>
      )}
    </Field>
  );
}
