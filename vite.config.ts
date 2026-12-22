import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { propsPlugin } from "./scripts/props.ts";

const here = import.meta.dirname;
const page = (name: string) => path.resolve(here, "site", name, "index.html");

// The showcase. The library's own build is vite.lib.config.ts.
export default defineConfig(({ isSsrBuild }) => ({
  root: path.resolve(here, "site"),
  base: "/tron-ui/",
  plugins: [react(), propsPlugin()],
  resolve: { alias: { "@bee-san/tron-ui": path.resolve(here, "src/index.ts") } },
  build: {
    outDir: path.resolve(here, isSsrBuild ? "dist-ssr" : "dist-site"),
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rollupOptions: isSsrBuild ? {} : { input: { home: page("."), components: page("components"), docs: page("docs"), kit: page("kit") } },
  },
  test: {
    root: here,
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/setup.ts"],
    css: false,
  },
}));
