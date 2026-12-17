import { describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Popover,
  PopoverAction,
  PopoverBody,
  PopoverContent,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";
import { Button } from "./button";

const renderPopover = () =>
  render(
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Filter</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Filter-Einstellungen">
        <p>Panel-Inhalt</p>
      </PopoverContent>
    </Popover>,
  );

describe("Popover", () => {
  it("opens on click and renders the panel", async () => {
    renderPopover();
    await userEvent.click(screen.getByRole("button", { name: "Filter" }));
    expect(await screen.findByText("Panel-Inhalt")).toBeInTheDocument();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    renderPopover();
    const trigger = screen.getByRole("button", { name: "Filter" });
    await userEvent.click(trigger);
    await screen.findByText("Panel-Inhalt");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("Panel-Inhalt")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("marks the trigger with aria-expanded and data-state", async () => {
    renderPopover();
    const trigger = screen.getByRole("button", { name: "Filter" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("data-state", "open");
  });

  it('padding="none": the sections pad themselves, the panel does not', async () => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger asChild>
          <Button variant="outline">Glocke</Button>
        </PopoverTrigger>
        <PopoverContent padding="none" size="lg" aria-label="Benachrichtigungen">
          <PopoverHeader>
            <PopoverTitle>Benachrichtigungen</PopoverTitle>
            <PopoverAction>
              <Button size="icon" variant="ghost" aria-label="Alle gelesen" />
            </PopoverAction>
          </PopoverHeader>
          <PopoverBody>Liste</PopoverBody>
          <PopoverFooter>
            <Button variant="ghost">Alle anzeigen</Button>
          </PopoverFooter>
        </PopoverContent>
      </Popover>,
    );
    const panel = await screen.findByRole("dialog", { name: "Benachrichtigungen" });
    expect(panel).toHaveAttribute("data-padding", "none");
    expect(panel.className).toMatch(/\bp-0\b/);
    expect(panel).toHaveAttribute("data-size", "lg");
    expect(panel.className).toMatch(/\bw-96\b/);
    expect(panel.className).not.toMatch(/\bw-72\b/);
    expect(panel.className).toMatch(/\bgroup\/popover\b/);
    const header = panel.querySelector('[data-slot="popover-header"]');
    expect(header?.className).toMatch(/group-data-\[padding=none\]\/popover:px-4/);
    expect(header?.className).toMatch(/has-data-\[slot=popover-action\]:flex-row/);
    expect(screen.getByRole("button", { name: "Alle gelesen" }).closest('[data-slot="popover-action"]')).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Benachrichtigungen" })).toHaveAttribute("data-slot", "popover-title");
    expect(screen.getByRole("heading", { level: 2, name: "Benachrichtigungen" })).toHaveClass("text-sm", "font-semibold");
  });

  it('size="md" sits between the default and lg', async () => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Kontext</PopoverTrigger>
        <PopoverContent size="md" aria-label="Kontext">Inhalt</PopoverContent>
      </Popover>,
    );
    expect(await screen.findByRole("dialog", { name: "Kontext" })).toHaveClass("w-80");
  });
});
