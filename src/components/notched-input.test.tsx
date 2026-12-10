import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { NotchedInput } from "./notched-input";

// ORACLE: ki-chat's speaker dialog (the developer's screenshot, 9.12.2026): „STIMME 1“ sits in a gap of the field's frame.
describe("NotchedInput", () => {
  it("names the input by its label, and cuts the gap with an invisible copy in a legend", () => {
    render(<NotchedInput label="Stimme 1" defaultValue="Anna" />);
    const input = screen.getByRole("textbox", { name: "Stimme 1" });
    expect(input).toHaveValue("Anna");
    const legend = document.querySelector("legend");
    expect(legend).toHaveTextContent("Stimme 1");
    expect(legend).toHaveClass("invisible");
    expect(legend?.closest("fieldset")).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps a given id and passes the props on to the input", () => {
    render(<NotchedInput id="voice-1" label="Stimme 1" aria-invalid placeholder="Name" />);
    const input = screen.getByRole("textbox", { name: "Stimme 1" });
    expect(input).toHaveAttribute("id", "voice-1");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("placeholder", "Name");
  });
});
