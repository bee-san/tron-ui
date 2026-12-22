import { useEffect, useState, type ReactNode } from "react";
import { Button, CUE_NAMES, Kbd, playCue, setSound, Switch, Tabs, THEMES, useMotionSetting } from "@bee-san/tron-ui";
import tokensCss from "../../css/tokens.css?raw";
import { Code } from "../parts/Code";
import { BASE, Frame, REPO } from "../parts/Frame";
import { INSTALL, TARBALL } from "../version";

const SITE = "https://bee-san.github.io/tron-ui/";

/** The custom properties of one block of tokens.css. */
const tokensIn = (selector: string): [string, string][] => {
  const block = tokensCss.slice(tokensCss.indexOf(selector)).split("}")[0] ?? "";
  return [...block.matchAll(/(--tr-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1] as string, m[2] as string]);
};
const VALUES = THEMES.map((t) => new Map(tokensIn(`[data-theme="${t.id}"] {`)));

const WHAT: Record<string, string> = {
  "--tr-sunken": "Inside fields, logs and charts",
  "--tr-bg": "The page",
  "--tr-surface": "Panels",
  "--tr-raised": "Tooltips, toasts, keys",
  "--tr-ink": "Text",
  "--tr-muted": "Quieter text",
  "--tr-hairline": "Lines that separate",
  "--tr-edge": "Lines around something to press",
  "--tr-accent": "The light: links, focus, what’s on",
  "--tr-on-accent": "Text on the light",
  "--tr-ok": "Went well",
  "--tr-warn": "Look at this soon",
  "--tr-danger": "Hostile",
  "--tr-glow": "How much everything glows, from 0",
  "--tr-scan": "How dark the scanlines are",
  "--tr-cut": "The size of the cut corners",
};

const SECTIONS = [
  ["introduction", "Introduction"],
  ["installation", "Installation"],
  ["without-react", "Without React"],
  ["theming", "Theming"],
  ["motion", "Motion"],
  ["sound", "Sound"],
  ["accessibility", "Accessibility"],
  ["browsers", "Browsers"],
] as const;

function Section({ id, children }: { id: (typeof SECTIONS)[number][0]; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="docs__section">
      <h2 id={`${id}-title`}>{SECTIONS.find((s) => s[0] === id)?.[1]}</h2>
      {children}
    </section>
  );
}

const USE = `import { Button, Card, TronRoot } from "@bee-san/tron-ui";
import "@bee-san/tron-ui/fonts.css";
import "@bee-san/tron-ui/tron.css";

export function App() {
  return (
    <TronRoot theme="legacy" crt>
      <Card title="Hangar 3" meta="Level 12">
        <Button variant="primary">Open the doors</Button>
      </Card>
    </TronRoot>
  );
}`;

const PLAIN = `<!doctype html>
<html lang="en" data-theme="legacy">
  <head>
    <link rel="stylesheet" href="fonts.css">
    <link rel="stylesheet" href="tron.css">
  </head>
  <body class="tr-root tr-crt">
    <section class="tr-card">
      <div class="tr-card__head">
        <h2 class="tr-card__title">Hangar 3</h2>
        <span class="tr-card__meta">Level 12</span>
      </div>
      <div class="tr-card__body">
        <button type="button" class="tr-btn tr-btn--primary">Open the doors</button>
        <button type="button" class="tr-btn" data-tone="danger">Derez</button>
      </div>
    </section>
  </body>
</html>`;

const OWN = `[data-theme="isle"] {
  --tr-bg: #04070d;
  --tr-surface: #0a1019;
  --tr-hairline: #1a2c4a;
  --tr-edge: #4a76b8;
  --tr-accent: #8fbcff;
  --tr-on-accent: #04101f;
  --tr-glow: 0.5;
  --tr-cut: 6px;
}`;

const HOOK = `import { bootScript, useTronTheme } from "@bee-san/tron-ui";

const [theme, setTheme] = useTronTheme(); // "legacy" | "clu" | "encom"

// In the head of a page you render yourself, so the saved theme is there before the first paint
<script dangerouslySetInnerHTML={{ __html: bootScript() }} />`;

const MOTION = `.my-alarm {
  animation: my-blink calc(var(--tr-beat) * 2) steps(1, end) infinite;
}
@media (prefers-reduced-motion: reduce) {
  .my-alarm { animation: none; }
}
[data-motion="off"] .my-alarm { animation: none; }`;

const SOUND = `import { playCue, setSound } from "@bee-san/tron-ui";

setSound(true); // from a click: browsers keep the audio paused until one
playCue("confirm");`;

const KEYS: readonly [string, readonly (string | readonly string[])[], string][] = [
  ["Tabs", ["←", "→", "Home", "End"], "Change the tab"],
  ["StepTree", ["←", "→", "↑", "↓"], "Go to the parent, the first child, or the box above or below"],
  ["Charts", ["←", "→"], "Move the cursor from point to point"],
  ["Dialog", ["Esc"], "Close it. The focus goes back to where it was"],
  ["AlertDialog", ["Esc"], "The same as Cancel"],
  ["Tooltip", ["Esc"], "Hide it"],
  ["Composer", [["Ctrl", "Enter"], "Esc"], "Run, and stop"],
  ["TokenField", ["Enter", "Backspace"], "Add a word, and take the last one back"],
  ["Terminal", ["↑", "↓"], "Bring back an earlier command"],
];

/** How strong the colour is against the page, by WCAG's formula. */
function contrast(a: string, b: string): number {
  const light = (hex: string) => {
    const [r = 0, g = 0, bl = 0] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [light(a), light(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function Sound() {
  const [on, setOn] = useState(false);
  useEffect(() => () => setSound(false), []);
  return (
    <div className="tr-actions docs__try">
      <Switch
        label="Sound"
        checked={on}
        onChange={(e) => {
          setSound(e.target.checked);
          setOn(e.target.checked);
        }}
      />
      {CUE_NAMES.map((cue) => (
        <Button key={cue} size="s" icon="sound" disabled={!on} onClick={() => playCue(cue)}>
          {cue}
        </Button>
      ))}
    </div>
  );
}

export function Docs() {
  const [motion, setMotion] = useMotionSetting();
  return (
    <Frame page="docs">
      <div className="page page--side">
        <nav className="side" aria-label="Docs">
          <ul>
            {SECTIONS.map(([id, name]) => (
              <li key={id}>
                <a href={`#${id}`}>{name}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="page__body docs">
          <h1>Docs</h1>

          <Section id="introduction">
            <p>
              TRON UI is a set of React components for screens that watch something: alarms, telemetry, control rooms. They look like the Grid of <cite>Tron: Legacy</cite>. Surfaces are black glass, edges are thin lines, and only what matters is lit. Your side glows cyan and the other side glows orange.
            </p>
            <p>
              The look is all in one CSS file of classes and custom properties. The components put those classes on native elements and add the behaviour. A site without React can use the same file and write the classes itself.
            </p>
            <p>
              It’s MIT licensed, and meant to be taken apart. Copy a component into your project and change it.
            </p>
          </Section>

          <Section id="installation">
            <Tabs
              label="Ways to install"
              items={[
                {
                  id: "npm",
                  label: "As a package",
                  content: (
                    <>
                      <p>The package is on the GitHub releases page, not on npm. The address has the version in it, so your lockfile stays true.</p>
                      <Code label="Install command" code={INSTALL} />
                      <p>It needs React 18 or 19 and nothing else. Then import the styles once, and put a TronRoot around the page:</p>
                      <Code label="First page" code={USE} />
                    </>
                  ),
                },
                {
                  id: "copy",
                  label: "Copy it in",
                  content: (
                    <>
                      <p>With the shadcn command, which copies a component, what it needs and the stylesheets into your project:</p>
                      <Code label="Copy one component" code={`npx shadcn@latest add ${SITE}r/step-tree.json`} />
                      <p>
                        <code>r/all.json</code> has every one of them. The names are the ones in the addresses of the <a href={`${BASE}components/`}>components page</a>.
                      </p>
                      <p>
                        By hand, take the file from <a href={`${REPO}/tree/main/src/components`}>src/components</a>, the files it imports, and the <a href={`${REPO}/tree/main/css`}>css</a> folder. They import each other by relative paths, so keep the folders as they are.
                      </p>
                    </>
                  ),
                },
                {
                  id: "css",
                  label: "Only the CSS",
                  content: (
                    <>
                      <p>
                        Take <a href={`${BASE}tron.css`}>tron.css</a>, and <a href={`${BASE}fonts.css`}>fonts.css</a> with the <code>fonts</code> folder next to it. Both are in the package too, under <code>dist</code>:
                      </p>
                      <Code label="Get the files" code={`curl -L ${TARBALL} | tar xz\nls package/dist/tron.css package/dist/fonts.css package/dist/fonts`} />
                    </>
                  ),
                },
              ]}
            />
          </Section>

          <Section id="without-react">
            <p>
              Every class starts with <code>tr-</code> and every custom property with <code>--tr-</code>, so nothing meets your own names. Put <code>tr-root</code> on the body, or on the one panel that should have the look.
            </p>
            <Code label="A page without React" code={PLAIN} />
            <ul>
              <li>
                <strong>Tone</strong> is an attribute: <code>data-tone="danger"</code>, or accent, ok, warn or neutral. It also colours what’s inside.
              </li>
              <li>
                <strong>State</strong> comes from the attributes that screen readers use: <code>aria-pressed</code>, <code>aria-selected</code>, <code>aria-expanded</code>, <code>aria-current</code>, <code>aria-invalid</code>.
              </li>
              <li>
                <strong>Amounts</strong> are custom properties: set <code>--tr-value</code> from 0 to 1 on a progress bar, a meter or a slider.
              </li>
              <li>
                <strong>Dialogs</strong> are native: <code>{`<dialog class="tr-dialog">`}</code> and <code>showModal()</code>.
              </li>
            </ul>
            <p>
              The HTML tab of each <a href={`${BASE}components/`}>component</a> has its markup. The <a href={`${BASE}kit/`}>page without React</a> puts a whole tool together, with <a href={`${REPO}/blob/main/site/kit/kit.ts`}>its script</a>. For the step tree’s layout, take <a href={`${REPO}/blob/main/src/lib/tree.ts`}>lib/tree.ts</a>, which doesn’t need React either.
            </p>
          </Section>

          <Section id="theming">
            <p>
              A theme is <code>data-theme</code> on <code>{`<html>`}</code>, or on any element for only that part of the page.
            </p>
            <ul className="docs__themes">
              {THEMES.map((t) => (
                <li key={t.id} data-theme={t.id} className="tr-root">
                  <span className="tr-spinner" aria-hidden="true" />
                  <span>
                    <strong>{t.name}</strong> <code>{t.id}</code>
                    <br />
                    <span className="tr-muted">{t.note}</span>
                  </span>
                </li>
              ))}
            </ul>
            <h3>Tokens</h3>
            <div className="props" tabIndex={0} role="group" aria-label="Theme tokens">
              <table className="tr-table">
                <thead>
                  <tr>
                    <th scope="col">Token</th>
                    <th scope="col">For</th>
                    {THEMES.map((t) => (
                      <th scope="col" key={t.id}>
                        {t.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(WHAT).map(([token, what]) => (
                    <tr key={token}>
                      <th scope="row">
                        <code>{token}</code>
                      </th>
                      <td>{what}</td>
                      {VALUES.map((values, i) => {
                        const value = values.get(token) ?? "";
                        return (
                          <td key={THEMES[i]?.id}>
                            <span className="docs__swatch">
                              {value.startsWith("#") && <span style={{ background: value }} />}
                              <code>{value}</code>
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h3>Your own theme</h3>
            <p>
              Give the tokens new values under a name of your own. What you leave out stays as it is in legacy. The rest are in <a href={`${REPO}/blob/main/css/tokens.css`}>tokens.css</a>.
            </p>
            <Code label="A theme" code={OWN} />
            <h3>Switching</h3>
            <p>
              <code>ThemeSwitcher</code> does it for you. To do it yourself:
            </p>
            <Code label="Switching the theme" code={HOOK} />
          </Section>

          <Section id="motion">
            <p>
              Things move when that tells you something: a wave that runs is live, an edge that flashes is an alarm. Every blink runs on one clock, <code>--tr-beat</code>, so alarms stay in step. <code>AlertFlash</code> won’t go over three flashes a second whatever rate you ask for.
            </p>
            <p>
              All of it stops for people who ask their system for less motion, and for <code>data-motion="off"</code> on <code>{`<html>`}</code> or a TronRoot. Loops end, changes are instant, and the light cycles hold still where they are. Nothing disappears: the resting style of each component is its finished state.
            </p>
            <div className="docs__try">
              <Switch label="Motion on this site" checked={motion !== "off"} onChange={(e) => setMotion(e.target.checked ? "auto" : "off")} />
            </div>
            <p>For your own animations, follow the same clock and the same switches:</p>
            <Code label="An animation that follows the rules" code={MOTION} />
            <p>
              Canvas and script can ask <code>useReducedMotion()</code>.
            </p>
          </Section>

          <Section id="sound">
            <p>Four short cues, made with Web Audio as they play. There are no sound files. They’re off until you switch them on, and no component plays one by itself.</p>
            <Sound />
            <Code label="Playing a cue" code={SOUND} />
          </Section>

          <Section id="accessibility">
            <ul>
              <li>Controls are native elements where HTML has one: button, input, select, dialog, details.</li>
              <li>Every state has a word, an icon or a shape as well as its colour. The ENCOM theme has no colour at all, and is a good test of that.</li>
              <li>Charts take the arrow keys, and read out each point.</li>
              <li>The focus ring is white, two pixels wide and clear of the component’s own light.</li>
              <li>Each component’s demo is checked with axe in the tests. The built pages are checked again in Chrome, in all three themes, at phone and desktop widths.</li>
            </ul>
            <h3>Contrast</h3>
            <p>Text needs 4.5 to 1, and the edge of a control 3 to 1. Against a panel, in each theme:</p>
            <div className="props" tabIndex={0} role="group" aria-label="Contrast">
              <table className="tr-table">
                <thead>
                  <tr>
                    <th scope="col">Token</th>
                    {THEMES.map((t) => (
                      <th scope="col" key={t.id} data-align="end">
                        {t.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {["--tr-ink", "--tr-muted", "--tr-accent", "--tr-ok", "--tr-warn", "--tr-danger", "--tr-edge"].map((token) => (
                    <tr key={token}>
                      <th scope="row">
                        <code>{token}</code>
                      </th>
                      {VALUES.map((values, i) => (
                        <td key={THEMES[i]?.id} data-align="end">
                          {contrast(values.get(token) ?? "#000000", values.get("--tr-surface") ?? "#000000").toFixed(1)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h3>Keys</h3>
            <p>Beyond Tab, Enter and Space:</p>
            <div className="props" tabIndex={0} role="group" aria-label="Keys">
              <table className="tr-table">
                <tbody>
                  {KEYS.map(([name, keys, what]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      <td>
                        <span className="tr-actions">
                          {keys.map((k) => (
                            <Kbd key={String(k)} keys={k} />
                          ))}
                        </span>
                      </td>
                      <td>{what}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="browsers">
            <p>
              Current Chrome, Edge, Firefox and Safari. The cut corners use <code>corner-shape</code>. A browser without it gets the same cut from <code>clip-path</code>, but loses the glow around buttons and panels, and the focus ring goes inside the edge. A select’s open list is themed where the browser allows it, and the system’s own elsewhere.
            </p>
          </Section>
        </div>
      </div>
    </Frame>
  );
}
