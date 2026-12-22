import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { THEMES } from "../src";

const root = path.resolve(import.meta.dirname, "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const sheets = readdirSync(path.join(root, "css")).filter((f) => f.endsWith(".css"));
const css = sheets.map((f) => read(`css/${f}`)).join("\n");

const tokens = (selector: string): Map<string, string> => {
  const block = read("css/tokens.css").split(`${selector} {`)[1]?.split("\n}")[0] ?? "";
  return new Map([...block.matchAll(/(--tr-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1] as string, m[2] as string]));
};
const themes = THEMES.map((t) => [t.id, tokens(`[data-theme="${t.id}"]`)] as const);

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string | undefined, b: string | undefined): number {
  if (!a?.startsWith("#") || !b?.startsWith("#")) throw new Error(`not colours: ${a}, ${b}`);
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

describe.each(themes)("the %s theme", (_, theme) => {
  it("sets every token legacy sets", () => {
    expect([...theme.keys()].sort()).toEqual([...(themes[0]?.[1].keys() ?? [])].sort());
  });

  it("has text at 4.5:1 or more on every surface", () => {
    for (const ink of ["ink", "muted", "accent", "ok", "warn", "danger"])
      for (const surface of ["sunken", "bg", "surface", "raised"]) expect(contrast(theme.get(`--tr-${ink}`), theme.get(`--tr-${surface}`)), `${ink} on ${surface}`).toBeGreaterThanOrEqual(4.5);
  });

  it("has text at 4.5:1 or more on its fills and highlights", () => {
    for (const fill of ["accent", "ok", "warn", "danger"]) expect(contrast(theme.get(`--tr-on-${fill}`), theme.get(`--tr-${fill}`)), `on ${fill}`).toBeGreaterThanOrEqual(4.5);
    for (let i = 1; i <= 6; i++) expect(contrast(theme.get("--tr-ink"), theme.get(`--tr-hl-${i}`)), `highlight ${i}`).toBeGreaterThanOrEqual(4.5);
  });

  it("has control edges at 3:1 or more", () => {
    for (const surface of ["sunken", "bg", "surface"]) expect(contrast(theme.get("--tr-edge"), theme.get(`--tr-${surface}`)), `edge on ${surface}`).toBeGreaterThanOrEqual(3);
  });
});

describe("the stylesheet", () => {
  it("has every class the components and the plain page use", () => {
    const files = [...readdirSync(path.join(root, "src/components")).map((f) => `src/components/${f}`), "site/kit/index.html", "site/kit/kit.ts"];
    const used = new Set(files.flatMap((f) => [...read(f).matchAll(/\btr-[a-z]+(?:__[a-z]+|--[a-z]+|-[a-z]+)*/g)].map((m) => m[0])));
    // Built from a prop, so only the start is in the source
    for (const variant of ["primary", "ghost", "s", "l", "icon"]) used.add(`tr-btn--${variant}`);
    const missing = [...used].filter((c) => !css.includes(`.${c}`) && !css.includes(`--${c}`) && !css.includes(`@keyframes ${c}`));
    // Hooks for scripts and names that need no style of their own
    expect(missing).toEqual([]);
  });

  it("only uses tokens that exist", () => {
    const set = new Set([...css.matchAll(/(--tr-[\w-]+)\s*:/g)].map((m) => m[1]));
    // Set by the components, each with a fallback in the stylesheet
    const given = ["--tr-value", "--tr-at", "--tr-away", "--tr-level", "--tr-size", "--tr-height", "--tr-ratio", "--tr-flash", "--tr-count-size", "--tr-hl"];
    const used = new Set([...css.matchAll(/var\((--tr-[\w-]+)/g)].map((m) => m[1] as string));
    expect([...used].filter((t) => !set.has(t) && !given.includes(t))).toEqual([]);
  });

  it("asks nobody else for anything", () => {
    expect(css).not.toMatch(/https?:|\/\//);
  });
});
