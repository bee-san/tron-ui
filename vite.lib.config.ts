import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const src = path.resolve(import.meta.dirname, "src");

// One file per module, so an app only bundles the components it imports.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    minify: false,
    lib: { entry: path.join(src, "index.ts"), formats: ["es"] },
    rollupOptions: {
      external: /^react(-dom)?($|\/)/,
      output: { preserveModules: true, preserveModulesRoot: src, entryFileNames: "[name].js", banner: '"use client";' },
    },
  },
});
