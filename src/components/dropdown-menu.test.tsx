import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Button } from "./button";

const renderMenu = (onSelect = vi.fn()) => {
  render(
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Optionen</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Aktionen</DropdownMenuLabel>
        <DropdownMenuItem onSelect={onSelect}>Umbenennen</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Löschen</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  return onSelect;
};

describe("DropdownMenu", () => {
  it("opens via keyboard and exposes menu semantics", async () => {
    renderMenu();
    const trigger = screen.getByRole("button", { name: "Optionen" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
  });

  it("selects an item and closes the menu", async () => {
    const onSelect = renderMenu();
    const trigger = screen.getByRole("button", { name: "Optionen" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.click(await screen.findByRole("menuitem", { name: "Umbenennen" }));
    expect(onSelect).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    renderMenu();
    const trigger = screen.getByRole("button", { name: "Optionen" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("styles destructive items via the MenuItem vocabulary", async () => {
    renderMenu();
    const trigger = screen.getByRole("button", { name: "Optionen" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    expect(await screen.findByRole("menuitem", { name: "Löschen" })).toHaveClass(
      "text-error",
    );
  });
});

describe("DropdownMenuRadioGroup", () => {
  const LanguageMenu = ({ onValueChange = vi.fn() }: { onValueChange?: (value: string) => void }) => {
    const [value, setValue] = React.useState("de");
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">Sprache</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(next) => {
              setValue(next);
              onValueChange(next);
            }}
          >
            <DropdownMenuRadioItem value="de">Deutsch</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="en">Englisch</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="uk">Ukrainisch</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const open = async () => {
    const trigger = screen.getByRole("button", { name: "Sprache" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    return trigger;
  };

  it("exposes menuitemradio rows with the chosen one checked", async () => {
    render(<LanguageMenu />);
    await open();
    const items = screen.getAllByRole("menuitemradio");
    expect(items.map((item) => item.textContent)).toEqual(["Deutsch", "Englisch", "Ukrainisch"]);
    expect(items.map((item) => item.getAttribute("aria-checked"))).toEqual(["true", "false", "false"]);
  });

  it("reports the choice, moves the check and closes the menu", async () => {
    const onValueChange = vi.fn();
    render(<LanguageMenu onValueChange={onValueChange} />);
    const trigger = await open();
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Englisch" }));
    expect(onValueChange).toHaveBeenCalledWith("en");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(await screen.findByRole("menuitemradio", { name: "Englisch" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("menuitemradio", { name: "Deutsch" })).toHaveAttribute("aria-checked", "false");
  });

  it("chooses with the keyboard and styles the chosen row as primary", async () => {
    const onValueChange = vi.fn();
    render(<LanguageMenu onValueChange={onValueChange} />);
    await open();
    expect(screen.getByRole("menuitemradio", { name: "Deutsch" })).toHaveClass("data-[state=checked]:text-primary");
    // Opened from the keyboard, the first row holds focus; one ArrowDown reaches the second.
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("en");
  });

  it("ends the chosen row in a dot by default and in a check with indicator check", async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">Mikrofon</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value="a">
            <DropdownMenuRadioItem value="a" indicator="check">Eingebaut</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="b" indicator="check">Headset</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuRadioGroup value="de">
            <DropdownMenuRadioItem value="de">Deutsch</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole("button", { name: "Mikrofon" }));
    const chosen = await screen.findByRole("menuitemradio", { name: "Eingebaut" });
    const check = chosen.querySelector('[data-indicator="check"]');
    expect(check?.querySelector("svg")).toHaveClass("lucide-check", "!size-4");
    // Only the chosen row carries the mark.
    expect(screen.getByRole("menuitemradio", { name: "Headset" }).querySelector("svg")).toBeNull();
    const dot = screen.getByRole("menuitemradio", { name: "Deutsch" }).querySelector('[data-indicator="dot"] svg');
    expect(dot).toHaveClass("lucide-circle", "!size-2");
  });
});
