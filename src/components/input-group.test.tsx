import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupTextarea } from "./input-group";

// ORACLE: the Codex review (10.12.2026) — `size="sm"` is a one-line field (28px); a textarea in it
// must keep its own height and padding instead of being squeezed into the 28px.
describe("InputGroup size sm", () => {
  it("styles only a one-line input as the compact value, and lets a textarea grow", () => {
    render(
      <InputGroup size="sm" data-testid="group">
        <InputGroupAddon>Start</InputGroupAddon>
        <InputGroupInput aria-label="Start" />
      </InputGroup>,
    );
    const group = screen.getByTestId("group");
    expect(group).toHaveClass("h-7", "has-[>textarea]:h-auto");
    expect(group.className).toContain("[&>input[data-slot=input-group-control]]:h-full");
    expect(group.className).not.toContain("[&>[data-slot=input-group-control]]:h-full");
  });

  it("renders a textarea in it without the input's compact classes", () => {
    render(
      <InputGroup size="sm">
        <InputGroupTextarea aria-label="Notiz" />
      </InputGroup>,
    );
    expect(screen.getByRole("textbox", { name: "Notiz" }).tagName).toBe("TEXTAREA");
  });
});
