// Writes a shadcn registry: one JSON file for each component, with its source and what it needs,
// so `npx shadcn add <url>` copies it in. node build-registry.mjs <dir>

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const out = path.resolve(process.argv[2] ?? "dist-site/r");
const site = "https://bee-san.github.io/tron-ui/r";
const read = (file) => readFileSync(path.join(root, file), "utf8");
const slug = (name) => name.replace(/(?<=[a-z])(?=[A-Z])/g, "-").toLowerCase();
mkdirSync(out, { recursive: true });

/** Every file in src that `file` imports, and what those import. */
function needs(file, found = new Set()) {
  if (found.has(file)) return found;
  found.add(file);
  for (const [, to] of read(file).matchAll(/from "(\.\.?\/[^"]+)"/g)) {
    const base = path.posix.join(path.posix.dirname(file), to);
    const next = [`${base}.tsx`, `${base}.ts`].find((f) => {
      try {
        return read(f) !== undefined;
      } catch {
        return false;
      }
    });
    if (!next) throw new Error(`${file} imports ${to}, which isn't there`);
    needs(next, found);
  }
  return found;
}

// The registry's own aliases don't fit files that import each other by relative paths, so each
// file says where it goes
const entry = (file) => ({ path: file, type: "registry:file", target: file.replace(/^(src|css)\//, (_, dir) => (dir === "css" ? "components/tron-ui/css/" : "components/tron-ui/")), content: read(file) });
const css = readdirSync(path.join(root, "css")).filter((f) => f.endsWith(".css")).map((f) => entry(`css/${f}`));

function write(name, title, files, more = {}) {
  const item = { $schema: "https://ui.shadcn.com/schema/registry-item.json", name, type: "registry:item", title, files, ...more };
  writeFileSync(path.join(out, `${name}.json`), JSON.stringify(item));
}

// Fonts are binary, which a registry can't carry
write("styles", "Tokens and styles", css, { docs: "Import components/tron-ui/css/tron.css once. For the typefaces, get the css/fonts folder from https://github.com/bee-san/tron-ui, or set --tr-font-ui and --tr-font-mono to fonts of your own and leave fonts.css out." });
const names = readdirSync(path.join(root, "src/components")).map((f) => f.replace(".tsx", "")).filter((n) => n !== "ChartFrame");
for (const name of names) write(slug(name), name, [...needs(`src/components/${name}.tsx`)].map(entry), { registryDependencies: [`${site}/styles.json`] });
write("all", "Every component", [...needs("src/index.ts")].map(entry), { registryDependencies: [`${site}/styles.json`] });
console.log(`registry: ${names.length + 2} items`);
