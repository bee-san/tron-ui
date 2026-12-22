import type { Tone, Vars } from "../lib/cx";

export interface SpinnerProps {
  /** Pixels across.
   * @default 20 */
  size?: number;
  tone?: Tone;
  /** Says what is being waited for. Without it the spinner is decoration. */
  label?: string;
}

/** Two arcs of a disc, turning, for a wait without a known end. */
export function Spinner({ size = 20, tone, label }: SpinnerProps) {
  return <span className="tr-spinner" data-tone={tone} style={{ "--tr-size": `${size}px` } as Vars} role={label ? "status" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}
