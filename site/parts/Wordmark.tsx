// The title, drawn the way a light cycle would: one ribbon a letter, with square turns and cut
// corners. The letterforms are this project's own.

const STROKES = [
  { x: 0, d: "M0 5H84M42 19V100" },
  { x: 106, d: "M5 100V5H62L75 18V46L62 59H22M46 59L78 100" },
  { x: 212, d: "M18 5H65L78 18V82L65 95H18L5 82V18Z" },
  { x: 318, d: "M5 100V8L78 92V0" },
  { x: 446, d: "M5 0V82L18 95H65L78 82V0", thin: true },
  { x: 552, d: "M5 0V100", thin: true },
];

function Letters() {
  return STROKES.map(({ x, d, thin }, i) => (
    <g key={x} transform={`translate(${x} 0)`} data-thin={thin} style={{ "--n": i } as React.CSSProperties}>
      <path className="wordmark__light" d={d} pathLength={1} />
      <path className="wordmark__core" d={d} pathLength={1} />
    </g>
  ));
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <svg viewBox="-8 -8 578 116" aria-hidden="true">
        <Letters />
      </svg>
      {/* The floor is polished */}
      <svg className="wordmark__floor" viewBox="-8 -8 578 116" aria-hidden="true">
        <Letters />
      </svg>
    </span>
  );
}
