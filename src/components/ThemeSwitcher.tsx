import { useId } from "react";
import { THEMES, useTronTheme, type Theme } from "../lib/theme";
import { SegmentedControl } from "./SegmentedControl";

export interface ThemeSwitcherProps {
  /** A strip for a header, or cards with a sample of each theme for a settings page.
   * @default "strip" */
  look?: "strip" | "cards";
  /** The theme, if you keep track of it yourself. Without it, the page’s theme is read and set. */
  value?: Theme;
  onChange?: (theme: Theme) => void;
  /** Where the choice is remembered.
   * @default "tron-theme" */
  storageKey?: string;
}

/** Picks one of the three themes. */
export function ThemeSwitcher({ look = "strip", value, onChange, storageKey }: ThemeSwitcherProps) {
  const [page, setPage] = useTronTheme(storageKey);
  const name = useId();
  const theme = value ?? page;
  const choose = (next: Theme) => {
    if (value === undefined) setPage(next);
    onChange?.(next);
  };
  if (look === "strip") return <SegmentedControl label="Theme" size="s" options={THEMES.map((t) => ({ value: t.id, label: t.name }))} value={theme} onChange={choose} />;
  return (
    <div className="tr-themes" role="radiogroup" aria-label="Theme">
      {THEMES.map((t) => (
        <label className="tr-theme" key={t.id}>
          <input type="radio" name={name} value={t.id} checked={t.id === theme} onChange={() => choose(t.id)} />
          <span className="tr-theme__sample" data-theme={t.id} aria-hidden="true" />
          {t.name}
        </label>
      ))}
    </div>
  );
}
