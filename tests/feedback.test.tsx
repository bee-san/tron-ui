import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Alert, AlertDialog, AlertFlash, Button, Dialog, MAX_FLASH_RATE, Meter, Progress, Spinner, ToastProvider, Tooltip, useToast } from "../src";

afterEach(() => {
  vi.useRealTimers();
});

describe("Alert", () => {
  it("only interrupts when asked to", () => {
    const { rerender } = render(<Alert title="Drifting" />);
    expect(screen.queryByRole("alert")).toBeNull();
    rerender(<Alert title="Drifting" live="assertive" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Drifting");
    rerender(<Alert title="Drifting" live="polite" />);
    expect(screen.getByRole("status")).toHaveTextContent("Drifting");
  });

  it("can be dismissed", async () => {
    const dismiss = vi.fn();
    render(<Alert title="Drifting" onDismiss={dismiss} />);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(dismiss).toHaveBeenCalledOnce();
  });
});

describe("AlertFlash", () => {
  it("announces the alarm when it starts", () => {
    const { rerender } = render(<AlertFlash active={false} message="WALL DOWN" />);
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    rerender(<AlertFlash active message="WALL DOWN" />);
    expect(screen.getByRole("alert")).toHaveTextContent("WALL DOWN");
  });

  it("never flashes more than three times a second", () => {
    const { container } = render(<AlertFlash active rate={30} message="WALL DOWN" />);
    const ms = Number.parseInt((container.firstElementChild as HTMLElement).style.getPropertyValue("--tr-flash"), 10);
    expect(MAX_FLASH_RATE).toBe(3);
    expect(ms).toBeGreaterThanOrEqual(333);
  });
});

function Opener({ kind }: { kind: "dialog" | "alert" }) {
  const [open, setOpen] = useState(false);
  const [yes, setYes] = useState(0);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <output>{yes}</output>
      {kind === "dialog" ? (
        <Dialog open={open} onClose={() => setOpen(false)} title="Cycle" description="Pull the baton">
          <Button>Inside</Button>
        </Dialog>
      ) : (
        <AlertDialog
          open={open}
          title="Derez?"
          description="For good."
          confirmLabel="Derez"
          onCancel={() => setOpen(false)}
          onConfirm={() => {
            setYes(yes + 1);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

describe("Dialog", () => {
  it("opens with its name and description, and closes with the button", async () => {
    render(<Opener kind="dialog" />);
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("dialog", { name: "Cycle" })).toHaveAccessibleDescription("Pull the baton");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes for Escape, which browsers send as a cancel event", async () => {
    render(<Opener kind="dialog" />);
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes for a press outside, not for one inside", async () => {
    render(<Opener kind="dialog" />);
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = screen.getByRole("dialog");
    dialog.getBoundingClientRect = () => ({ left: 100, right: 200, top: 100, bottom: 200 }) as DOMRect;
    fireEvent.pointerDown(dialog, { clientX: 150, clientY: 150 });
    expect(dialog).toHaveAttribute("open");
    fireEvent.pointerDown(dialog, { clientX: 10, clientY: 10 });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

it("Dialog follows a form that closes it, but not a cancelled file picker inside it", () => {
  const onClose = vi.fn();
  const { rerender } = render(
    <Dialog open onClose={onClose} title="Word lists">
      <input type="file" aria-label="List" />
    </Dialog>,
  );
  fireEvent(screen.getByLabelText("List"), new Event("cancel", { bubbles: true }));
  expect(onClose).not.toHaveBeenCalled();
  // What <form method="dialog"> does
  const dialog = screen.getByRole("dialog");
  fireEvent(dialog, new Event("close"));
  expect(onClose).toHaveBeenCalledTimes(1);
  rerender(<Dialog open={false} onClose={onClose} title="Word lists" />);
  fireEvent(dialog, new Event("close"));
  expect(onClose).toHaveBeenCalledTimes(1);
});

describe("AlertDialog", () => {
  it("starts on Cancel, and confirms", async () => {
    render(<Opener kind="alert" />);
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("alertdialog", { name: "Derez?" })).toHaveAccessibleDescription("For good.");
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Derez" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("takes Escape for a no, and stays for a press outside", async () => {
    render(<Opener kind="alert" />);
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = screen.getByRole("alertdialog");
    dialog.getBoundingClientRect = () => ({ left: 100, right: 200, top: 100, bottom: 200 }) as DOMRect;
    fireEvent.pointerDown(dialog, { clientX: 10, clientY: 10 });
    expect(dialog).toHaveAttribute("open");
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByText("0")).toBeInTheDocument();
  });
});

describe("Toast", () => {
  const undo = vi.fn();
  function Maker() {
    const toast = useToast();
    return (
      <>
        <button type="button" onClick={() => toast({ message: "Cleared.", action: { label: "Undo", onPress: undo } })}>
          Clear
        </button>
        <button type="button" onClick={() => toast({ message: "Lost it.", tone: "danger" })}>
          Lose
        </button>
      </>
    );
  }
  const setup = () =>
    render(
      <ToastProvider max={2}>
        <Maker />
      </ToastProvider>,
    );
  const region = () => screen.getByRole("region", { name: "Notifications" });
  const gone = () => expect(screen.queryByRole("region", { name: "Notifications" })).toBeNull();

  it("shows, is announced, and goes by itself", () => {
    vi.useFakeTimers();
    setup();
    fireEvent.click(screen.getByText("Clear"));
    expect(region()).toHaveTextContent("Cleared.");
    expect(screen.getByRole("status")).toHaveTextContent("Cleared.");
    act(() => vi.advanceTimersByTime(6001));
    gone();
  });

  it("interrupts for a danger", () => {
    setup();
    fireEvent.click(screen.getByText("Lose"));
    expect(screen.getByRole("alert")).toHaveTextContent("Lost it.");
  });

  it("waits while the pointer is on it", () => {
    vi.useFakeTimers();
    setup();
    fireEvent.click(screen.getByText("Clear"));
    const toast = region().firstElementChild as Element;
    fireEvent.pointerEnter(toast);
    act(() => vi.advanceTimersByTime(20_000));
    expect(region()).toHaveTextContent("Cleared.");
    fireEvent.pointerLeave(toast);
    act(() => vi.advanceTimersByTime(6001));
    gone();
  });

  it("runs its action and closes", async () => {
    setup();
    await userEvent.click(screen.getByText("Clear"));
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledOnce();
    gone();
  });

  it("keeps to its maximum", () => {
    setup();
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByText("Clear"));
    expect(region().childElementCount).toBe(2);
  });

  it("needs its provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Maker />)).toThrow("ToastProvider");
  });
});

describe("Tooltip", () => {
  it("shows on focus, describes its control, and hides for Escape", async () => {
    render(
      <Tooltip label="Eight hours">
        <Button>Hold</Button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Hold" });
    expect(button).toHaveAccessibleDescription("Eight hours");
    expect(screen.queryByRole("tooltip")).toBeNull();
    await userEvent.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Eight hours");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows on hover after a moment, and goes with the pointer", async () => {
    render(
      <Tooltip label="Eight hours" delay={10}>
        <Button>Hold</Button>
      </Tooltip>,
    );
    await userEvent.hover(screen.getByRole("button"));
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await userEvent.unhover(screen.getByRole("button"));
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });
});

describe("Progress and Meter", () => {
  it("Progress says how far it is, or that it doesn't know", () => {
    const { rerender } = render(<Progress label="Copying" value={30} max={60} />);
    const bar = screen.getByRole("progressbar", { name: "Copying" });
    expect(bar).toHaveAttribute("aria-valuenow", "30");
    expect(bar).toHaveAttribute("aria-valuetext", "50%");
    rerender(<Progress label="Copying" />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
  });

  it("Meter takes its tone from the value", () => {
    const toneFor = (v: number) => (v > 90 ? "danger" : "ok");
    const { container, rerender } = render(<Meter label="Heat" value={20} toneFor={toneFor} />);
    expect(container.firstElementChild).toHaveAttribute("data-tone", "ok");
    rerender(<Meter label="Heat" value={95} toneFor={toneFor} />);
    expect(container.firstElementChild).toHaveAttribute("data-tone", "danger");
    expect(screen.getByRole("meter", { name: "Heat" })).toHaveAttribute("aria-valuenow", "95");
  });

  it("Spinner is decoration unless it has a label", () => {
    const { rerender } = render(<Spinner />);
    expect(screen.queryByRole("status")).toBeNull();
    rerender(<Spinner label="Waiting" />);
    expect(screen.getByRole("status", { name: "Waiting" })).toBeInTheDocument();
  });
});
