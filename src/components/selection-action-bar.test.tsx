import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { SelectionActionBar } from "./selection-action-bar";

function Harness() {
  const [count, setCount] = React.useState(0);
  const back = React.useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={back} type="button" onClick={() => setCount(2)}>Zwei wählen</button>
      <SelectionActionBar
        count={count}
        countLabel={`${count} ausgewählt`}
        emptyLabel="Keine Auswahl"
        aria-label="Auswahl"
        onClear={() => setCount(0)}
        clearLabel="Auswahl aufheben"
        returnFocusRef={back}
      >
        <button type="button">Löschen</button>
      </SelectionActionBar>
    </>
  );
}

describe("SelectionActionBar", () => {
  it("shows no bar while nothing is selected, but keeps its status mounted", () => {
    render(<SelectionActionBar count={0} countLabel="0" aria-label="Auswahl" emptyLabel="Keine Auswahl" />);
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Keine Auswahl");
  });

  // Oracle: WCAG 4.1.3 — one status element announces 0 → n and n → 0.
  it("announces the first selection and the return to none through the same status", () => {
    render(<Harness />);
    const status = screen.getByRole("status");
    fireEvent.click(screen.getByRole("button", { name: "Zwei wählen" }));
    expect(screen.getByRole("status")).toBe(status);
    expect(status).toHaveTextContent("2 ausgewählt");
    expect(screen.getByRole("group", { name: "Auswahl" })).toHaveAttribute("data-slot", "selection-action-bar");
    fireEvent.click(screen.getByRole("button", { name: "Auswahl aufheben" }));
    expect(screen.getByRole("status")).toBe(status);
    expect(status).toHaveTextContent("Keine Auswahl");
  });

  it("returns focus when it disappears while holding it", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Zwei wählen" }));
    const clear = screen.getByRole("button", { name: "Auswahl aufheben" });
    clear.focus();
    fireEvent.click(clear);
    expect(screen.getByRole("button", { name: "Zwei wählen" })).toHaveFocus();
  });

  it("calls onClear", () => {
    const onClear = vi.fn();
    render(<SelectionActionBar count={1} countLabel="1" aria-label="Auswahl" onClear={onClear} clearLabel="Weg" />);
    fireEvent.click(screen.getByRole("button", { name: "Weg" }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  // Oracle: the bar is inverse for contrast over the list, and the caller's
  // actions take its colours (a ghost Button alone would be dark on dark).
  it("is an inverse bar whose actions take its colours", () => {
    render(
      <SelectionActionBar count={1} countLabel="1 ausgewählt" aria-label="Auswahl" onClear={() => {}}>
        <button type="button">Löschen</button>
      </SelectionActionBar>,
    );
    const bar = screen.getByRole("group").className.split(/\s+/);
    expect(bar).toEqual(expect.arrayContaining(["bg-inverse-surface", "text-inverse-on-surface", "[&_button]:text-inverse-on-surface"]));
    expect(bar).not.toContain("bg-surface-container-high");
  });
});
