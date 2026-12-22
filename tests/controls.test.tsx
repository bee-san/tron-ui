import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button, Checkbox, CopyButton, Dropzone, FileButton, Highlighter, IconButton, Input, RadioGroup, SegmentedControl, Select, Slider, Switch, Textarea, TokenField } from "../src";

describe("Button", () => {
  it("is a button that doesn't submit a form by accident", async () => {
    const press = vi.fn();
    render(<Button onClick={press}>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(press).toHaveBeenCalledOnce();
  });

  it("keeps the focus while loading, and ignores presses", async () => {
    const press = vi.fn();
    const { rerender } = render(<Button onClick={press}>Go</Button>);
    screen.getByRole("button").focus();
    rerender(
      <Button onClick={press} loading>
        Go
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(button);
    expect(press).not.toHaveBeenCalled();
  });
});

it("IconButton is named by its label", () => {
  render(<IconButton icon="x" label="Eject" />);
  expect(screen.getByRole("button", { name: "Eject" })).toHaveAttribute("data-tip", "Eject");
});

describe("CopyButton", () => {
  it("copies, and says so on itself and to screen readers", async () => {
    const user = userEvent.setup();
    render(<CopyButton text="end of line" />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(await screen.findByRole("button", { name: "Copied" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Copied to the clipboard");
    expect(await navigator.clipboard.readText()).toBe("end of line");
  });

  it("says when it couldn't", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("not allowed"));
    document.execCommand = () => false;
    render(<CopyButton text="x" />);
    await user.click(screen.getByRole("button"));
    expect(await screen.findByRole("button", { name: "Couldn’t copy" })).toBeInTheDocument();
  });
});

describe("fields", () => {
  it("tie the label, the hint and the error to the control", () => {
    render(<Input label="Name" hint="Shown in the arena" error="Taken" />);
    const input = screen.getByLabelText("Name");
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription("Taken Shown in the arena");
  });

  it("Textarea counts characters as people do, and says how many are too many", async () => {
    render(<Textarea label="Message" limit={3} defaultValue="a" />);
    await userEvent.type(screen.getByLabelText("Message"), "😀b");
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
    expect(screen.getByLabelText("Message")).toBeValid();
    await userEvent.type(screen.getByLabelText("Message"), "c");
    expect(screen.getByLabelText("Message")).toBeInvalid();
    expect(screen.getByLabelText("Message")).toHaveAccessibleDescription("1 characters too many");
  });

  it("Select changes with the keyboard's native events", async () => {
    const change = vi.fn();
    render(
      <Select
        label="Sector"
        onChange={(e) => change(e.target.value)}
        options={[
          { value: "city", label: "Tron City" },
          { value: "sea", label: "Sea" },
        ]}
      />,
    );
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Sector" }), "Sea");
    expect(change).toHaveBeenCalledWith("sea");
  });

  it("Slider reads its value the way it's written", () => {
    render(<Slider label="Length" min={0} max={200} defaultValue={50} format={(v) => `${v} m`} />);
    const slider = screen.getByRole("slider", { name: "Length" });
    expect(slider).toHaveAttribute("aria-valuetext", "50 m");
    expect(slider).toHaveStyle({ "--tr-value": "0.25" });
    fireEvent.change(slider, { target: { value: "100" } });
    expect(slider).toHaveAttribute("aria-valuetext", "100 m");
    expect(screen.getByText("100 m")).toBeInTheDocument();
  });
});

describe("choices", () => {
  it("Checkbox toggles from its label and with Space, and can be half on", async () => {
    render(<Checkbox label="Patrol" hint="All units" indeterminate />);
    const box = screen.getByRole("checkbox", { name: /Patrol/ });
    expect(box).toBePartiallyChecked();
    expect(box).toHaveAccessibleDescription("All units");
    await userEvent.click(screen.getByText("Patrol"));
    expect(box).toBeChecked();
    await userEvent.keyboard(" ");
    expect(box).not.toBeChecked();
  });

  it("Switch has the switch role", async () => {
    render(<Switch label="Ribbon" />);
    const toggle = screen.getByRole("switch", { name: "Ribbon" });
    await userEvent.tab();
    expect(toggle).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(toggle).toBeChecked();
  });

  function Route() {
    const [value, setValue] = useState("a");
    return (
      <RadioGroup
        label="Route"
        value={value}
        onChange={setValue}
        options={[
          { value: "a", label: "Sailer" },
          { value: "b", label: "Jet", hint: "Fast" },
        ]}
      />
    );
  }
  it("RadioGroup is a named group, and the arrow keys choose", async () => {
    render(<Route />);
    expect(screen.getByRole("group", { name: "Route" })).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole("radio", { name: "Sailer" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: /Jet/ })).toBeChecked();
  });

  it("SegmentedControl is a radio group", async () => {
    const change = vi.fn();
    render(
      <SegmentedControl
        label="Arena"
        value="a"
        onChange={change}
        options={[
          { value: "a", label: "Discs" },
          { value: "b", label: "Cycles" },
        ]}
      />,
    );
    expect(screen.getByRole("radiogroup", { name: "Arena" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "Cycles" }));
    expect(change).toHaveBeenCalledWith("b");
  });
});

describe("files", () => {
  const file = new File(["log"], "patrol.log", { type: "text/plain" });

  it("FileButton hands over the chosen file, and takes the same one again", async () => {
    const got = vi.fn();
    const { container } = render(<FileButton onFile={got} />);
    const input = container.querySelector("input") as HTMLInputElement;
    await userEvent.upload(input, file);
    expect(got).toHaveBeenCalledWith(file);
    expect(input.value).toBe("");
  });

  it("Dropzone lights up under a file and hands it over", () => {
    const got = vi.fn();
    render(
      <Dropzone onFile={got} data-testid="zone">
        text
      </Dropzone>,
    );
    const zone = screen.getByTestId("zone");
    const dataTransfer = { types: ["Files"], files: [file] };
    fireEvent.dragEnter(zone, { dataTransfer });
    expect(zone).toHaveAttribute("data-dragging", "true");
    fireEvent.drop(zone, { dataTransfer });
    expect(zone).not.toHaveAttribute("data-dragging");
    expect(got).toHaveBeenCalledWith(file);
  });

  it("Dropzone leaves dragged text alone", () => {
    render(
      <Dropzone onFile={() => {}} data-testid="zone">
        text
      </Dropzone>,
    );
    fireEvent.dragEnter(screen.getByTestId("zone"), { dataTransfer: { types: ["text/plain"], files: [] } });
    expect(screen.getByTestId("zone")).not.toHaveAttribute("data-dragging");
  });
});

describe("TokenField", () => {
  function Names() {
    const [value, setValue] = useState<string[]>(["Quorra"]);
    return <TokenField label="Names" value={value} onChange={setValue} />;
  }
  const words = () => screen.queryAllByRole("listitem").map((li) => li.textContent);

  it("adds with Enter and with a comma, and skips repeats", async () => {
    render(<Names />);
    await userEvent.type(screen.getByLabelText("Names"), "Zuse{Enter}Gem,Quorra{Enter}");
    expect(words()).toEqual(["Quorra", "Zuse", "Gem"]);
  });

  it("takes the last one back with Backspace, and any with its button", async () => {
    render(<Names />);
    const input = screen.getByLabelText("Names");
    await userEvent.type(input, "Zuse{Enter}{Backspace}");
    expect(words()).toEqual(["Quorra"]);
    await userEvent.click(screen.getByRole("button", { name: "Remove Quorra" }));
    expect(words()).toEqual([]);
    expect(input).toHaveFocus();
  });
});

it("Highlighter marks its text, and keeps the first of two marks that overlap", () => {
  const { container } = render(
    <Highlighter
      label="Text"
      value="to flynn@encom.example now"
      onChange={() => {}}
      highlights={[
        { start: 9, end: 22, color: 3 },
        { start: 3, end: 22, color: 2, active: true },
      ]}
    />,
  );
  const marks = [...container.querySelectorAll("mark")];
  expect(marks.map((m) => m.textContent)).toEqual(["flynn@encom.example"]);
  expect(marks[0]).toHaveAttribute("data-hl", "2");
  expect(marks[0]).toHaveAttribute("data-active", "true");
  expect(container.querySelector(".tr-highlighter__back")).toHaveTextContent("to flynn@encom.example now");
});
