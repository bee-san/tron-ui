export interface Example {
  label: string;
  text: string;
}

export interface ExampleGridProps {
  examples: readonly Example[];
  onPick: (example: Example) => void;
}

/** Texts to try, each with its name and as much of it as fits. */
export function ExampleGrid({ examples, onPick }: ExampleGridProps) {
  return (
    <ul className="tr-examples">
      {examples.map((e) => (
        <li key={e.label}>
          <button type="button" className="tr-example" onClick={() => onPick(e)}>
            <span>{e.label}</span>{" "}
            <span className="tr-example__text">{e.text}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
