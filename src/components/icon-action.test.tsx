import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { IconAction } from "./icon-action";

describe("IconAction", () => {
  it("names the button by its label, as a ghost icon button", () => {
    render(
      <IconAction label="Aktualisieren">
        <svg aria-hidden="true" />
      </IconAction>,
    );
    const button = screen.getByRole("button", { name: "Aktualisieren" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("aria-label", "Aktualisieren");
  });

  it("shows the label as a tooltip on keyboard focus, and the tooltip text when one is given", async () => {
    render(
      <>
        <IconAction label="Aktualisieren">
          <svg aria-hidden="true" />
        </IconAction>
        <IconAction label="Löschen" tooltip="Löschen (Entf)">
          <svg aria-hidden="true" />
        </IconAction>
      </>,
    );
    await userEvent.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Aktualisieren");
    await userEvent.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Löschen (Entf)");
    // The accessible name stays the label, whatever the tooltip says.
    expect(screen.getByRole("button", { name: "Löschen" })).toBeInTheDocument();
  });

  it("passes Button props through: click, disabled, aria-expanded and aria-controls", async () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <IconAction label="Optionen" onClick={onClick} aria-expanded={false} aria-controls="panel">
        <svg aria-hidden="true" />
      </IconAction>,
    );
    const button = screen.getByRole("button", { name: "Optionen" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-controls", "panel");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();

    rerender(
      <IconAction label="Optionen" onClick={onClick} disabled>
        <svg aria-hidden="true" />
      </IconAction>,
    );
    expect(screen.getByRole("button", { name: "Optionen" })).toBeDisabled();
  });
});
