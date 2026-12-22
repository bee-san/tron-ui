import type { ComponentType } from "react";

/** The gallery's order. tests/gallery.test.tsx checks that every exported component is in it. */
export const GROUPS = [
  {
    id: "controls",
    title: "Controls",
    text: "Native inputs underneath, so the keyboard, forms and phones work as people expect.",
    names: ["Button", "IconButton", "CopyButton", "FileButton", "Input", "Textarea", "Select", "Checkbox", "RadioGroup", "SegmentedControl", "Switch", "Slider", "TokenField", "Highlighter", "Dropzone", "Field"],
  },
  {
    id: "feedback",
    title: "Alarms and feedback",
    text: "From a quiet notice to the whole wall flashing, never more than three times a second.",
    names: ["Alert", "AlertFlash", "AlertDialog", "Dialog", "Toast", "Tooltip", "Progress", "Meter", "Spinner", "Skeleton", "EmptyState"],
  },
  {
    id: "telemetry",
    title: "Telemetry",
    text: "Drawn by hand in SVG and canvas, with no chart library. They rest when they’re off screen.",
    names: ["LineChart", "AreaChart", "BarChart", "Sparkline", "Waveform", "Gauge", "IdentityDisc", "HexField", "Connectors", "SectorMap", "LightGrid", "GridFloor"],
  },
  {
    id: "display",
    title: "Panels and readouts",
    text: "What the numbers and the words sit in.",
    names: ["Card", "StatTile", "Badge", "StatusDot", "Countdown", "Checklist", "Timeline", "Terminal", "Table", "Tabs", "Accordion", "Collapsible", "Kbd", "Separator", "Icon"],
  },
  {
    id: "app",
    title: "Whole tools",
    text: "Bigger pieces for a page that takes a text and answers, from its header to its settings.",
    names: ["TronRoot", "AppShell", "ThemeSwitcher", "Composer", "ExampleGrid", "ResultCard", "StepTree", "StepList", "HistoryList", "MatchList", "Verdict", "WordLists", "Form"],
  },
] as const;

export const NAMES: readonly string[] = GROUPS.flatMap((g) => [...g.names]);
export const slug = (name: string): string => name.replace(/(?<=[a-z])(?=[A-Z])/g, "-").toLowerCase();
export const spaced = (name: string): string => name.replace(/(?<=[a-z])(?=[A-Z])/g, " ");

export type Demos = Record<string, { Demo: ComponentType; code: string }>;
