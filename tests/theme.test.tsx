import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { bootScript, setTheme, THEMES, ThemeSwitcher, TronRoot, useMotionSetting, useReducedMotion } from "../src";
import { prefer } from "./setup";

const html = document.documentElement;

describe("ThemeSwitcher", () => {
  it.each(["strip", "cards"] as const)("sets the page's theme and remembers it (%s)", async (look) => {
    render(<ThemeSwitcher look={look} />);
    expect(screen.getByRole("radio", { name: "Legacy" })).toBeChecked();
    for (const { id, name } of [...THEMES].reverse()) {
      await userEvent.click(screen.getByRole("radio", { name }));
      expect(html.dataset.theme).toBe(id);
      expect(localStorage.getItem("tron-theme")).toBe(id);
      await waitFor(() => expect(screen.getByRole("radio", { name })).toBeChecked());
    }
  });

  it("follows the page when something else changes the theme", async () => {
    render(<ThemeSwitcher />);
    act(() => setTheme("clu"));
    await waitFor(() => expect(screen.getByRole("radio", { name: "CLU" })).toBeChecked());
  });

  it("leaves the page alone when it's controlled", async () => {
    const change = vi.fn();
    render(<ThemeSwitcher value="encom" onChange={change} />);
    await userEvent.click(screen.getByRole("radio", { name: "CLU" }));
    expect(change).toHaveBeenCalledWith("clu");
    expect(html.dataset.theme).toBeUndefined();
    expect(screen.getByRole("radio", { name: "ENCOM" })).toBeChecked();
  });

  it("works when storage is blocked", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    render(<ThemeSwitcher />);
    await userEvent.click(screen.getByRole("radio", { name: "CLU" }));
    expect(html.dataset.theme).toBe("clu");
    vi.restoreAllMocks();
  });
});

describe("the script in the page's head", () => {
  const boot = () => new Function(bootScript())();

  it("applies what was saved", () => {
    localStorage.setItem("tron-theme", "encom");
    localStorage.setItem("tron-motion", "off");
    boot();
    expect(html.dataset.theme).toBe("encom");
    expect(html.dataset.motion).toBe("off");
  });

  it("ignores a theme that isn't one", () => {
    localStorage.setItem("tron-theme", "sark");
    boot();
    expect(html.dataset.theme).toBeUndefined();
  });
});

it("TronRoot themes and stills only what's inside", () => {
  render(
    <TronRoot theme="clu" motion="off" crt data-testid="root">
      x
    </TronRoot>,
  );
  const root = screen.getByTestId("root");
  expect(root).toHaveAttribute("data-theme", "clu");
  expect(root).toHaveAttribute("data-motion", "off");
  expect(root).toHaveClass("tr-root", "tr-crt");
  expect(html.dataset.theme).toBeUndefined();
});

describe("useReducedMotion", () => {
  function Probe() {
    return <output>{useReducedMotion() ? "still" : "moving"}</output>;
  }
  const says = (text: string) => waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(text));

  it("follows the system", async () => {
    render(<Probe />);
    await says("moving");
    act(() => prefer({ less: true }));
    await says("still");
  });

  it("follows the page's switch, which is remembered", async () => {
    function Page() {
      const [motion, setMotion] = useMotionSetting();
      return (
        <>
          <button type="button" onClick={() => setMotion(motion === "off" ? "auto" : "off")}>
            Switch
          </button>
          <Probe />
        </>
      );
    }
    render(<Page />);
    await userEvent.click(screen.getByRole("button"));
    await says("still");
    expect(localStorage.getItem("tron-motion")).toBe("off");
    await userEvent.click(screen.getByRole("button"));
    await says("moving");
    expect(localStorage.getItem("tron-motion")).toBeNull();
  });

  it("follows the TronRoot around it", async () => {
    render(
      <TronRoot motion="off">
        <Probe />
      </TronRoot>,
    );
    await says("still");
  });
});
