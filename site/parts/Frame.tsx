import type { ReactNode } from "react";
import { AppShell, ThemeSwitcher, ToastProvider, TronRoot } from "@bee-san/tron-ui";

export const BASE = import.meta.env.BASE_URL;
export const REPO = "https://github.com/bee-san/tron-ui";

const NAV = [
  { id: "home", path: "", label: "Overview" },
  { id: "components", path: "components/", label: "Components" },
  { id: "docs", path: "docs/", label: "Docs" },
  { id: "kit", path: "kit/", label: "Plain HTML" },
] as const;

/** The header, footer and root of every React page. */
export function Frame({ page, children }: { page: (typeof NAV)[number]["id"]; children: ReactNode }) {
  return (
    <TronRoot crt>
      <ToastProvider>
        <AppShell
          home={BASE}
          brand={
            <>
              <svg className="brand-disc" viewBox="0 0 32 32" aria-hidden="true">
                <circle cx="16" cy="16" r="12.5" pathLength="100" strokeDasharray="58 6 30 6" transform="rotate(-60 16 16)" />
                <circle cx="16" cy="16" r="6" />
              </svg>
              TRON UI
            </>
          }
          nav={NAV.map((n) => ({ href: BASE + n.path, label: n.label, current: n.id === page }))}
          actions={
            <>
              <ThemeSwitcher />
              <a className="tr-btn tr-btn--ghost tr-btn--s" href={REPO}>
                GitHub
              </a>
            </>
          }
          footer={
            <>
              <p>
                MIT licensed. <a href={`${REPO}/blob/main/LICENSE`}>Licence</a>. The typefaces, Chakra Petch and Share Tech Mono, are under the SIL Open Font License.
              </p>
              <p>A fan project. It has nothing to do with Disney, and ships none of the films’ artwork, logos or fonts.</p>
            </>
          }
        >
          {children}
        </AppShell>
      </ToastProvider>
    </TronRoot>
  );
}
