import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface TabItem {
  id: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  /** Names the set of tabs for screen readers. */
  label: string;
  items: readonly TabItem[];
  /** The open tab, if you keep track of it yourself. */
  value?: string;
  /** The tab open at first. The first one unless set. */
  defaultValue?: string;
  onChange?: (id: string) => void;
}

/** Panels that take turns. Left and Right change the tab, Home and End go to the ends. */
export function Tabs({ label, items, value, defaultValue, onChange }: TabsProps) {
  const base = useId();
  const [own, setOwn] = useState(defaultValue ?? items.find((i) => !i.disabled)?.id);
  const open = value ?? own;
  const tabs = useRef(new Map<string, HTMLButtonElement>());
  const choose = (id: string) => {
    setOwn(id);
    onChange?.(id);
  };
  const move = (e: KeyboardEvent) => {
    const usable = items.filter((i) => !i.disabled);
    const at = usable.findIndex((i) => i.id === open);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: usable.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = usable[(to + usable.length) % usable.length];
    if (!next) return;
    choose(next.id);
    tabs.current.get(next.id)?.focus();
  };
  return (
    <div className="tr-tabs">
      <div className="tr-tabs__list" role="tablist" aria-label={label}>
        {items.map((item) => (
          <button
            key={item.id}
            ref={(el) => {
              if (el) tabs.current.set(item.id, el);
              else tabs.current.delete(item.id);
            }}
            type="button"
            role="tab"
            className="tr-tabs__tab"
            id={`${base}-${item.id}-tab`}
            aria-controls={`${base}-${item.id}-panel`}
            aria-selected={item.id === open}
            tabIndex={item.id === open ? 0 : -1}
            disabled={item.disabled}
            onClick={() => choose(item.id)}
            onKeyDown={move}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div key={item.id} role="tabpanel" className="tr-tabs__panel" id={`${base}-${item.id}-panel`} aria-labelledby={`${base}-${item.id}-tab`} hidden={item.id !== open} tabIndex={0}>
          {item.id === open && item.content}
        </div>
      ))}
    </div>
  );
}
