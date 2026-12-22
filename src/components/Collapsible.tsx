import type { DetailsHTMLAttributes, ReactNode } from "react";
import { cx } from "../lib/cx";

export interface CollapsibleProps extends DetailsHTMLAttributes<HTMLDetailsElement> {
  summary: ReactNode;
  /** Small text at the right of the summary: what's set inside, for one. */
  meta?: ReactNode;
}

/** One section that opens. A native details element, so it works before any script loads and the browser's find opens it. */
export function Collapsible({ summary, meta, className, children, ...rest }: CollapsibleProps) {
  return (
    <details className={cx("tr-details", className)} {...rest}>
      <summary>
        {summary}
        {meta && <span className="tr-details__meta">{meta}</span>}
      </summary>
      <div className="tr-details__body">{children}</div>
    </details>
  );
}
