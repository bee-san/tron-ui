import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { readStored, store } from "./storage";

export type Motion = "auto" | "off";

/** Set by TronRoot, so a panel can be still while the page around it moves. */
export const MotionContext = createContext<Motion>("auto");

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(changed: () => void): () => void {
  const query = window.matchMedia(QUERY);
  const observer = new MutationObserver(changed);
  query.addEventListener("change", changed);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  return () => {
    query.removeEventListener("change", changed);
    observer.disconnect();
  };
}
const still = () => window.matchMedia(QUERY).matches || document.documentElement.dataset.motion === "off";

/**
 * True when things should hold still: the system asks for less motion, `<html>` has
 * data-motion="off", or a TronRoot around the component has motion="off". The stylesheet
 * follows the same three; use this for what CSS can't reach, such as a canvas.
 */
export function useReducedMotion(): boolean {
  const scope = useContext(MotionContext);
  const page = useSyncExternalStore(subscribe, still, () => false);
  return scope === "off" || page;
}

/** The page's own motion switch: sets data-motion on `<html>` and remembers it. */
export function useMotionSetting(storageKey = "tron-motion"): [Motion, (motion: Motion) => void] {
  const motion = useSyncExternalStore<Motion>(
    subscribe,
    () => (document.documentElement.dataset.motion === "off" ? "off" : "auto"),
    () => "auto",
  );
  return [
    motion,
    (next) => {
      if (next === "off") document.documentElement.dataset.motion = "off";
      else delete document.documentElement.dataset.motion;
      store(storageKey, next === "off" ? "off" : null);
    },
  ];
}

export const storedMotion = (storageKey = "tron-motion"): Motion => (readStored(storageKey) === "off" ? "off" : "auto");

/** Calls `tick` every `ms` while `on`, except in a hidden tab. */
export function useTicker(tick: () => void, ms: number, on = true): void {
  const latest = useRef(tick);
  useEffect(() => {
    latest.current = tick;
  });
  useEffect(() => {
    if (!on) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) latest.current();
    }, ms);
    return () => window.clearInterval(timer);
  }, [ms, on]);
}

/** Calls `draw` on animation frames, at most `fps` a second, while `on`. */
export function useFrames(draw: (seconds: number) => void, on: boolean, fps = 30): void {
  const latest = useRef(draw);
  useEffect(() => {
    latest.current = draw;
  });
  useEffect(() => {
    if (!on) return;
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 1000 / fps - 2) return;
      last = now;
      latest.current(now / 1000);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [on, fps]);
}

/** Whether the element is on screen, so an instrument below the fold costs nothing. */
export function useOnScreen(ref: RefObject<Element | null>): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => setSeen(entries.at(-1)?.isIntersecting ?? false), { rootMargin: "80px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return seen;
}
