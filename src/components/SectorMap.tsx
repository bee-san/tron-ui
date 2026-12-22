import type { Tone } from "../lib/cx";

export interface MapUnit {
  id: string;
  label: string;
  /** From 0 at the left to 1 at the right. */
  x: number;
  /** From 0 at the top to 1 at the bottom. */
  y: number;
  /** With `danger` it's drawn as a recognizer. */
  tone?: Tone;
  /** Where it has been, or where it’s going, as [x, y] pairs. */
  route?: readonly (readonly [number, number])[];
}

export interface SectorMapProps {
  /** What the map shows. The units are read out after it. */
  label: string;
  units: readonly MapUnit[];
  /** Streets across and down.
   * @default [10, 6] */
  streets?: readonly [number, number];
}

const W = 600;
const H = 340;

/** The same city every time: which blocks are built, and how much of the lot they take. */
const lot = (c: number, r: number) => ((c * 73 + r * 151 + c * r * 37) % 17) / 17;

/** A recognizer is an arch. Everyone else is a disc. */
const ARCH = "M-11 9V-7L-7-11H7L11-7V9H5V-1H-5V9Z";
const DISC = "M-9 0A9 9 0 1 1 9 0A9 9 0 1 1-9 0ZM-3 0A3 3 0 1 0 3 0A3 3 0 1 0-3 0Z";

/** Units on a city’s streets, from above. */
export function SectorMap({ label, units, streets: [across, down] = [10, 6] }: SectorMapProps) {
  const cw = W / across;
  const ch = H / down;
  return (
    <div className="tr-map" role="img" aria-label={`${label}. ${units.map((u) => u.label).join(", ")}`}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <path className="tr-map__street" d={[...Array.from({ length: across - 1 }, (_, i) => `M${(i + 1) * cw} 0V${H}`), ...Array.from({ length: down - 1 }, (_, i) => `M0 ${(i + 1) * ch}H${W}`)].join("")} />
        {Array.from({ length: across * down }, (_, i) => {
          const c = i % across;
          const r = Math.floor(i / across);
          const size = lot(c, r);
          if (size < 0.24) return null;
          const pad = 7 + (1 - size) * 9;
          const cut = 6 + size * 8;
          const [l, t, rr, b] = [c * cw + pad, r * ch + pad, (c + 1) * cw - pad, (r + 1) * ch - pad];
          return <path key={i} className="tr-map__block" d={`M${l + cut} ${t}H${rr}V${b - cut}L${rr - cut} ${b}H${l}V${t + cut}Z`} />;
        })}
        {units.map((u) => u.route && <path key={u.id} className="tr-map__path" data-tone={u.tone} d={u.route.map(([x, y], i) => `${i ? "L" : "M"}${x * W} ${y * H}`).join("")} />)}
        {units.map((u) => (
          <g key={u.id} className="tr-map__unit" data-tone={u.tone} style={{ transform: `translate(${(u.x * W).toFixed(1)}px, ${(u.y * H).toFixed(1)}px)` }}>
            <path d={u.tone === "danger" ? ARCH : DISC} />
            <text y={12} dy="1.1em" textAnchor="middle">
              {u.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
