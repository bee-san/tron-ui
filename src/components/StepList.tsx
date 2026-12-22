import type { ReactNode } from "react";
import type { Tone } from "../lib/cx";
import { Badge } from "./Badge";

export interface Step {
  id: string;
  name: ReactNode;
  /** What the step made. */
  text?: ReactNode;
  /** A badge next to the name. */
  status?: string;
  tone?: Tone;
}

export interface StepListProps {
  /** Names the list for screen readers. */
  label: string;
  steps: readonly Step[];
}

/** Numbered steps from top to bottom, for when there is one way and no tree. */
export function StepList({ label, steps }: StepListProps) {
  return (
    <ol className="tr-steps" aria-label={label}>
      {steps.map((s) => (
        <li className="tr-steps__item" key={s.id} data-tone={s.tone}>
          <span className="tr-steps__head">
            {s.name}
            {s.status && <Badge tone={s.tone}>{s.status}</Badge>}
          </span>
          {s.text && <span className="tr-steps__text">{s.text}</span>}
        </li>
      ))}
    </ol>
  );
}
