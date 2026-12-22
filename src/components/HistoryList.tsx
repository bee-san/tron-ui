import { useState } from "react";
import { IconButton } from "./IconButton";

export interface HistoryEntry {
  id: string;
  title: string;
  /** How it went: "Base64 → Base64". */
  status: string;
  /** As it should read. */
  time: string;
  /** For machines, as in `<time datetime>`. */
  dateTime?: string;
}

export interface HistoryListProps {
  /** One group a day, the newest first. */
  days: readonly { label: string; entries: readonly HistoryEntry[] }[];
  onOpen: (id: string) => void;
  /** Adds a remove button to each entry. */
  onRemove?: (id: string) => void;
  /** The entry that is open. */
  current?: string | null;
  /** Adds a search field.
   * @default false */
  searchable?: boolean;
}

/** What was done before, by day. */
export function HistoryList({ days, onOpen, onRemove, current, searchable = false }: HistoryListProps) {
  const [find, setFind] = useState("");
  const query = find.trim().toLowerCase();
  const shown = days.map((d) => ({ ...d, entries: d.entries.filter((e) => `${e.title} ${e.status}`.toLowerCase().includes(query)) })).filter((d) => d.entries.length);
  return (
    <nav className="tr-history" aria-label="History">
      {searchable && <input type="search" className="tr-input" aria-label="Search history" placeholder="Search history…" value={find} onChange={(e) => setFind(e.target.value)} />}
      {shown.map((day) => (
        <section key={day.label} aria-label={day.label}>
          <h3 className="tr-history__day">{day.label}</h3>
          <ul className="tr-history__list">
            {day.entries.map((e) => (
              <li className="tr-history__item" key={e.id}>
                <button type="button" className="tr-history__open" aria-current={e.id === current || undefined} onClick={() => onOpen(e.id)}>
                  <span className="tr-history__title">{e.title}</span>{" "}
                  <span className="tr-history__meta">
                    <span>{e.status}</span>{" "}
                    <time dateTime={e.dateTime}>{e.time}</time>
                  </span>
                </button>
                {onRemove && <IconButton icon="x" size="s" tip="left" label={`Remove ${e.title}`} onClick={() => onRemove(e.id)} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!shown.length && <p className="tr-muted">{query ? "No matches." : "Nothing here yet."}</p>}
    </nav>
  );
}
