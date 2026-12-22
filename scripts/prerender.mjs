// Writes each page's HTML into the built files, so the text is there before any script runs.

import { readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const { boot, pages } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);

for (const file of [...pages.map((p) => p.file), "kit/index.html"]) {
  const at = path.join(root, "dist-site", file);
  const html = pages.find((p) => p.file === file)?.html ?? "";
  const page = readFileSync(at, "utf8");
  if (!page.includes("<!--boot-->")) throw new Error(`${file} has no place for the theme script`);
  // Functions, because a string's $ signs would be read as patterns
  writeFileSync(at, page.replace("<!--boot-->", () => boot).replace("<!--app-->", () => html));
  console.log(`${file}: ${(html.length / 1024).toFixed(0)} KB of HTML`);
}
rmSync(path.join(root, "dist-ssr"), { recursive: true });
