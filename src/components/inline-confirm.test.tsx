import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Trash2 } from "lucide-react";
import { InlineConfirm } from "./inline-confirm";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./dialog";

// ORACLE: ki-chat's sample editor (the developer's screenshot, 8.12.2026): the trash turns into ✕ / ✓ in place.
function renderConfirm(onConfirm = vi.fn()) {
  render(<InlineConfirm label="Beispiel löschen" icon={<Trash2 aria-hidden="true" />} onConfirm={onConfirm} />);
  return onConfirm;
}

describe("InlineConfirm", () => {
  // Oracle: the developer (9.12.2026) — a trash in a row is red at rest, like every delete (`ghost-destructive`).
  it("is one red icon button until pressed, the error container when pointed at", () => {
    renderConfirm();
    const trigger = screen.getByRole("button", { name: "Beispiel löschen" });
    expect(trigger).toHaveClass("text-error", "hover:bg-error-container");
    expect(trigger).not.toHaveClass("border-outline-variant");
    expect(screen.queryByRole("button", { name: "Bestätigen" })).toBeNull();
  });

  it("asks in place: ✕ takes the focus, ✓ runs the action", async () => {
    const onConfirm = renderConfirm();
    await userEvent.click(screen.getByRole("button", { name: "Beispiel löschen" }));
    expect(screen.getByRole("group", { name: "Beispiel löschen" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abbrechen" })).toHaveFocus();
    expect(onConfirm).not.toHaveBeenCalled();
    // Oracle: COMPONENT_GUIDELINES.md, delete actions — the step that removes is the filled `destructive`.
    expect(screen.getByRole("button", { name: "Bestätigen" })).toHaveClass("bg-error");
    await userEvent.click(screen.getByRole("button", { name: "Bestätigen" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  // Oracle: the Codex review (10.12.2026) — a removal pending or failed leaves the control on screen.
  it("gives the focus back to the trigger after ✓ when the control stays", async () => {
    renderConfirm();
    await userEvent.click(screen.getByRole("button", { name: "Beispiel löschen" }));
    await userEvent.click(screen.getByRole("button", { name: "Bestätigen" }));
    expect(screen.getByRole("button", { name: "Beispiel löschen" })).toHaveFocus();
  });

  // Oracle: the Codex review (10.12.2026) — in a dialog the first Escape cancels the question, not the dialog.
  it("cancels with Escape inside a dialog and leaves the dialog open", async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Stimmen</DialogTitle>
          <DialogDescription>Beispiele</DialogDescription>
          <InlineConfirm label="Beispiel löschen" icon={<Trash2 aria-hidden="true" />} onConfirm={vi.fn()} />
        </DialogContent>
      </Dialog>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Beispiel löschen" }));
    expect(screen.getByRole("button", { name: "Abbrechen" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Beispiel löschen" })).toHaveFocus();
  });

  it("cancels with ✕ or Escape and gives the focus back to the trigger", async () => {
    const onConfirm = renderConfirm();
    await userEvent.click(screen.getByRole("button", { name: "Beispiel löschen" }));
    await userEvent.click(screen.getByRole("button", { name: "Abbrechen" }));
    expect(screen.getByRole("button", { name: "Beispiel löschen" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Abbrechen" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Beispiel löschen" })).toHaveFocus();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("does not delete on a doubled Enter: the second one cancels", async () => {
    const onConfirm = renderConfirm();
    screen.getByRole("button", { name: "Beispiel löschen" }).focus();
    await userEvent.keyboard("{Enter}{Enter}");
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Beispiel löschen" })).toHaveFocus();
  });
});
