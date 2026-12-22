import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./button";

describe("Button", () => {
  it("renders and handles clicks", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Speichern</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Speichern" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("applies variant classes via cva", () => {
    render(<Button variant="destructive">Löschen</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-error");
  });

  it("gives size control one fixed height and 14px text, bordered or not", () => {
    render(
      <>
        <Button size="control">Start</Button>
        <Button size="control" variant="outline">Mikrofon</Button>
      </>,
    );
    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveClass("h-11", "text-sm");
      expect(button).not.toHaveClass("text-label-sm", "py-3");
    }
  });

  it("renders the child element when asChild is set", () => {
    render(
      <Button asChild>
        <a href="/w/1">Öffnen</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Öffnen" });
    expect(link).toHaveAttribute("href", "/w/1");
  });

  it("is not clickable when disabled", () => {
    render(<Button disabled>Aus</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("styles the pressed state of outline toggles via aria-pressed", () => {
    render(
      <Button variant="outline" aria-pressed>
        Filter
      </Button>,
    );
    const button = screen.getByRole("button", { pressed: true });
    expect(button.className).toContain("aria-[pressed=true]:text-primary");
  });

  it("renders the semantic outline and ghost-destructive variants", () => {
    const { rerender } = render(<Button variant="primary-outline">Aktivieren</Button>);
    expect(screen.getByRole("button")).toHaveClass("border-primary", "text-primary");
    rerender(<Button variant="ghost-destructive">Löschen</Button>);
    expect(screen.getByRole("button")).toHaveClass("text-error");
  });

  it("renders destructive-tonal with a fill at rest, not only on hover", () => {
    render(<Button variant="destructive-tonal">Stop now</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-error-container", "text-on-error-container");
  });

  // Oracle: the developer's screenshot (3.12.2026) of ki-chat's „+ Stimme hinzufügen“: a dashed frame, a quiet fill, a bold label.
  it("renders the dashed slot: a dashed frame on a quiet fill, taking the accent on hover", () => {
    render(<Button variant="dashed">Stimme hinzufügen</Button>);
    const button = screen.getByRole("button", { name: "Stimme hinzufügen" });
    expect(button).toHaveClass("border-2", "border-dashed", "font-semibold", "bg-surface-container-low");
    expect(button.className).toContain("hover:border-primary");
  });

  // Oracle: ki-chat's sample chip (the developer's screenshot, 3.12.2026): quiet fill, thin frame that darkens on hover,
  // label left-aligned, the accent tint while it is the one played.
  it("renders the chip: left-aligned, a frame that darkens on hover, tinted while pressed", () => {
    render(<Button variant="chip" aria-pressed="false">Beispiel 1</Button>);
    const chip = screen.getByRole("button", { name: "Beispiel 1" });
    expect(chip).toHaveClass("justify-start", "font-semibold", "border-outline-variant");
    expect(chip.className).toContain("hover:border-outline/60");
    expect(chip.className).toContain("aria-[pressed=true]:bg-primary/10");
  });

  // Oracle: the developer (3.12.2026) — a control over a chip must not grow a grey fill when it is pointed at.
  it("renders the bare variant with no fill, not even on hover or while pressed", () => {
    render(<Button variant="bare" aria-pressed="true" size="icon-sm">✎</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("text-on-surface-variant");
    expect(button.className).not.toMatch(/(^| )(hover:)?bg-/);
    expect(button.className).toContain("aria-[pressed=true]:text-primary");
  });

  // Oracle: ki-chat's css/transcript.css `.open-speaker-btn.is-saved` (read 8.12.2026): green on a light green fill;
  // the text in the container's paired token (tokens.css), as `text-success` on it misses AA.
  it("renders success-outline in the success colours: done and kept", () => {
    render(<Button variant="success-outline">Gespeichert</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-success-container", "text-on-success-container", "border-success/30");
  });

  it("marks the current page's own ghost control with the active tint", () => {
    render(<Button variant="ghost" aria-current="page">Glocke</Button>);
    expect(screen.getByRole("button", { name: "Glocke" }).className).toMatch(/aria-\[current=page\]:bg-primary\/10/);
  });
});
