import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cx, type Tone } from "../lib/cx";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role"> {
  label: ReactNode;
  /** A second line under the label. */
  hint?: ReactNode;
  tone?: Tone;
}

/** For a setting that applies the moment it's pressed. A native checkbox with the switch role. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, hint, tone, className, ...rest }, ref) {
  const hintId = useId();
  return (
    <label className={cx("tr-check", className)}>
      <input ref={ref} type="checkbox" role="switch" className="tr-switch" data-tone={tone} aria-describedby={hint ? hintId : undefined} {...rest} />
      <span className="tr-check__text">
        {label}
        {hint && (
          <span className="tr-check__hint" id={hintId}>
            {hint}
          </span>
        )}
      </span>
    </label>
  );
});
