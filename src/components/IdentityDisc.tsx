import { useRef, type ReactNode } from "react";
import { clamp, type Tone, type Vars } from "../lib/cx";
import { useOnScreen } from "../lib/motion";

export interface DiscRing {
  label: string;
  /** From 0 to 100. */
  value: number;
  tone?: Tone;
}

export interface IdentityDiscProps {
  /** Whose disc it is. */
  label: string;
  /** Up to four, from the outside in. */
  rings: readonly DiscRing[];
  /** What’s in the middle. */
  children?: ReactNode;
  /** Turns the rims.
   * @default true */
  spin?: boolean;
  /** Pixels across.
   * @default 200 */
  size?: number;
  tone?: Tone;
}

/** Everything a program is, on one disc: a ring for each reading. */
export function IdentityDisc({ label, rings, children, spin = true, size, tone }: IdentityDiscProps) {
  const root = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(root);
  return (
    <div className="tr-disc" ref={root} data-spin={spin && seen} data-tone={tone} style={{ "--tr-size": size && `${size}px` } as Vars} role="img" aria-label={`${label}. ${rings.map((r) => `${r.label} ${Math.round(r.value)}%`).join(", ")}`}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <g className="tr-disc__spin">
          <circle className="tr-disc__rim" cx="100" cy="100" r="96" pathLength="100" strokeDasharray="22 3 40 3 9 3 17 3" />
        </g>
        {rings.map((ring, i) => {
          const r = 86 - i * 11;
          return (
            <g key={ring.label} strokeWidth="5" data-tone={ring.tone}>
              <circle className="tr-disc__track" cx="100" cy="100" r={r} />
              <circle className="tr-disc__ring" cx="100" cy="100" r={r} pathLength="100" strokeDasharray="100 200" strokeDashoffset={100 - clamp(ring.value, 0, 100)} transform="rotate(-90 100 100)" />
            </g>
          );
        })}
        <g className="tr-disc__spin tr-disc__spin--back">
          <circle className="tr-disc__rim" cx="100" cy="100" r={78 - (rings.length - 1) * 11} pathLength="100" strokeDasharray="46 4 6 4 36 4" />
        </g>
      </svg>
      <div className="tr-disc__core" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}
