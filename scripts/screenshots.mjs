// Takes the README's pictures and the social card from the built site: npm run screenshots

import path from "node:path";
import { launch } from "./browser.mjs";
import { serve } from "./serve.mjs";

const root = path.resolve(import.meta.dirname, "..");
const server = await serve();
const browser = await launch();

async function shoot(file, { theme = "legacy", width = 1440, height = 900, at = "", mode, hide = "", page: url = "", wait = 4000 }) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  await page.evaluateOnNewDocument((t) => localStorage.setItem("tron-theme", t), theme);
  await page.goto(server.url + url, { waitUntil: "networkidle0" });
  if (hide) await page.addStyleTag({ content: `${hide} { display: none !important; }` });
  if (mode) await page.evaluate((m) => document.querySelector(`.board input[value=${m}]`).click(), mode);
  if (at) await page.$eval(at, (e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 16));
  await new Promise((done) => setTimeout(done, wait));
  await page.screenshot({ path: path.join(root, file) });
  await page.close();
  console.log(file);
}

await shoot("docs/home.png", {});
await shoot("docs/grid-control.png", { at: ".board", height: 1240 });
await shoot("docs/grid-control-clu.png", { at: ".board", height: 1240, theme: "clu", mode: "pursuit" });
await shoot("docs/grid-control-encom.png", { at: ".board", height: 1240, theme: "encom" });
await shoot("docs/ciphey-kit.png", { at: "#ciphey-kit", height: 1240 });
await shoot("site/public/card.png", { width: 1200, height: 630, hide: ".tr-header, .hero__install, .hero .tr-actions, .hero__pitch" });

await browser.close();
server.close();
