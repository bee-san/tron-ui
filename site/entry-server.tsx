import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { bootScript } from "@bee-san/tron-ui";
import { Components } from "./pages/Components";
import { Docs } from "./pages/Docs";
import { Home } from "./pages/Home";

const PAGES = { "index.html": Home, "components/index.html": Components, "docs/index.html": Docs };

export const boot = bootScript();
export const pages = Object.entries(PAGES).map(([file, Page]) => ({
  file,
  html: renderToString(
    <StrictMode>
      <Page />
    </StrictMode>,
  ),
}));
