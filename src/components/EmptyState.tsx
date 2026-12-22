import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: ReactNode;
  /** What to do about it. */
  children?: ReactNode;
  /** A button that does it. */
  action?: ReactNode;
}

/** Says why there is nothing here, and what to do next. */
export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="tr-empty">
      <p className="tr-empty__title">{title}</p>
      {children}
      {action}
    </div>
  );
}
