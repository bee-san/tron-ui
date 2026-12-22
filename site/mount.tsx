import { StrictMode, type ReactNode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

/** Built pages come with their HTML; the dev server's are empty. */
export function mount(page: ReactNode): void {
  const root = document.getElementById("root") as HTMLElement;
  const app = <StrictMode>{page}</StrictMode>;
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
