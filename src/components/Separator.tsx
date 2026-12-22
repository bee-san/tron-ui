import type { ReactNode } from "react";

export interface SeparatorProps {
  /** Words in the middle of the line. */
  children?: ReactNode;
  /** @default "horizontal" */
  orientation?: "horizontal" | "vertical";
}

/** A line between two things. */
export function Separator({ children, orientation = "horizontal" }: SeparatorProps) {
  if (children) return <div className="tr-sep">{children}</div>;
  return orientation === "vertical" ? <span className="tr-sep tr-sep--vertical" role="separator" aria-orientation="vertical" /> : <hr className="tr-sep tr-sep--plain" />;
}
