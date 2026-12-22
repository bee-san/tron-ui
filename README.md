# TRON UI

React components for alarms, telemetry and control rooms, in the look of *Tron: Legacy*. The look is all in one plain CSS file, so a site without React can use it too.

**[See it running](https://bee-san.github.io/tron-ui/)** · [Components](https://bee-san.github.io/tron-ui/components/) · [Docs](https://bee-san.github.io/tron-ui/docs/) · [Without React](https://bee-san.github.io/tron-ui/kit/)

![The Grid Control dashboard: a portal countdown, a light cycle match, riders' speeds, an identity disc, a map of recognizers and a beam's waveform, in cyan and orange on black](docs/grid-control.png)

- 67 components, from buttons to a light cycle match that plays itself
- Three themes: `legacy` (cyan on black), `clu` (orange) and `encom` (a grey terminal)
- Native elements underneath, and checked with axe in every theme
- Charts drawn by hand in SVG, with no chart library
- React 18 or 19, and no other dependency
- MIT licensed. Copy a component into your project and change it

## Install

The package is on this repository's [releases page](https://github.com/bee-san/tron-ui/releases), not on npm:

```sh
npm i https://github.com/bee-san/tron-ui/releases/download/v0.1.0/tron-ui-0.1.0.tgz
```

```tsx
import { Button, Card, TronRoot } from "@bee-san/tron-ui";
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
}
```

### Copy it in

The shadcn command copies a component, the files it needs and the stylesheets into `components/tron-ui`:

```sh
npx shadcn@latest add https://bee-san.github.io/tron-ui/r/step-tree.json
```

`r/all.json` has every component. The font files aren't in there: copy [`css/fonts`](css/fonts) too, or leave `fonts.css` out and set `--tr-font-ui` and `--tr-font-mono` to fonts of your own. By hand, copy the files you want from [`src`](src) and the [`css`](css) folder, and keep the folders as they are.

### Without React

Take `tron.css`, `fonts.css` and the `fonts` folder from the package's `dist`, or from the site ([tron.css](https://bee-san.github.io/tron-ui/tron.css), [fonts.css](https://bee-san.github.io/tron-ui/fonts.css)):

```html
<html lang="en" data-theme="legacy">
  <link rel="stylesheet" href="fonts.css">
  <link rel="stylesheet" href="tron.css">
  <body class="tr-root tr-crt">
    <button type="button" class="tr-btn tr-btn--primary">Open the doors</button>
    <button type="button" class="tr-btn" data-tone="danger">Derez</button>
  </body>
</html>
```

Each component on the [components page](https://bee-san.github.io/tron-ui/components/) has an HTML tab with its markup. [`site/kit`](site/kit) is a whole tool made this way, for the [Ciphey](https://github.com/bee-san/Ciphey) site: text box, examples, result, step tree, history, matches, score and settings.

## Components

| | |
| --- | --- |
| Controls | [Button](https://bee-san.github.io/tron-ui/components/#button), [IconButton](https://bee-san.github.io/tron-ui/components/#icon-button), [CopyButton](https://bee-san.github.io/tron-ui/components/#copy-button), [FileButton](https://bee-san.github.io/tron-ui/components/#file-button), [Input](https://bee-san.github.io/tron-ui/components/#input), [Textarea](https://bee-san.github.io/tron-ui/components/#textarea), [Select](https://bee-san.github.io/tron-ui/components/#select), [Checkbox](https://bee-san.github.io/tron-ui/components/#checkbox), [RadioGroup](https://bee-san.github.io/tron-ui/components/#radio-group), [SegmentedControl](https://bee-san.github.io/tron-ui/components/#segmented-control), [Switch](https://bee-san.github.io/tron-ui/components/#switch), [Slider](https://bee-san.github.io/tron-ui/components/#slider), [TokenField](https://bee-san.github.io/tron-ui/components/#token-field), [Highlighter](https://bee-san.github.io/tron-ui/components/#highlighter), [Dropzone](https://bee-san.github.io/tron-ui/components/#dropzone), [Field](https://bee-san.github.io/tron-ui/components/#field) |
| Alarms and feedback | [Alert](https://bee-san.github.io/tron-ui/components/#alert), [AlertFlash](https://bee-san.github.io/tron-ui/components/#alert-flash), [AlertDialog](https://bee-san.github.io/tron-ui/components/#alert-dialog), [Dialog](https://bee-san.github.io/tron-ui/components/#dialog), [Toast](https://bee-san.github.io/tron-ui/components/#toast), [Tooltip](https://bee-san.github.io/tron-ui/components/#tooltip), [Progress](https://bee-san.github.io/tron-ui/components/#progress), [Meter](https://bee-san.github.io/tron-ui/components/#meter), [Spinner](https://bee-san.github.io/tron-ui/components/#spinner), [Skeleton](https://bee-san.github.io/tron-ui/components/#skeleton), [EmptyState](https://bee-san.github.io/tron-ui/components/#empty-state) |
| Telemetry | [LineChart](https://bee-san.github.io/tron-ui/components/#line-chart), [AreaChart](https://bee-san.github.io/tron-ui/components/#area-chart), [BarChart](https://bee-san.github.io/tron-ui/components/#bar-chart), [Sparkline](https://bee-san.github.io/tron-ui/components/#sparkline), [Waveform](https://bee-san.github.io/tron-ui/components/#waveform), [Gauge](https://bee-san.github.io/tron-ui/components/#gauge), [IdentityDisc](https://bee-san.github.io/tron-ui/components/#identity-disc), [HexField](https://bee-san.github.io/tron-ui/components/#hex-field), [Connectors](https://bee-san.github.io/tron-ui/components/#connectors), [SectorMap](https://bee-san.github.io/tron-ui/components/#sector-map), [LightGrid](https://bee-san.github.io/tron-ui/components/#light-grid), [GridFloor](https://bee-san.github.io/tron-ui/components/#grid-floor) |
| Panels and readouts | [Card](https://bee-san.github.io/tron-ui/components/#card), [StatTile](https://bee-san.github.io/tron-ui/components/#stat-tile), [Badge](https://bee-san.github.io/tron-ui/components/#badge), [StatusDot](https://bee-san.github.io/tron-ui/components/#status-dot), [Countdown](https://bee-san.github.io/tron-ui/components/#countdown), [Checklist](https://bee-san.github.io/tron-ui/components/#checklist), [Timeline](https://bee-san.github.io/tron-ui/components/#timeline), [Terminal](https://bee-san.github.io/tron-ui/components/#terminal), [Table](https://bee-san.github.io/tron-ui/components/#table), [Tabs](https://bee-san.github.io/tron-ui/components/#tabs), [Accordion](https://bee-san.github.io/tron-ui/components/#accordion), [Collapsible](https://bee-san.github.io/tron-ui/components/#collapsible), [Kbd](https://bee-san.github.io/tron-ui/components/#kbd), [Separator](https://bee-san.github.io/tron-ui/components/#separator), [Icon](https://bee-san.github.io/tron-ui/components/#icon) |
| Whole tools | [TronRoot](https://bee-san.github.io/tron-ui/components/#tron-root), [AppShell](https://bee-san.github.io/tron-ui/components/#app-shell), [ThemeSwitcher](https://bee-san.github.io/tron-ui/components/#theme-switcher), [Composer](https://bee-san.github.io/tron-ui/components/#composer), [ExampleGrid](https://bee-san.github.io/tron-ui/components/#example-grid), [ResultCard](https://bee-san.github.io/tron-ui/components/#result-card), [StepTree](https://bee-san.github.io/tron-ui/components/#step-tree), [StepList](https://bee-san.github.io/tron-ui/components/#step-list), [HistoryList](https://bee-san.github.io/tron-ui/components/#history-list), [MatchList](https://bee-san.github.io/tron-ui/components/#match-list), [Verdict](https://bee-san.github.io/tron-ui/components/#verdict), [WordLists](https://bee-san.github.io/tron-ui/components/#word-lists), [Form](https://bee-san.github.io/tron-ui/components/#form) |

## Themes

Set `data-theme` on `<html>`, or on any element for only that part of the page. `ThemeSwitcher` and `useTronTheme()` do it for you and remember the choice.

| `clu` | `encom` |
| --- | --- |
| ![The dashboard in orange](docs/grid-control-clu.png) | ![The dashboard in greys](docs/grid-control-encom.png) |

A theme is a set of custom properties. Give them new values under a name of your own:

```css
[data-theme="isle"] {
  --tr-accent: #8fbcff;
  --tr-on-accent: #04101f;
  --tr-glow: 0.5;
  --tr-cut: 6px;
}
```

| Token | For |
| --- | --- |
| `--tr-sunken`, `--tr-bg`, `--tr-surface`, `--tr-raised` | Surfaces, from fields and logs up to tooltips |
| `--tr-ink`, `--tr-muted` | Text |
| `--tr-hairline`, `--tr-edge` | Lines that separate, and lines around something to press |
| `--tr-accent`, `--tr-accent-deep` | The light |
| `--tr-ok`, `--tr-warn`, `--tr-danger` | States |
| `--tr-on-accent`, `--tr-on-ok`, `--tr-on-warn`, `--tr-on-danger` | Text on those colours |
| `--tr-series-1` to `--tr-series-4` | Chart series |
| `--tr-hl-1` to `--tr-hl-6` | Highlights behind matched text |
| `--tr-glow` | How much everything glows, from 0 |
| `--tr-scan` | How dark the scanlines are |
| `--tr-cut` | The size of the cut corners |
| `--tr-font-ui`, `--tr-font-mono`, `--tr-font-display` | Typefaces |

## Motion and sound

Everything stops for people who ask their system for less motion, and for `data-motion="off"` on `<html>` or a `TronRoot`. `AlertFlash` never flashes more than three times a second. There are four short sound cues made with Web Audio. They're off until you call `setSound(true)`, and no component plays one by itself.

## Development

Node 22.22 or later.

```sh
npm ci
npm run dev          # the site, at localhost:5173/tron-ui/
npm test             # components, and axe on every demo
npm run build        # dist (the package) and dist-site (the site)
npm run e2e          # the built site in Chrome; set CHROME if it isn't found
npm run screenshots  # the pictures in docs/
```

`css` and `src` are the library, and `site` is the showcase. The tables of props are read out of the types and their comments, and the snippets are the demo files themselves.

## Licence

[MIT](LICENSE). The typefaces, Chakra Petch and Share Tech Mono, are under the SIL Open Font License ([`css/fonts`](css/fonts)).

A fan project. It has nothing to do with Disney, and ships none of the films' artwork, logos or fonts.
