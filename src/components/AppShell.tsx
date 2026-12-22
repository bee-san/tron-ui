import type { ReactNode } from "react";

export interface AppShellProps {
  /** The logo and the name. */
  brand: ReactNode;
  /** Where the logo leads.
   * @default "./" */
  home?: string;
  /** Pages, the current one marked. */
  nav?: readonly { href: string; label: string; current?: boolean }[];
  /** Buttons at the right of the header. */
  actions?: ReactNode;
  /** A column at the left, above the page on a narrow window. */
  aside?: ReactNode;
  footer?: ReactNode;
  /** The id of the main element, which the skip link goes to.
   * @default "main" */
  mainId?: string;
  children: ReactNode;
}

/** The frame of a page: a link past the navigation, header, main and footer. */
export function AppShell({ brand, home = "./", nav, actions, aside, footer, mainId = "main", children }: AppShellProps) {
  return (
    <div className="tr-shell">
      <a className="tr-skip" href={`#${mainId}`}>
        Skip to main content
      </a>
      <header className="tr-header">
        <a className="tr-brand" href={home}>
          {brand}
        </a>
        {nav && (
          <nav className="tr-nav" aria-label="Pages">
            {nav.map((n) => (
              <a key={n.href} href={n.href} aria-current={n.current ? "page" : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
        )}
        {actions && <div className="tr-header__actions">{actions}</div>}
      </header>
      <div className="tr-shell__cols" data-aside={aside ? true : undefined}>
        {aside && <div className="tr-shell__aside">{aside}</div>}
        <main className="tr-shell__main" id={mainId} tabIndex={-1}>
          {children}
        </main>
      </div>
      {footer && <footer className="tr-footer">{footer}</footer>}
    </div>
  );
}
