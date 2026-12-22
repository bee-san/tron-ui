import type { ReactNode } from "react";
import { Icon } from "./Icon";

export interface VerdictProps {
  /** `null` while there is nothing to judge. */
  value: boolean | null;
  title: ReactNode;
  /** Why. */
  children?: ReactNode;
}

const LOOK = { yes: ["ok", "check"], no: ["danger", "x"], empty: ["neutral", "info"] } as const;

/** Yes or no, and why. It’s read out when it changes. */
export function Verdict({ value, title, children }: VerdictProps) {
  const state = value === null ? "empty" : value ? "yes" : "no";
  const [tone, icon] = LOOK[state];
  return (
    <div className="tr-verdict" data-state={state} data-tone={tone} role="status">
      <span className="tr-verdict__mark">
        <Icon name={icon} />
      </span>
      <div>
        <p className="tr-verdict__title">{title}</p>
        {children && <div className="tr-verdict__detail">{children}</div>}
      </div>
    </div>
  );
}
