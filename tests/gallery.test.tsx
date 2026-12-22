import axe from "axe-core";
import { act, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import * as library from "../src";
import { readDocs } from "../scripts/props";
import { DEMOS } from "../site/demos";
import { NAMES } from "../site/gallery";

beforeAll(() => {
  // A demo that logs an error, such as a missing key, fails
  vi.spyOn(console, "error").mockImplementation((...args) => {
    throw new Error(args.join(" "));
  });
});

it("shows every component the library exports", () => {
  const parts = ["FormRow", "ToastProvider"];
  const components = Object.keys(library).filter((k) => /^[A-Z][a-z]/.test(k) && !parts.includes(k));
  expect([...NAMES].sort()).toEqual([...components, "Toast"].sort());
  expect(Object.keys(DEMOS).sort()).toEqual([...NAMES].sort());
});

it("has a description and props for every one", () => {
  const docs = readDocs();
  for (const name of NAMES) {
    expect(docs[name]?.text, name).toMatch(/\.$/);
    expect(docs[name]?.props.length, name).toBeGreaterThan(0);
  }
});

describe.each(NAMES)("%s", (name) => {
  const Demo = DEMOS[name]?.Demo as React.ComponentType;

  it("has no accessibility problems", async () => {
    const { container } = render(<Demo />);
    const { violations } = await act(() =>
      axe.run(container, {
        // jsdom has no layout, so contrast is checked in tests/css.test.ts and in Chrome
        rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
      }),
    );
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" ")}`)).toEqual([]);
  });

  it("renders on a server", () => {
    expect(renderToString(<Demo />)).toContain("tr-");
  });
});
