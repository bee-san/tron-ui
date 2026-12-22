import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Tone, Vars } from "../lib/cx";
import { useOnScreen, useReducedMotion } from "../lib/motion";

export interface CountdownProps {
  /** What it counts down to. */
  label: ReactNode;
  /** Seconds to start from. A new number starts it again. */
  seconds: number;
  /** @default true */
  running?: boolean;
  /** Seconds taken off per second. 2 runs twice as fast.
   * @default 1 */
  rate?: number;
  /** Names for the parts of the wait, from the first to the last. The current one is lit. */
  stages?: readonly string[];
  /** Turns to the warn tone with this many seconds left. */
  warnAt?: number;
  /** Turns to the danger tone with this many seconds left. */
  dangerAt?: number;
  onEnd?: () => void;
  /** The largest the digits get, in any CSS length. They shrink to fit. */
  size?: string;
}

const two = (n: number) => String(n).padStart(2, "0");

/** The time as words: "1 hour 4 minutes", or seconds in the last minute. */
export function timeInWords(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const part = (n: number, unit: string) => (n ? `${n} ${unit}${n === 1 ? "" : "s"}` : "");
  if (s < 60) return part(s, "second") || "0 seconds";
  return [part(Math.floor(s / 3600), "hour"), part(Math.floor((s % 3600) / 60), "minute")].filter(Boolean).join(" ");
}

/** A clock that runs out. Screen readers can read it at any time, and it doesn't interrupt them every second. */
export function Countdown({ label, seconds, running = true, rate = 1, stages, warnAt, dangerAt, onEnd, size }: CountdownProps) {
  const [left, setLeft] = useState(seconds);
  const [from, setFrom] = useState(seconds);
  if (from !== seconds) {
    setFrom(seconds);
    setLeft(seconds);
  }
  const calm = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(root);
  const slow = calm || !seen;
  const ended = useRef(onEnd);
  useEffect(() => {
    ended.current = onEnd;
  });
  const over = left <= 0;
  useEffect(() => {
    if (!running || over) return;
    let last = performance.now();
    const timer = window.setInterval(
      () => {
        const now = performance.now();
        const passed = ((now - last) / 1000) * rate;
        last = now;
        setLeft((l) => Math.max(0, l - passed));
      },
      slow ? 1000 : 100,
    );
    return () => window.clearInterval(timer);
  }, [running, rate, slow, over]);
  useEffect(() => {
    if (over) ended.current?.();
  }, [over]);

  const tone: Tone | undefined = dangerAt !== undefined && left <= dangerAt ? "danger" : warnAt !== undefined && left <= warnAt ? "warn" : undefined;
  const whole = Math.floor(left);
  const digits = `${two(Math.floor(whole / 3600))}:${two(Math.floor((whole % 3600) / 60))}:${two(whole % 60)}`;
  const stage = stages ? Math.min(stages.length - 1, Math.floor((1 - left / (seconds || 1)) * stages.length)) : -1;
  return (
    <div className="tr-count" ref={root} data-tone={tone} style={{ "--tr-count-size": size } as Vars}>
      <span className="tr-count__label">{label}</span>
      <div role="timer" aria-label={`${timeInWords(left)} left`}>
        <div className="tr-count__digits" aria-hidden="true">
          {[...digits].map((d, i) => (
            <span key={i} className={d === ":" ? "tr-count__sep" : undefined}>
              {d}
            </span>
          ))}
          {!calm && <span className="tr-count__small">{Math.floor((left - whole) * 10)}</span>}
        </div>
      </div>
      {stages && (
        <ol className="tr-count__stages">
          {stages.map((name, i) => (
            <li key={name} data-past={i < stage || undefined} aria-current={i === stage ? "step" : undefined}>
              {name}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
