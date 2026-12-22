// Puts the stylesheets into one file each and the fonts next to them: node build-css.mjs <dir>

import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const css = path.resolve(import.meta.dirname, "../css");
const out = path.resolve(process.argv[2] ?? "dist");
mkdirSync(out, { recursive: true });
const all = readFileSync(path.join(css, "tron.css"), "utf8").replace(/@import "(.+?)";\n?/g, (_, file) => `${readFileSync(path.join(css, file), "utf8")}\n`);
writeFileSync(path.join(out, "tron.css"), all);
cpSync(path.join(css, "fonts.css"), path.join(out, "fonts.css"));
cpSync(path.join(css, "fonts"), path.join(out, "fonts"), { recursive: true });
console.log(`tron.css: ${(all.length / 1024).toFixed(1)} KB`);
