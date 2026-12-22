import type { ReactNode } from "react";
import type { Tone } from "../lib/cx";

export interface TimelineEvent {
  id: string;
  /** As it should read: "Cycle 41" or "14:02". */
  time: string;
  title: ReactNode;
  detail?: ReactNode;
  tone?: Tone;
}

export interface TimelineProps {
  /** Says what the events are, for screen readers. */
  label: string;
  events: readonly TimelineEvent[];
  /** The id of the event happening now. The ones after it are dimmed. */
  current?: string;
}

/** Events in order, along one ribbon. */
export function Timeline({ label, events, current }: TimelineProps) {
  return (
    <ol className="tr-timeline" aria-label={label}>
      {events.map((e) => (
        <li className="tr-timeline__item" key={e.id} data-tone={e.tone} aria-current={e.id === current ? "step" : undefined}>
          <span className="tr-timeline__time">{e.time}</span>
          <p className="tr-timeline__title">{e.title}</p>
          {e.detail && <p className="tr-timeline__detail">{e.detail}</p>}
        </li>
      ))}
    </ol>
  );
}
