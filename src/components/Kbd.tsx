import { Fragment } from "react";

export interface KbdProps {
  /** One key, or the keys pressed together. */
  keys: string | readonly string[];
}

/** The keys of a shortcut. */
export function Kbd({ keys }: KbdProps) {
  const all = typeof keys === "string" ? [keys] : keys;
  return (
    <span className="tr-keys">
      {all.map((key, i) => (
        <Fragment key={key}>
          {i > 0 && <span aria-hidden="true">+</span>}
          <kbd className="tr-kbd">{key}</kbd>
        </Fragment>
      ))}
    </span>
  );
}
