import { useRef } from "react";
import type { Tone, Vars } from "../lib/cx";
import { useOnScreen } from "../lib/motion";

export interface HexCell {
  /** How lit it is, from 0 to 1. */
  level: number;
  tone?: Tone;
}

export interface HexFieldProps {
  /** What the field shows. Say what matters about the pattern: "Shield holding, 3 cells down". */
  label: string;
  columns: number;
  rows: number;
  /** Row by row, from the top left. Missing cells are dark. */
  cells: readonly HexCell[];
  /** Sends a ring of light out from this column and row, over and over. */
  ripple?: readonly [column: number, row: number];
}

const SIZE = 12;
const HIGH = SIZE * Math.sqrt(3);
const HEX = Array.from({ length: 6 }, (_, i) => `${(SIZE * 0.94 * Math.cos((i * Math.PI) / 3)).toFixed(2)},${(SIZE * 0.94 * Math.sin((i * Math.PI) / 3)).toFixed(2)}`).join(" ");

/** A lattice of six-sided cells: a shield, a memory map, a heat map. */
export function HexField({ label, columns, rows, cells, ripple }: HexFieldProps) {
  const at = (column: number, row: number) => [SIZE * (1 + column * 1.5), HIGH * (0.5 + row + (column % 2) / 2)] as const;
  const from = ripple && at(...ripple);
  const root = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(root);
  return (
    <div className="tr-hex" ref={root} data-ripple={(ripple && seen) || undefined} role="img" aria-label={label}>
      <svg viewBox={`-1 -1 ${SIZE * (columns * 1.5 + 0.5) + 2} ${(HIGH * (rows + 0.5) + 2).toFixed(1)}`} aria-hidden="true">
        {Array.from({ length: columns * rows }, (_, i) => {
          const [x, y] = at(i % columns, Math.floor(i / columns));
          const cell = cells[i];
          const away = from ? Math.hypot(x - from[0], y - from[1]) / HIGH : 0;
          return (
            <polygon
              key={i}
              className="tr-hex__cell"
              points={HEX}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
              data-tone={cell?.tone}
              style={{ "--tr-level": Number((cell?.level ?? 0).toFixed(2)), "--tr-away": from && Number(away.toFixed(1)) } as Vars}
            />
          );
        })}
      </svg>
    </div>
  );
}
