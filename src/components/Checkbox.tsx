import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cx, type Tone } from "../lib/cx";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  /** A second line under the label. */
  hint?: ReactNode;
  /** Neither on nor off: some of the things it stands for are on. */
  indeterminate?: boolean;
  tone?: Tone;
}

/** A native checkbox. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ label, hint, indeterminate = false, tone, className, ...rest }, ref) {
  const input = useRef<HTMLInputElement>(null);
  const hintId = useId();
  useImperativeHandle(ref, () => input.current as HTMLInputElement);
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className={cx("tr-check", className)}>
      <input ref={input} type="checkbox" className="tr-checkbox" data-tone={tone} aria-describedby={hint ? hintId : undefined} {...rest} />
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
