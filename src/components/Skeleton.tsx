import type { CSSProperties } from "react";

export interface SkeletonProps {
  /** How many lines of text to stand in for.
   * @default 3 */
  lines?: number;
  /** The width of the last line.
   * @default "60%" */
  lastWidth?: CSSProperties["width"];
}

/** Stands in for text that is loading. Screen readers skip it: put aria-busy on the region it's in. */
export function Skeleton({ lines = 3, lastWidth = "60%" }: SkeletonProps) {
  return (
    <div className="tr-skeleton" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <div className="tr-skeleton__line" key={i} style={i === lines - 1 && lines > 1 ? { width: lastWidth } : undefined} />
      ))}
    </div>
  );
}
