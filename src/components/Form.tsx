import { useId, type FormHTMLAttributes, type ReactNode } from "react";
import { cx } from "../lib/cx";

export type FormProps = FormHTMLAttributes<HTMLFormElement>;

/** A settings page: labels in one column, controls in the other, one column when it’s narrow. */
export function Form({ className, ...rest }: FormProps) {
  return <form className={cx("tr-form", className)} onSubmit={(e) => e.preventDefault()} {...rest} />;
}

export interface FormRowProps {
  label: ReactNode;
  children: ReactNode;
}

/** One setting, or a few that belong together, under one label. */
export function FormRow({ label, children }: FormRowProps) {
  const id = useId();
  return (
    <>
      <span className="tr-form__label" id={id}>
        {label}
      </span>
      <div className="tr-form__control" role="group" aria-labelledby={id}>
        {children}
      </div>
    </>
  );
}
