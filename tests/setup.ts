import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

/** What the system asks for. Tests change it with `prefer({ less: true })`. */
const system = { less: false, listeners: new Set<() => void>() };
export function prefer({ less }: { less: boolean }): void {
  system.less = less;
  for (const tell of system.listeners) tell();
}

window.matchMedia = ((query: string) => ({
  media: query,
  get matches() {
    return query.includes("reduced-motion") && system.less;
  },
  addEventListener: (_: string, tell: () => void) => system.listeners.add(tell),
  removeEventListener: (_: string, tell: () => void) => system.listeners.delete(tell),
})) as unknown as typeof window.matchMedia;

// jsdom has no layout, so nothing to observe, and no canvas
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("ResizeObserver", Observer);
vi.stubGlobal("IntersectionObserver", Observer);
HTMLCanvasElement.prototype.getContext = () => null;
Element.prototype.scrollTo = () => {};

// The parts of <dialog> jsdom leaves out. The real thing is tested in Chrome, in scripts/e2e.mjs.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
  this.querySelector<HTMLElement>("button, input")?.focus();
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false;
};

// Nor popovers, though it does hide closed ones
HTMLElement.prototype.showPopover ??= function (this: HTMLElement) {
  this.style.display = "block";
};
HTMLElement.prototype.hidePopover ??= function (this: HTMLElement) {
  this.style.display = "";
};

beforeEach(() => {
  prefer({ less: false });
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.motion;
});
afterEach(cleanup);
