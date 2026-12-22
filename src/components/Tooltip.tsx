import { cloneElement, useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";

export interface TooltipProps {
  /** A few words. Anything needed to use the control belongs on the page instead. */
  label: ReactNode;
  /** One element that takes the focus, such as a button. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  /** Milliseconds of hovering before it shows. The keyboard doesn't wait.
   * @default 300 */
  delay?: number;
}

/** A note on hover and keyboard focus. Escape hides it. It's drawn over everything, clear of the window's edges. */
export function Tooltip({ label, children, delay = 300 }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);
  const show = (wait: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), wait);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };
  useLayoutEffect(() => () => window.clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    const el = tip.current;
    const at = anchor.current?.firstElementChild?.getBoundingClientRect();
    if (!open || !el || !at) return;
    // The top layer, where there is one: no overflow or clip can cut it off
    el.showPopover?.();
    const { width, height } = el.getBoundingClientRect();
    const above = at.top - height - 8;
    el.style.top = `${above > 4 ? above : at.bottom + 8}px`;
    el.style.left = `${Math.max(8, Math.min(at.left + at.width / 2 - width / 2, document.documentElement.clientWidth - width - 8))}px`;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", hide, { capture: true, once: true });
    return () => {
      el.hidePopover?.();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", hide, { capture: true });
    };
  }, [open]);
  return (
    <span className="tr-tooltip-anchor" ref={anchor} onPointerEnter={(e) => e.pointerType !== "touch" && show(delay)} onPointerLeave={hide} onFocus={() => show(0)} onBlur={hide}>
      {cloneElement(children, { "aria-describedby": id })}
      <span className="tr-tooltip" role="tooltip" id={id} ref={tip} popover="manual" hidden={!open}>
        {label}
      </span>
    </span>
  );
}
