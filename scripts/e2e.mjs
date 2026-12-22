// Checks the built site in Chrome: axe in every theme, the things jsdom can't do (dialogs,
// layout, canvas, reduced motion, no JavaScript), and that nothing lands in the console.
//
//   npm run build:site && npm run e2e
//   npm run e2e -- https://bee-san.github.io/tron-ui/    the live site

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { launch } from "./browser.mjs";
import { serve } from "./serve.mjs";

const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const live = process.argv[2];
const server = live ? { url: live, close() {} } : await serve();
const browser = await launch();
const PAGES = { home: "", components: "components/", docs: "docs/" };
const THEMES = ["legacy", "clu", "encom"];
let failed = 0;
let passed = 0;

async function check(name, run) {
  const page = await browser.newPage();
  const problems = [];
  page.on("console", (m) => ["error", "warn"].includes(m.type()) && problems.push(`console ${m.type()}: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`uncaught: ${e}`));
  page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} for ${r.url()}`));
  page.on("request", (r) => !r.url().startsWith(new URL(server.url).origin) && !/^(data|blob|about):/.test(r.url()) && problems.push(`asked another site: ${r.url()}`));
  await page.setViewport({ width: 1280, height: 900 });
  try {
    await run(page);
  } catch (e) {
    problems.push(String(e.message ?? e));
  }
  // A frozen page doesn't close either
  await Promise.race([page.close(), wait(5000)]);
  if (problems.length) {
    failed++;
    console.log(`FAIL ${name}\n  ${[...new Set(problems)].join("\n  ")}`);
  } else {
    passed++;
    console.log(`ok   ${name}`);
  }
}
const open = (page, path) => page.goto(server.url + path, { waitUntil: "networkidle0", timeout: 60_000 });
const assert = (ok, message) => {
  if (!ok) throw new Error(message);
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

for (const [name, path] of Object.entries(PAGES))
  for (const theme of THEMES)
    await check(`axe: ${name}, ${theme}`, async (page) => {
      // Still, so nothing is caught halfway through a fade
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await page.evaluateOnNewDocument((t) => localStorage.setItem("tron-theme", t), theme);
      await open(page, path);
      assert((await page.evaluate(() => document.documentElement.dataset.theme)) === theme, "the saved theme isn't on");
      await page.evaluate(axe);
      const found = await page.evaluate(async () => {
        const { violations } = await window.axe.run(document, { resultTypes: ["violations"] });
        return violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].target} ${v.nodes[0].failureSummary.split("\n")[1] ?? ""}`);
      });
      assert(!found.length, found.join("\n  "));
    });

for (const width of [320, 390, 768, 1440])
  await check(`fits a window ${width} wide`, async (page) => {
    await page.setViewport({ width, height: 800 });
    for (const path of Object.values(PAGES)) {
      await open(page, path);
      const over = await page.evaluate(() => {
        const room = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth <= room) return null;
        const wide = [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > room + 1);
        return `${document.documentElement.scrollWidth} > ${room}: ${wide.slice(0, 4).map((e) => `${e.localName}.${e.getAttribute("class")}`).join(", ")}`;
      });
      assert(!over, `/${path} ${over}`);
    }
  });

await check("the hero and the dashboard are there, and running", async (page) => {
  await open(page, "");
  assert((await page.$eval("h1", (e) => e.textContent)).includes("TRON UI"), "no title");
  await page.$eval(".board", (e) => e.scrollIntoView());
  const read = () =>
    page.evaluate(() => {
      const canvas = document.querySelector(".tr-arena canvas");
      // From a copy, because reading the arena's own canvas would slow it down
      const copy = new OffscreenCanvas(canvas.width, canvas.height).getContext("2d", { willReadFrequently: true });
      copy.drawImage(canvas, 0, 0);
      const { data } = copy.getImageData(0, 0, canvas.width, canvas.height);
      let sum = 0;
      let lit = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum = (sum * 31 + data[i] + data[i + 1]) % 1_000_003;
        if (data[i + 1] > 180) lit++;
      }
      return { sum, lit, clock: document.querySelector(".tr-count__digits").textContent, night: document.querySelector(".board__bar p").textContent };
    });
  await wait(1500);
  const a = await read();
  await wait(2500);
  const b = await read();
  assert(a.lit > 500, `the arena is dark: ${a.lit} lit pixels`);
  assert(a.sum !== b.sum && a.clock !== b.clock && a.night !== b.night, `something stands still: ${JSON.stringify([a, b])}`);
});

await check("the match runs on at every size", async (page) => {
  for (const [width, height, path] of [
    [360, 740, ""],
    [768, 1024, ""],
    [390, 844, "components/"],
  ]) {
    await page.setViewport({ width, height });
    await open(page, path);
    await page.$eval(".tr-arena", (e) => e.scrollIntoView({ block: "center" }));
    for (let i = 0; i < 12; i++) {
      await wait(500);
      const answer = await Promise.race([page.evaluate(() => true), wait(8000)]);
      assert(answer, `/${path} froze at ${width} wide`);
    }
  }
});

await check("a breach raises the alarm, and Rinzler can be derezzed and brought back", async (page) => {
  await open(page, "");
  await page.click(".board input[value=breach]");
  await page.waitForFunction(() => document.querySelector(".board [role=alert]").textContent.includes("OUTER WALL"));
  const button = await page.waitForSelector("::-p-aria([name='Derez Rinzler'][role='button'])");
  await button.click();
  await page.waitForSelector("dialog[open]");
  assert((await page.evaluate(() => document.activeElement.textContent)) === "Let him ride", "the focus isn't on the way out");
  // The browser's own Escape, and its own focus return
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog[open]"));
  assert((await page.evaluate(() => document.activeElement.textContent)) === "Derez Rinzler", "the focus didn't come back");
  await page.keyboard.press("Enter");
  await page.waitForSelector("dialog[open]");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelectorAll(".riders li").length === 3);
  await (await page.waitForSelector("::-p-aria([name='Bring him back'][role='button'])")).click();
  await page.waitForFunction(() => document.querySelectorAll(".riders li").length === 4);
});

await check("the theme switch changes the page, and the next page too", async (page) => {
  await open(page, "");
  const colour = () => page.evaluate(() => getComputedStyle(document.querySelector(".tr-btn--primary")).backgroundColor);
  const cyan = await colour();
  await page.click(".tr-header input[value=clu]");
  await page.waitForFunction(() => document.documentElement.dataset.theme === "clu");
  // Fades over, so on a slow machine it can take a few frames
  await page.waitForFunction((was) => getComputedStyle(document.querySelector(".tr-btn--primary")).backgroundColor !== was, { timeout: 10_000 }, cyan);
  for (const path of ["docs/", "components/"]) {
    await open(page, path);
    assert((await page.evaluate(() => document.documentElement.dataset.theme)) === "clu", `/${path} forgot`);
  }
});

const running = () => document.getAnimations().filter((a) => a.playState === "running").map((a) => a.animationName ?? a.transitionProperty);
await check("reduced motion stops everything", async (page) => {
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  for (const path of Object.values(PAGES)) {
    await open(page, path);
    await wait(500);
    const left = await page.evaluate(running);
    assert(!left.length, `/${path} still runs ${[...new Set(left)]}`);
  }
  await open(page, "");
  await page.$eval(".tr-arena", (e) => e.scrollIntoView({ block: "center" }));
  await wait(500);
  const picture = () => page.$eval(".tr-arena canvas", (c) => c.toDataURL());
  const before = await picture();
  assert(before.length > 10_000, "the still is empty");
  await wait(1200);
  assert(before === (await picture()), "the arena moves");
});
await check("the motion switch stops everything, and is remembered", async (page) => {
  await open(page, "");
  assert((await page.evaluate(running)).length > 0, "nothing was moving to begin with");
  await (await page.waitForSelector("::-p-aria([name='Motion'][role='switch'])")).click();
  await wait(400);
  assert(!(await page.evaluate(running)).length, "something still runs");
  await open(page, "components/");
  await wait(400);
  assert(!(await page.evaluate(running)).length, "the next page forgot");
});

await check("the text is there without JavaScript", async (page) => {
  await page.setJavaScriptEnabled(false);
  for (const [path, words] of [
    ["", ["TRON UI", "Grid Control", "Watch log", "Step Tree", "npm i "]],
    ["components/", ["Step Tree", "Light Grid", "@bee-san/tron-ui"]],
    ["docs/", ["Installation", "--tr-accent", "data-motion"]],
  ]) {
    await page.goto(server.url + path);
    const text = await page.evaluate(() => document.body.textContent);
    for (const word of words) assert(text.includes(word), `/${path} lacks "${word}"`);
  }
});

await check("the pieces of a tool answer to clicks and keys", async (page) => {
  await open(page, "components/");
  const has = (selector, words) => page.waitForFunction((at, w) => document.querySelector(at)?.textContent.includes(w), { timeout: 8000 }, selector, words);
  await page.click("#example-grid .tr-example");
  await has("#example-grid .gallery__stage", "Picked: One program");

  // Runs to the end by itself, and stops before it when asked
  const send = "#composer .tr-btn--primary";
  await page.click(send);
  await page.waitForSelector("#composer [role=progressbar]");
  await page.focus("#composer textarea");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#composer [role=progressbar]"));
  await page.click(send);
  await page.waitForSelector("#composer [role=progressbar]");
  await page.waitForFunction(() => !document.querySelector("#composer [role=progressbar]"), { timeout: 15_000 });

  const boxes = () => page.$$eval("#step-tree .tr-node", (all) => all.length);
  assert((await page.$$eval("#step-tree .tr-node--path", (all) => all.length)) === 3, "the way isn't three boxes");
  const before = await boxes();
  await page.click("#step-tree .tr-node--group");
  await page.waitForFunction(() => !document.querySelector("#step-tree .tr-node--group"));
  assert((await boxes()) === before + 2, "the group didn't open");

  await page.type("#history-list input[type=search]", "relay");
  await page.waitForFunction(() => document.querySelectorAll("#history-list .tr-history__open").length === 1);
  await has("#history-list .tr-history__open", "Loose relay");
});

await check("the HTML tabs look the same without React", async (page) => {
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await open(page, "components/");
  const names = ["button", "token-field", "highlighter", "meter", "card", "theme-switcher", "composer", "example-grid", "result-card", "step-tree", "step-list", "history-list", "match-list", "verdict", "word-lists", "form"];
  const parts = [];
  for (const name of names) {
    await page.evaluate((id) => [...document.querySelectorAll(`#${id} [role=tab]`)].find((t) => t.textContent === "HTML").click(), name);
    await page.waitForFunction((id) => document.querySelector(`#${id} [role=tabpanel]:not([hidden]) pre`)?.textContent.startsWith("<"), {}, name);
    parts.push(
      await page.evaluate((id) => {
        const stage = document.querySelector(`#${id} .gallery__stage`);
        const { paddingLeft, paddingRight } = getComputedStyle(stage);
        return {
          id,
          html: document.querySelector(`#${id} [role=tabpanel]:not([hidden]) pre`).textContent,
          width: stage.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight),
          height: stage.firstElementChild.getBoundingClientRect().height,
        };
      }, name),
    );
  }
  // Only the two stylesheets and this site's line height for headings, and no script
  await page.setContent(
    `<!doctype html><html lang="en" data-theme="legacy"><head><title>Plain</title><link rel="stylesheet" href="${server.url}fonts.css"><link rel="stylesheet" href="${server.url}tron.css"><style>h3 { line-height: 1.3 }</style></head><body class="tr-root tr-crt"><main>${parts.map((p) => `<section data-part="${p.id}" style="width: ${p.width}px">${p.html}</section>`).join("")}</main></body></html>`,
  );
  // The layout asks for the fonts, so it comes first
  await page.evaluate(() => document.body.offsetHeight && document.fonts.ready);
  for (const { id, height } of parts) {
    const now = await page.$eval(`[data-part="${id}"]`, (e) => e.firstElementChild.getBoundingClientRect().height);
    assert(Math.abs(now - height) <= 1, `${id} is ${now} high, and ${height} with React`);
  }
});

await check("the cut corners have a fallback", async (page) => {
  await open(page, "docs/");
  const old = await page.evaluate(async (url) => {
    const sheet = await (await fetch(url)).text();
    // The other branch, as a browser without corner-shape sees it
    return sheet.replaceAll("@supports (corner-shape: bevel)", "@supports (no-such: thing)").replaceAll("@supports not (corner-shape: bevel)", "@supports (display: block)");
  }, `${server.url}tron.css`);
  assert(old.includes("no-such"), "tron.css has no cut corners");
  await page.setContent(`<style>${old}</style><body class="tr-root"><button class="tr-btn">Go</button></body>`);
  assert((await page.$eval(".tr-btn", (e) => getComputedStyle(e).clipPath)).startsWith("polygon"), "the button isn't cut");
});

await browser.close();
server.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
