import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cx, type Tone } from "../lib/cx";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  /** The title's level in the page's outline.
   * @default 3 */
  level?: 2 | 3 | 4;
  /** Small text at the right of the title. */
  meta?: ReactNode;
  /** Buttons at the right of the title. */
  actions?: ReactNode;
  footer?: ReactNode;
  /** Lights the edges, and everything inside that has no tone of its own. */
  tone?: Tone;
}

/** A panel with cut corners and one lit strip. */
export function Card({ title, level = 3, meta, actions, footer, tone, className, children, ...rest }: CardProps) {
  const id = useId();
  const Heading = `h${level}` as const;
  return (
    <section className={cx("tr-card", className)} data-tone={tone} aria-labelledby={title ? id : undefined} {...rest}>
      {(title || meta || actions) && (
        <div className="tr-card__head">
          {title && (
            <Heading className="tr-card__title" id={id}>
              {title}
            </Heading>
          )}
          {meta && <span className="tr-card__meta">{meta}</span>}
          {actions}
        </div>
      )}
      <div className="tr-card__body">{children}</div>
      {footer && <div className="tr-card__foot">{footer}</div>}
    </section>
  );
}
