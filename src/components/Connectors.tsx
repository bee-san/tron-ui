import { useRef } from "react";
import type { Vars } from "../lib/cx";
import { useOnScreen } from "../lib/motion";

export type LinkState = "live" | "open" | "fault";

export interface Connector {
  id: string;
  /** The port on the left. */
  from: string;
  /** The port on the right. */
  to: string;
  state: LinkState;
}

export interface ConnectorsProps {
  /** What is wired to what. */
  label: string;
  links: readonly Connector[];
  /** The ports on the right, from the top. The order of the links unless set, and then no lines cross. */
  outputs?: readonly string[];
  /** Makes the ports on the left buttons that connect and disconnect. */
  onToggle?: (id: string) => void;
}

const ROW = 32;
const TONES = { live: "accent", open: "neutral", fault: "danger" } as const;
const WORDS = { live: "connected", open: "open", fault: "fault" };

/** Two rows of ports with a trace from each to its partner. The turns are square, as on the Grid. */
export function Connectors({ label, links, outputs = links.map((l) => l.to), onToggle }: ConnectorsProps) {
  const height = Math.max(links.length, outputs.length) * ROW;
  const root = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(root);
  return (
    <div className="tr-links" ref={root} role="group" aria-label={label}>
      <ul className="tr-links__ports">
        {links.map((l) => (
          <li key={l.id}>
            {onToggle ? (
              <button type="button" className="tr-links__port" data-state={l.state} data-tone={TONES[l.state]} aria-pressed={l.state === "live"} aria-label={`${l.from} to ${l.to}, ${WORDS[l.state]}`} onClick={() => onToggle(l.id)}>
                {l.from}
              </button>
            ) : (
              <span className="tr-links__port" data-state={l.state} data-tone={TONES[l.state]}>
                {l.from}
                <span className="tr-sr">
                  {" "}
                  to {l.to}, {WORDS[l.state]}
                </span>
              </span>
            )}
          </li>
        ))}
      </ul>
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true" style={{ height } as Vars}>
        {links.map((l, i) => {
          const to = outputs.indexOf(l.to);
          if (to < 0) return null;
          const turn = 12 + (76 * (i + 0.5)) / links.length;
          const d = `M0 ${(i + 0.5) * ROW}H${turn}V${(to + 0.5) * ROW}H100`;
          return (
            <g key={l.id}>
              <path className="tr-links__trace" data-state={l.state} d={d} />
              {seen && l.state === "live" && <path className="tr-links__pulse" d={d} />}
            </g>
          );
        })}
      </svg>
      <ul className="tr-links__ports tr-links__ports--out" aria-hidden="true">
        {outputs.map((name) => {
          const state = links.find((l) => l.to === name)?.state ?? "open";
          return (
            <li key={name}>
              <span className="tr-links__port" data-state={state} data-tone={TONES[state]}>
                {name}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
