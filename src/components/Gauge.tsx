import { fraction, type Tone, type Vars } from "../lib/cx";

export interface GaugeProps {
  label: string;
  value: number;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  unit?: string;
  /** Pixels across.
   * @default 160 */
  size?: number;
  tone?: Tone;
}

const point = (angle: number, r: number) => `${(100 + r * Math.cos(angle)).toFixed(2)} ${(100 + r * Math.sin(angle)).toFixed(2)}`;
const START = Math.PI * 0.75;
const SWEEP = Math.PI * 1.5;
const ARC = `M${point(START, 84)}A84 84 0 1 1 ${point(START + SWEEP, 84)}`;

/** A dial. */
export function Gauge({ label, value, min = 0, max = 100, unit, size, tone }: GaugeProps) {
  const part = fraction(value, min, max);
  return (
    <div className="tr-gauge" data-tone={tone} style={{ "--tr-size": size && `${size}px` } as Vars} role="meter" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={unit ? `${value} ${unit}` : undefined}>
      <svg viewBox="8 8 184 160" aria-hidden="true">
        <path className="tr-gauge__track" d={ARC} />
        <path className="tr-gauge__arc" d={ARC} pathLength={100} strokeDasharray="100 200" strokeDashoffset={100 - part * 100} />
        {Array.from({ length: 28 }, (_, i) => {
          const angle = START + (SWEEP * i) / 27;
          return <path key={i} className="tr-gauge__tick" d={`M${point(angle, i % 9 ? 74 : 68)}L${point(angle, 77)}`} />;
        })}
      </svg>
      <span className="tr-gauge__value" aria-hidden="true">
        {value}
        {unit && <span className="tr-gauge__unit"> {unit}</span>}
      </span>
      <span className="tr-gauge__label" aria-hidden="true">
        {label}
      </span>
    </div>
  );
}
