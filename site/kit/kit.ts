// The behaviour of the page without React. Nothing it imports needs React either.

import { layoutTree, NODE, treeLines, type StepNode } from "../../src/lib/tree";
import { EXAMPLES, findMatches, type KitExample, languageScore, MESSAGE } from "./data";

const LIMIT = 65536;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/** An element with its attributes and children. Text always goes in as text. */
function h(tag: string, attributes: Record<string, string | null> = {}, ...children: (Node | string)[]): HTMLElement {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) if (value !== null) el.setAttribute(name, value);
  el.append(...children);
  return el;
}
function icon(name: string): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "tr-icon");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#i-${name}`);
  svg.append(use);
  return svg;
}

// --- Theme: an attribute on <html>. The script in the head has already set the saved one. ---

const themes = document.querySelectorAll<HTMLInputElement>('input[name="theme"], input[name="theme-card"]');
function setTheme(theme: string): void {
  document.documentElement.dataset.theme = theme;
  for (const input of themes) input.checked = input.value === theme;
  try {
    localStorage.setItem("tron-theme", theme);
  } catch {
    // The choice lasts until the page is closed
  }
}
for (const input of themes) input.addEventListener("change", () => setTheme(input.value));
setTheme(document.documentElement.dataset.theme ?? "legacy");

// --- Toasts ---

function toast(message: string, undo?: () => void): void {
  const region = $("toasts");
  const leave = () => {
    el.remove();
    region.hidden = !region.childElementCount;
  };
  const el = h("div", { class: "tr-toast" }, h("p", { class: "tr-toast__text" }, message));
  if (undo) {
    const button = h("button", { type: "button", class: "tr-btn tr-btn--s" }, "Undo");
    button.addEventListener("click", () => {
      leave();
      undo();
    });
    el.append(button);
  }
  const close = h("button", { type: "button", class: "tr-btn tr-btn--ghost tr-btn--icon tr-btn--s", "aria-label": "Close" }, icon("x"));
  close.addEventListener("click", leave);
  el.append(close);
  region.replaceChildren(el);
  region.hidden = false;
  $("said").textContent = message;
  const wait = () => window.setTimeout(() => (el.matches(":hover, :focus-within") ? wait() : leave()), 6000);
  wait();
}

// --- History ---

interface Entry {
  example: KitExample;
  time: string;
}
let entries: Entry[] = [
  { example: EXAMPLES[5] as KitExample, time: "14:58" },
  { example: EXAMPLES[1] as KitExample, time: "14:31" },
];
let shown: Entry | null = entries[0] ?? null;

function drawHistory(): void {
  if (!entries.length) {
    $("history").replaceChildren(h("p", { class: "tr-muted" }, "Nothing here yet."));
    return;
  }
  const rows = entries.map((e) => {
    const open = h(
      "button",
      { type: "button", class: "tr-history__open", "aria-current": e === shown ? "true" : null },
      h("span", { class: "tr-history__title" }, e.example.value),
      " ",
      h("span", { class: "tr-history__meta" }, h("span", {}, e.example.status), " ", h("time", {}, e.time)),
    );
    open.addEventListener("click", () => show(e));
    const remove = h("button", { type: "button", class: "tr-btn tr-btn--ghost tr-btn--icon tr-btn--s", "aria-label": `Remove ${e.example.value}`, "data-tip": "Remove", "data-tip-at": "left" }, icon("x"));
    remove.addEventListener("click", () => {
      const before = entries;
      entries = entries.filter((x) => x !== e);
      drawHistory();
      $("new").focus();
      toast("Removed from the history.", () => {
        entries = before;
        drawHistory();
      });
    });
    return h("li", { class: "tr-history__item" }, open, remove);
  });
  $("history").replaceChildren(h("section", { "aria-label": "Today" }, h("h2", { class: "tr-history__day" }, "Today"), h("ul", { class: "tr-history__list" }, ...rows)));
}

$("clear").addEventListener("click", () => $<HTMLDialogElement>("ask").showModal());
$<HTMLDialogElement>("ask").addEventListener("close", (e) => {
  const dialog = e.currentTarget as HTMLDialogElement;
  if (dialog.returnValue === "yes") {
    entries = [];
    drawHistory();
    toast("History cleared.");
  }
  dialog.returnValue = "";
});

// --- The text, the work and the result ---

const text = $<HTMLTextAreaElement>("text");
function count(): void {
  const n = [...text.value].length;
  $("count").textContent = `${n.toLocaleString("en")} / ${LIMIT.toLocaleString("en")}`;
  $("count").dataset.over = String(n > LIMIT);
  $<HTMLButtonElement>("run").disabled = !text.value.trim() || n > LIMIT;
}
text.addEventListener("input", count);

let timer = 0;
function stop(): void {
  window.clearInterval(timer);
  $("work").hidden = true;
}
function run(): void {
  stop();
  const example = EXAMPLES.find((e) => e.text === text.value.trim());
  show(null);
  if (!example) return;
  let done = 0;
  const bar = $("work-bar");
  const draw = () => {
    bar.setAttribute("aria-valuenow", String(done));
    bar.style.setProperty("--tr-value", String(done / 100));
    $("work-value").textContent = `${done}%`;
  };
  draw();
  $("work").hidden = false;
  $("nothing").hidden = true;
  timer = window.setInterval(() => {
    done += 10;
    draw();
    if (done < 100) return;
    stop();
    const entry = { example, time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) };
    entries = [entry, ...entries];
    show(entry);
  }, 90);
}

function show(entry: Entry | null): void {
  shown = entry;
  $("result").hidden = !entry;
  $("nothing").hidden = !!entry;
  if (entry) {
    const { example } = entry;
    text.value = example.text;
    $("answer-title").textContent = example.title;
    $("answer").textContent = example.value;
    $("answer-about").textContent = example.about;
    open.clear();
    current = "in";
    drawTree();
    drawSteps(example.root);
  }
  count();
  drawHistory();
}

$("composer").addEventListener("submit", (e) => {
  e.preventDefault();
  run();
});
text.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) run();
  else if (e.key === "Escape") stop();
});
$("stop").addEventListener("click", stop);
$("new").addEventListener("click", () => {
  stop();
  text.value = "";
  show(null);
  text.focus();
});
$("open").addEventListener("click", () => $("file").click());
$<HTMLInputElement>("file").addEventListener("change", async (e) => {
  const file = (e.currentTarget as HTMLInputElement).files?.[0];
  if (!file) return;
  text.value = await file.text();
  count();
});
$("examples").append(
  ...EXAMPLES.map((e) => {
    const button = h("button", { type: "button", class: "tr-example" }, h("span", {}, e.label), " ", h("span", { class: "tr-example__text" }, e.text));
    button.addEventListener("click", () => {
      text.value = e.text;
      count();
      run();
    });
    return h("li", {}, button);
  }),
);
$("copy").addEventListener("click", async () => {
  const label = $("copy").querySelector("span") as HTMLElement;
  try {
    await navigator.clipboard.writeText($("answer").textContent ?? "");
    label.textContent = "Copied";
    $("said").textContent = "Copied to the clipboard";
  } catch {
    label.textContent = "Couldn’t copy";
  }
  window.setTimeout(() => (label.textContent = "Copy"), 2000);
});
$("share").addEventListener("click", () => toast("Link copied. The text is in the link, and nowhere else."));

// --- The step tree. lib/tree.ts says where the boxes go; this puts them there. ---

let pathOnly = false;
let current = "in";
let selected: string | null = null;
const open = new Set<string>();

function drawTree(): void {
  if (!shown) return;
  const { boxes, width, height } = layoutTree(shown.example.root, { pathOnly, open });
  if (!boxes.some((b) => b.node.id === current)) current = "in";
  const lines = treeLines(boxes);
  const canvas = $("tree");
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  for (const [kind, d] of [
    ["tr-tree__line", lines.other],
    ["tr-tree__line tr-tree__line--path", lines.path],
  ] as const) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("class", kind);
    path.setAttribute("d", d);
    svg.append(path);
  }
  const focus = (id: string | null | undefined) => {
    if (!id) return;
    current = id;
    drawTree();
    canvas.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  };
  canvas.replaceChildren(
    svg,
    ...boxes.map((b) => {
      const { node } = b;
      const button = h(
        "button",
        {
          type: "button",
          class: ["tr-node", node.onPath && "tr-node--path", node.answer && "tr-node--answer", node.group && "tr-node--group"].filter(Boolean).join(" "),
          tabindex: node.id === current ? "0" : "-1",
          "aria-pressed": node.group ? null : String(node.id === selected),
        },
        h("span", { class: "tr-node__head" }, h("span", { class: "tr-node__name" }, node.name), " ", h("span", { class: "tr-node__tag" }, node.group ? `×${node.group.length}` : (node.tag ?? ""))),
        " ",
        h("span", { class: "tr-node__text" }, node.group ? "Show all" : node.text),
      );
      button.style.left = `${b.x}px`;
      button.style.top = `${b.y}px`;
      button.addEventListener("click", () => {
        if (node.group) open.add(node.id);
        else selected = node.id;
        focus(node.group?.[0]?.id ?? node.id);
      });
      button.addEventListener("keydown", (e) => {
        const column = boxes.filter((x) => x.x === b.x);
        const at = column.indexOf(b);
        const to: Record<string, string | null | undefined> = {
          ArrowLeft: b.parent,
          ArrowRight: boxes.find((x) => x.parent === node.id)?.node.id,
          ArrowUp: column[at - 1]?.node.id,
          ArrowDown: column[at + 1]?.node.id,
        };
        if (!(e.key in to)) return;
        e.preventDefault();
        focus(to[e.key]);
      });
      return button;
    }),
  );
  canvas.style.minHeight = `${NODE.height}px`;
}
$("path-only").addEventListener("click", () => {
  pathOnly = !pathOnly;
  $("path-only").replaceChildren(icon(pathOnly ? "tree" : "filter"), pathOnly ? "Show All Texts" : "Show Path Only");
  drawTree();
});

function drawSteps(root: StepNode): void {
  const items: HTMLElement[] = [];
  for (let node: StepNode | undefined = root; node; node = node.children?.find((c) => c.onPath)) {
    const head = h("span", { class: "tr-steps__head" }, node.name);
    if (node.tag) head.append(h("span", { class: "tr-badge", "data-tone": "ok" }, node.tag.replace("✓ ", "")));
    items.push(h("li", { class: "tr-steps__item", "data-tone": node.answer ? "ok" : null }, head, h("span", { class: "tr-steps__text" }, node.text)));
  }
  $("steps").replaceChildren(...items);
}

// --- Identify: the marks are in a copy of the text, behind the text box ---

const message = $<HTMLTextAreaElement>("message");
function identify(active: string | null = null): void {
  const matches = findMatches(message.value);
  const pieces: (Node | string)[] = [];
  let at = 0;
  for (const m of matches) {
    if (m.start < at) continue;
    pieces.push(message.value.slice(at, m.start), h("mark", { "data-hl": String(m.color), "data-active": m.id === active ? "true" : null }, m.text));
    at = m.end;
  }
  $("marks").replaceChildren(...pieces, `${message.value.slice(at)}\n`);
  if (active !== null) return;
  $("matches").replaceChildren(
    ...matches.map((m) => {
      const bar = h("i");
      bar.style.setProperty("--tr-value", String(m.score));
      const li = h(
        "li",
        { class: "tr-match", "data-hl": String(m.color) },
        h("div", { class: "tr-match__head" }, h("h3", { class: "tr-match__name" }, m.name), h("span", { class: "tr-match__score" }, bar, `Rarity ${m.score.toFixed(2)}`)),
        h("div", { class: "tr-match__value" }, h("code", { class: "tr-mark" }, m.text)),
        h("ul", { class: "tr-tags", "aria-label": "Tags" }, ...m.tags.map((t) => h("li", {}, t))),
      );
      li.addEventListener("pointerenter", () => {
        li.dataset.active = "true";
        identify(m.id);
      });
      li.addEventListener("pointerleave", () => {
        delete li.dataset.active;
        identify("");
      });
      return li;
    }),
  );
}
message.value = MESSAGE;
message.addEventListener("input", () => identify());
message.addEventListener("scroll", () => $("marks").scrollTo(0, message.scrollTop));

// --- Language ---

const words = $<HTMLTextAreaElement>("words");
function judge(): void {
  const score = languageScore(words.value);
  const state = !words.value.trim() ? "empty" : score >= 0.75 ? "yes" : "no";
  const verdict = $("verdict");
  verdict.dataset.state = state;
  verdict.dataset.tone = { yes: "ok", no: "danger", empty: "neutral" }[state];
  verdict.querySelector(".tr-verdict__mark")?.replaceChildren(icon({ yes: "check", no: "x", empty: "info" }[state]));
  (verdict.querySelector(".tr-verdict__title") as HTMLElement).textContent = { yes: "It’s language", no: "It’s gibberish", empty: "Type some text" }[state];
  (verdict.querySelector(".tr-verdict__detail") as HTMLElement).textContent = state === "empty" ? "The verdict and the score show up here." : `${Math.round(score * 100)} points out of 100, by its letter pairs.`;
  $("score").dataset.tone = state === "yes" ? "ok" : "danger";
  (document.querySelector("#score .tr-meter__value") as HTMLElement).textContent = score.toFixed(2);
  const track = document.querySelector("#score .tr-meter__track") as HTMLElement;
  track.style.setProperty("--tr-value", String(score));
  track.setAttribute("aria-valuenow", score.toFixed(2));
}
words.addEventListener("input", judge);

// --- Settings ---

const DEFAULTS = [
  { name: "Names", words: 10735, on: true },
  { name: "Top 1,000 passwords", words: 999, on: false },
];
let lists = [...DEFAULTS];
function drawLists(): void {
  $("lists").hidden = !lists.length;
  $("lists").replaceChildren(
    ...lists.map((l) => {
      const toggle = h("input", { type: "checkbox", role: "switch", class: "tr-switch" }) as HTMLInputElement;
      toggle.checked = l.on;
      const remove = h("button", { type: "button", class: "tr-btn tr-btn--ghost tr-btn--icon tr-btn--s", "aria-label": `Remove ${l.name}`, "data-tip": "Remove", "data-tip-at": "left" }, icon("x"));
      remove.addEventListener("click", () => {
        lists = lists.filter((x) => x !== l);
        drawLists();
        $("new-words").focus();
      });
      return h("li", { class: "tr-rows__row" }, h("label", { class: "tr-check" }, toggle, h("span", { class: "tr-check__text" }, l.name)), h("span", { class: "tr-rows__meta" }, `${l.words.toLocaleString("en")} words`), remove);
    }),
  );
}
$("add-words").addEventListener("click", () => {
  const box = $<HTMLTextAreaElement>("new-words");
  const added = [...new Set(box.value.split("\n").map((w) => w.trim()))].filter(Boolean);
  if (!added.length) return box.focus();
  lists = [...lists, { name: `Typed: ${added[0]}`, words: added.length, on: true }];
  box.value = "";
  drawLists();
  toast(added.length === 1 ? "1 word added." : `${added.length} words added.`);
});
$("open-list").addEventListener("click", () => $("list-file").click());
$<HTMLInputElement>("list-file").addEventListener("change", async (e) => {
  const input = e.currentTarget as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const words = new Set((await file.text()).split("\n").map((w) => w.trim()).filter(Boolean));
  // So the same file can be opened again
  input.value = "";
  lists = [...lists, { name: file.name, words: words.size, on: true }];
  drawLists();
});
$("restore").addEventListener("click", () => {
  lists = [...DEFAULTS];
  drawLists();
});
const limit = $<HTMLInputElement>("limit");
const drawLimit = () => {
  limit.style.setProperty("--tr-value", String((limit.valueAsNumber - 1) / 59));
  limit.setAttribute("aria-valuetext", `${limit.value} seconds`);
  $("limit-value").textContent = `${limit.value} s`;
};
limit.addEventListener("input", drawLimit);
$("settings-form").addEventListener("submit", (e) => e.preventDefault());

show(shown);
identify();
judge();
drawLists();
drawLimit();
