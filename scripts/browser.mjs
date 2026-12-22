// Finds Chrome: CHROME, or where Linux, a GitHub runner and macOS keep it.

import { existsSync } from "node:fs";
import puppeteer from "puppeteer-core";

const PLACES = ["/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];

export function launch() {
  const executablePath = process.env.CHROME ?? PLACES.find((p) => existsSync(p));
  if (!executablePath) throw new Error("No Chrome found. Set CHROME to its path.");
  return puppeteer.launch({ executablePath, args: ["--no-sandbox"] });
}
