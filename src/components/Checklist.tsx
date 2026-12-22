import type { ReactNode } from "react";
import { Checkbox } from "./Checkbox";
import { Progress } from "./Progress";

export interface ChecklistItem {
  id: string;
  label: ReactNode;
  detail?: ReactNode;
  disabled?: boolean;
}

export interface ChecklistProps {
  /** What the list is for. */
  label: ReactNode;
  items: readonly ChecklistItem[];
  /** The ids that are done. */
  done: readonly string[];
  onChange: (done: string[]) => void;
}

/** Things to do before a launch, and how many are left. */
export function Checklist({ label, items, done, onChange }: ChecklistProps) {
  const count = items.filter((i) => done.includes(i.id)).length;
  return (
    <div className="tr-checklist">
      <Progress label={label} value={count} max={items.length} valueText={`${count} of ${items.length}`} tone={count === items.length ? "ok" : undefined} />
      <ul className="tr-checklist__list">
        {items.map((item) => (
          <li key={item.id}>
            <Checkbox
              label={item.label}
              hint={item.detail}
              disabled={item.disabled}
              checked={done.includes(item.id)}
              onChange={(e) => onChange(e.target.checked ? [...done, item.id] : done.filter((id) => id !== item.id))}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
