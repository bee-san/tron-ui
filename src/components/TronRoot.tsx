import type { HTMLAttributes } from "react";
import { cx } from "../lib/cx";
import { MotionContext, type Motion } from "../lib/motion";
import type { Theme } from "../lib/theme";

export interface TronRootProps extends HTMLAttributes<HTMLDivElement> {
  /** The theme inside. Leave it out to follow data-theme on `<html>`. */
  theme?: Theme;
  /** `off` stops every animation inside. The system's reduced-motion setting always counts.
   * @default "auto" */
  motion?: Motion;
  /** Scanlines and a vignette over the whole window.
   * @default false */
  crt?: boolean;
}

/** The element every page or panel starts with: background, text, theme and motion. */
export function TronRoot({ theme, motion = "auto", crt = false, className, ...rest }: TronRootProps) {
  return (
    <MotionContext.Provider value={motion}>
      <div className={cx("tr-root", crt && "tr-crt", className)} data-theme={theme} data-motion={motion === "off" ? "off" : undefined} {...rest} />
    </MotionContext.Provider>
  );
}
