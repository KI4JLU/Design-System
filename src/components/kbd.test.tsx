import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Kbd, KbdGroup, KbdHints } from "./kbd";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

describe("Kbd", () => {
  it("renders a <kbd> key inside a <kbd> group", () => {
    render(
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>,
    );
    const key = screen.getByText("K");
    expect(key.tagName).toBe("KBD");
    expect(key).toHaveAttribute("data-slot", "kbd");
    expect(key.parentElement).toHaveAttribute("data-slot", "kbd-group");
  });

  it("marks tooltip content so a nested Kbd can restyle itself", () => {
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Suche</TooltipTrigger>
          <TooltipContent>
            Suchen <Kbd>K</Kbd>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    const key = screen.getAllByText("K")[0];
    expect(key.closest('[data-slot="tooltip-content"]')).not.toBeNull();
  });
});

describe("KbdHints", () => {
  it("draws each hint's keys as Kbd next to its word, hidden from assistive tech", () => {
    const { container } = render(
      <KbdHints hints={[{ keys: ["Tab"], label: "Suchen" }, { keys: ["↑", "↓"], label: "Navigieren" }]} />,
    );
    const row = container.querySelector('[data-slot="kbd-hints"]')!;
    expect(row).toHaveAttribute("aria-hidden", "true");
    const hints = row.querySelectorAll('[data-slot="kbd-hint"]');
    expect(hints).toHaveLength(2);
    expect(Array.from(hints[0]!.querySelectorAll("kbd")).map((k) => k.textContent)).toEqual(["Tab"]);
    expect(hints[0]).toHaveTextContent("Suchen");
    // Two keys form one group.
    expect(hints[1]!.querySelector('[data-slot="kbd-group"]')?.querySelectorAll('[data-slot="kbd"]')).toHaveLength(2);
  });
});
