import { useId, useState, type ReactNode } from "react";

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: readonly AccordionItem[];
  /** Lets more than one be open.
   * @default false */
  multiple?: boolean;
  /** The ids open at first. */
  defaultOpen?: readonly string[];
  /** The titles' level in the page's outline.
   * @default 3 */
  level?: 2 | 3 | 4;
}

/** Sections that open under their titles. */
export function Accordion({ items, multiple = false, defaultOpen = [], level = 3 }: AccordionProps) {
  const base = useId();
  const [open, setOpen] = useState<readonly string[]>(defaultOpen);
  const Heading = `h${level}` as const;
  return (
    <div className="tr-accordion">
      {items.map((item) => {
        const isOpen = open.includes(item.id);
        return (
          <div className="tr-accordion__item" key={item.id}>
            <Heading className="tr-accordion__heading">
              <button
                type="button"
                className="tr-accordion__button"
                id={`${base}-${item.id}-button`}
                aria-expanded={isOpen}
                aria-controls={`${base}-${item.id}-panel`}
                disabled={item.disabled}
                onClick={() => setOpen(isOpen ? open.filter((id) => id !== item.id) : multiple ? [...open, item.id] : [item.id])}
              >
                {item.title}
              </button>
            </Heading>
            <div role="region" className="tr-accordion__panel" id={`${base}-${item.id}-panel`} aria-labelledby={`${base}-${item.id}-button`} hidden={!isOpen}>
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
