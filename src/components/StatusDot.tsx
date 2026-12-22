import type { ReactNode } from "react";
import type { Tone } from "../lib/cx";

export interface StatusDotProps {
  /** The state in words. The dot alone doesn't say enough. */
  children: ReactNode;
  /** Sets the colour and the shape: a disc, a triangle, a diamond or a ring.
   * @default "ok" */
  tone?: Tone;
  /** Blinks slowly.
   * @default false */
  pulse?: boolean;
}

/** A light with its state next to it. */
export function StatusDot({ children, tone = "ok", pulse = false }: StatusDotProps) {
  return (
    <span className="tr-dot" data-tone={tone} data-pulse={pulse || undefined}>
      <span className="tr-dot__light" aria-hidden="true" />
      {children}
    </span>
  );
}
