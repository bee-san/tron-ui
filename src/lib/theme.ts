import { useSyncExternalStore } from "react";
import { store } from "./storage";

export const THEMES = [
  { id: "legacy", name: "Legacy", note: "Cyan light on black glass" },
  { id: "clu", name: "CLU", note: "Orange, with wider cuts" },
  { id: "encom", name: "ENCOM", note: "Grey terminal, no glow" },
] as const;
export type Theme = (typeof THEMES)[number]["id"];

export const isTheme = (value: unknown): value is Theme => THEMES.some((t) => t.id === value);

function subscribe(changed: () => void): () => void {
  const observer = new MutationObserver(changed);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
function current(): Theme {
  const theme = document.documentElement.dataset.theme;
  return isTheme(theme) ? theme : "legacy";
}

/** Sets the page's theme and remembers it. */
export function setTheme(theme: Theme, storageKey = "tron-theme"): void {
  document.documentElement.dataset.theme = theme;
  store(storageKey, theme);
}

/** The page's theme, from data-theme on `<html>`, and a function that changes it. */
export function useTronTheme(storageKey = "tron-theme"): [Theme, (theme: Theme) => void] {
  const theme = useSyncExternalStore<Theme>(subscribe, current, () => "legacy");
  return [theme, (next) => setTheme(next, storageKey)];
}

/**
 * JavaScript for a `<script>` in the page's head: applies the saved theme and motion setting
 * before the first paint, so nothing flashes.
 */
export const bootScript = (themeKey = "tron-theme", motionKey = "tron-motion"): string =>
  `try{var d=document.documentElement,t=localStorage.getItem(${JSON.stringify(themeKey)});if(${JSON.stringify(THEMES.map((t) => t.id))}.includes(t))d.dataset.theme=t;if(localStorage.getItem(${JSON.stringify(motionKey)})==="off")d.dataset.motion="off"}catch(e){}`;
