import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import hooks from "eslint-plugin-react-hooks";
import globals from "globals";
import ts from "typescript-eslint";

export default defineConfig(
  { ignores: ["dist", "dist-site", "dist-ssr", "node_modules"] },
  js.configs.recommended,
  ts.configs.recommended,
  hooks.configs.flat.recommended,
  // Parts of the scripts run in the page
  { files: ["scripts/**", "*.js", "*.ts"], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  { rules: { "@typescript-eslint/no-unused-vars": ["error", { varsIgnorePattern: "^_", argsIgnorePattern: "^_" }] } },
);
