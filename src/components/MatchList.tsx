import type { ReactNode } from "react";
import type { Vars } from "../lib/cx";
import { CopyButton } from "./CopyButton";

export interface Match {
  id: string;
  /** What it is: "Email address". */
  name: string;
  /** The part of the text. */
  text: string;
  /** How specific the format is, from 0 to 1. */
  score?: number;
  tags?: readonly string[];
  /** The colour it has in the Highlighter. */
  color?: 1 | 2 | 3 | 4 | 5 | 6;
  /** A sentence, a link, more buttons. */
  detail?: ReactNode;
}

export interface MatchListProps {
  /** Names the list for screen readers. */
  label: string;
  matches: readonly Match[];
  /** The match someone is pointing at. */
  active?: string | null;
  /** Called as the pointer or the focus goes over the matches, so their marks can light up. */
  onPoint?: (id: string | null) => void;
  /** What the score is called.
   * @default "Rarity" */
  scoreLabel?: string;
}

/** What was found in a text, one card for each. */
export function MatchList({ label, matches, active, onPoint, scoreLabel = "Rarity" }: MatchListProps) {
  return (
    <ul className="tr-matches" aria-label={label}>
      {matches.map((m) => (
        <li className="tr-match" key={m.id} data-hl={m.color} data-active={m.id === active || undefined} onPointerEnter={() => onPoint?.(m.id)} onPointerLeave={() => onPoint?.(null)} onFocus={() => onPoint?.(m.id)} onBlur={() => onPoint?.(null)}>
          <div className="tr-match__head">
            <h3 className="tr-match__name">{m.name}</h3>
            {m.score !== undefined && (
              <span className="tr-match__score">
                <i style={{ "--tr-value": m.score } as Vars} />
                {scoreLabel} {m.score.toFixed(2)}
              </span>
            )}
          </div>
          <div className="tr-match__value">
            <code className="tr-mark">{m.text}</code>
            <CopyButton text={m.text} size="s" variant="ghost" />
          </div>
          {m.tags && (
            <ul className="tr-tags" aria-label="Tags">
              {m.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
          {m.detail}
        </li>
      ))}
    </ul>
  );
}
