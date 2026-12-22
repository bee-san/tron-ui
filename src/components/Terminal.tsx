import { useEffect, useRef, useState } from "react";
import type { Tone, Vars } from "../lib/cx";

export interface TerminalLine {
  id: string | number;
  text: string;
  time?: string;
  tone?: Tone;
}

export interface TerminalProps {
  /** Names the log for screen readers. */
  label: string;
  lines: readonly TerminalLine[];
  /** Adds a prompt, and gets each command typed at it. */
  onCommand?: (command: string) => void;
  /** @default ">" */
  prompt?: string;
  /** Reads new lines out. Switch it off for a log that never stops.
   * @default true */
  announce?: boolean;
  /** The height of the log, in any CSS unit.
   * @default "14rem" */
  height?: string;
}

/** A log that follows its last line, until someone scrolls up to read. With `onCommand` it takes commands, and the up arrow brings back the last ones. */
export function Terminal({ label, lines, onCommand, prompt = ">", announce = true, height }: TerminalProps) {
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const [draft, setDraft] = useState("");
  const past = useRef<string[]>([]);
  const at = useRef(0);
  useEffect(() => {
    if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines]);
  return (
    <div className="tr-term" style={{ "--tr-height": height } as Vars}>
      <div
        className="tr-term__log"
        ref={log}
        role="log"
        aria-label={label}
        aria-live={announce ? "polite" : "off"}
        tabIndex={0}
        onScroll={(e) => {
          const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
          follow.current = scrollHeight - scrollTop - clientHeight < 24;
        }}
      >
        {lines.map((line) => (
          <p className="tr-term__line" key={line.id} data-tone={line.tone}>
            {line.time && <span className="tr-term__time">{line.time}</span>}
            <span>{line.text}</span>
          </p>
        ))}
      </div>
      {onCommand && (
        <form
          className="tr-term__form"
          onSubmit={(e) => {
            e.preventDefault();
            const command = draft.trim();
            if (!command) return;
            past.current.push(command);
            at.current = past.current.length;
            follow.current = true;
            onCommand(command);
            setDraft("");
          }}
        >
          <span aria-hidden="true">{prompt}</span>
          <input
            className="tr-term__input"
            aria-label={`${label}: command`}
            value={draft}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault();
              at.current = Math.max(0, Math.min(past.current.length, at.current + (e.key === "ArrowUp" ? -1 : 1)));
              setDraft(past.current[at.current] ?? "");
            }}
          />
        </form>
      )}
    </div>
  );
}
