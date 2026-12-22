import type { ComponentType } from "react";
import type { Demos } from "./gallery";

// The snippet on the page is the file that draws the demo above it, so it can't be wrong
const modules = import.meta.glob<{ default: ComponentType }>("./demos/*.tsx", { eager: true });
const sources = import.meta.glob<string>("./demos/*.tsx", { eager: true, query: "?raw", import: "default" });

export const DEMOS: Demos = Object.fromEntries(Object.entries(modules).map(([file, m]) => [file.replace(/^.*\/|\.tsx$/g, ""), { Demo: m.default, code: sources[file] ?? "" }]));
