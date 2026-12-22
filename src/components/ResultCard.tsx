import type { ReactNode } from "react";
import type { Tone } from "../lib/cx";
import { TONE_ICON } from "./Alert";
import { Button } from "./Button";
import { CopyButton } from "./CopyButton";
import { Icon } from "./Icon";

export interface ResultCardProps {
  /** What it is: "Decoded: English words". */
  title: ReactNode;
  /** The answer itself. It gets the Copy button. */
  value?: string;
  /** More about it. */
  children?: ReactNode;
  /** @default "ok" */
  tone?: Tone;
  /** Adds the Share button. */
  onShare?: () => void;
  /** More buttons. */
  actions?: ReactNode;
}

/** The answer. */
export function ResultCard({ title, value, children, tone = "ok", onShare, actions }: ResultCardProps) {
  return (
    <div className="tr-result" data-tone={tone}>
      <div className="tr-result__main">
        <p className="tr-result__title">
          <Icon name={TONE_ICON[tone]} />
          {title}
        </p>
        {value !== undefined && (
          <pre className="tr-result__value" tabIndex={0} aria-label="Answer" role="group">
            {value}
          </pre>
        )}
        {children && <div className="tr-result__text">{children}</div>}
      </div>
      <div className="tr-actions">
        {value !== undefined && <CopyButton text={value} />}
        {onShare && (
          <Button icon="share" onClick={onShare}>
            Share…
          </Button>
        )}
        {actions}
      </div>
    </div>
  );
}
