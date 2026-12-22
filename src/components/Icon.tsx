import { cx } from "../lib/cx";

const PATHS = {
  add: "M8 3v10M3 8h10",
  alert: "M8 2.2 14.2 13H1.8zM8 6.4v3.2M8 11v.6",
  back: "M10 3 5 8l5 5",
  check: "m3 8.4 3.4 3.4L13 4.6",
  code: "M5.5 4 1.8 8l3.7 4M10.5 4l3.7 4-3.7 4",
  copy: "M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3",
  external: "M9.5 2.5h4v4M13.5 2.5 7.5 8.5M6.5 3.5h-4v10h10v-4",
  file: "M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3",
  filter: "M2.5 3.5h11l-4 5v4l-3 1v-5z",
  fit: "M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10",
  history: "M2.5 8a5.5 5.5 0 1 0 1.8-4.1M2.5 2.5v2.4h2.4M8 5v3.2l2.2 1.4",
  info: "M8 1.8 13.4 5v6L8 14.2 2.6 11V5zM8 7.4V11M8 4.9v.6",
  motion: "M1.5 4.5h7M1.5 8h4M1.5 11.5h7M9 11.5 14.5 8 9 4.5",
  play: "m4.5 2.8 8.4 5.2-8.4 5.2z",
  search: "M11.3 7a4.3 4.3 0 1 1-8.6 0 4.3 4.3 0 0 1 8.6 0zM10.2 10.2l3.6 3.6",
  settings: "M2 4.5h6.5M12 4.5h2M2 11.5h2M7.5 11.5H14M8.5 2.5v4h3.5v-4zM4 9.5v4h3.5v-4z",
  share: "M8 9.5v-8M5 4l3-3 3 3M4.5 7h-2v7h11V7h-2",
  sound: "M2.5 6h2.6L8.5 3v10L5.1 10H2.5zM10.8 5.6a3.4 3.4 0 0 1 0 4.8M12.6 3.8a6 6 0 0 1 0 8.4",
  stop: "M4 4h8v8H4z",
  tree: "M2 6.3h3.6v3.4H2zM10.4 2.3H14v3.4h-3.6zM10.4 10.3H14v3.4h-3.6zM5.6 8H8M10.4 4H8v8h2.4",
  undo: "M3 6.5h6.5a3.5 3.5 0 0 1 0 7H6M5.6 3.8 3 6.5l2.6 2.7",
  x: "m4 4 8 8M12 4l-8 8",
  "zoom-in": "M11.3 7a4.3 4.3 0 1 1-8.6 0 4.3 4.3 0 0 1 8.6 0zM10.2 10.2l3.6 3.6M7 5v4M5 7h4",
  "zoom-out": "M11.3 7a4.3 4.3 0 1 1-8.6 0 4.3 4.3 0 0 1 8.6 0zM10.2 10.2l3.6 3.6M5 7h4",
} as const;

export type IconName = keyof typeof PATHS;
export const ICON_NAMES = Object.keys(PATHS) as IconName[];

export interface IconProps {
  /** Which icon. */
  name: IconName;
  className?: string;
}

/** A line icon in the text's colour. It's hidden from screen readers: the words next to it do the talking. */
export function Icon({ name, className }: IconProps) {
  return (
    <svg className={cx("tr-icon", className)} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
