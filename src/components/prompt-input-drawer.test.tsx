import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  PromptInputChoice,
  PromptInputChoiceGroup,
  PromptInputChoiceLabel,
  PromptInputDrawer,
  PromptInputDrawerContent,
  PromptInputDrawerCount,
  PromptInputDrawerDismiss,
  PromptInputDrawerHeader,
  PromptInputDrawerSummary,
  PromptInputDrawerTitle,
  PromptInputDrawerTrigger,
} from "./prompt-input-drawer";

function Drawer({ onSkip = () => {}, onOpenChange }: { onSkip?: () => void; onOpenChange?: (open: boolean) => void }) {
  return (
    <PromptInputDrawer onOpenChange={onOpenChange}>
      <PromptInputDrawerHeader>
        <PromptInputDrawerTrigger expandLabel="Zeigen" collapseLabel="Ausblenden">
          <PromptInputDrawerTitle>Zeitraum</PromptInputDrawerTitle>
          <PromptInputDrawerSummary>Welcher Zeitraum?</PromptInputDrawerSummary>
          <PromptInputDrawerCount>1/3</PromptInputDrawerCount>
        </PromptInputDrawerTrigger>
        <PromptInputDrawerDismiss label="Überspringen" onClick={onSkip} />
      </PromptInputDrawerHeader>
      <PromptInputDrawerContent>
        <PromptInputChoiceGroup aria-label="Welcher Zeitraum?">
          <PromptInputChoice indicator="radio" checked shortcut="1"><PromptInputChoiceLabel>Alle</PromptInputChoiceLabel></PromptInputChoice>
          <PromptInputChoice indicator="checkbox" checked={false}><PromptInputChoiceLabel>2025</PromptInputChoiceLabel></PromptInputChoice>
        </PromptInputChoiceGroup>
      </PromptInputDrawerContent>
    </PromptInputDrawer>
  );
}

// Oracle: t3code's composer drawer — a toggle row that folds the body, a
// skip button beside it, options as pressed buttons with their key.
describe("PromptInputDrawer", () => {
  it("folds the body from the header and names what a click does", () => {
    const onOpenChange = vi.fn();
    render(<Drawer onOpenChange={onOpenChange} />);
    const trigger = screen.getByTitle("Ausblenden");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("group", { name: "Welcher Zeitraum?" })).toBeVisible();
    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(trigger).toHaveAttribute("title", "Zeigen");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("skips without folding", () => {
    const onSkip = vi.fn();
    render(<Drawer onSkip={onSkip} />);
    fireEvent.click(screen.getByRole("button", { name: "Überspringen" }));
    expect(onSkip).toHaveBeenCalledOnce();
    expect(screen.getByTitle("Ausblenden")).toHaveAttribute("aria-expanded", "true");
  });

  it("options are toggle buttons with their key", () => {
    render(<Drawer />);
    expect(screen.getByRole("button", { name: /Alle/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /2025/ })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: /Alle/ }).querySelector("kbd")).toHaveTextContent("1");
    expect(screen.getByRole("button", { name: /2025/ }).querySelector("kbd")).toBeNull();
  });
});
