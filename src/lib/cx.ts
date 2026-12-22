/** Joins class names, leaving out the falsy ones. */
export const cx = (...parts: (string | false | null | undefined)[]): string => parts.filter(Boolean).join(" ");

/** `accent` is the theme's light, `danger` its enemy. A tone also colours what is inside it. */
export type Tone = "accent" | "ok" | "warn" | "danger" | "neutral";

export const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

/** Where `value` is between `min` and `max`, from 0 to 1. */
export const fraction = (value: number, min: number, max: number): number => (max === min ? 0 : clamp((value - min) / (max - min), 0, 1));

/** A style object that may carry custom properties. */
export type Vars = React.CSSProperties & Record<`--${string}`, string | number | undefined>;
