import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import {
  PromptInputMenu,
  PromptInputMenuAnchor,
  PromptInputMenuContent,
  PromptInputMenuEmpty,
  PromptInputMenuItem,
} from "./prompt-input-menu";
import { usePromptInputMenu } from "./prompt-input-menu-context";
import { PromptInput, PromptInputAttachments, PromptInputChip, PromptInputSubmit, PromptInputTextarea } from "./prompt-input";

function Field({ onKey }: { onKey: (taken: boolean) => void }) {
  const menu = usePromptInputMenu();
  return <textarea aria-label="Nachricht" onKeyDown={e => onKey(menu.onKeyDown(e))} {...menu.inputProps} />;
}

function Harness({ items, onSelect, onKey = () => {} }: { items: string[]; onSelect: (v: string) => void; onKey?: (taken: boolean) => void }) {
  const [open, setOpen] = useState(true);
  return (
    <PromptInputMenu open={open} onOpenChange={setOpen}>
      <PromptInputMenuContent label="Skills">
        {items.map(v => <PromptInputMenuItem key={v} value={v} onSelect={() => onSelect(v)}>{v}</PromptInputMenuItem>)}
        <PromptInputMenuEmpty>Nichts</PromptInputMenuEmpty>
      </PromptInputMenuContent>
      <PromptInputMenuAnchor><Field onKey={onKey} /></PromptInputMenuAnchor>
    </PromptInputMenu>
  );
}

// Oracle: the list attributes on the field (controls, activedescendant)
// and the keys the hook promises to take — the field's own ↵ must not run.
describe("PromptInputMenu", () => {
  it("highlights the first option and names it on the field", async () => {
    render(<Harness items={["pdf", "xlsx"]} onSelect={() => {}} />);
    const field = screen.getByRole("textbox", { name: "Nachricht" });
    const options = await screen.findAllByRole("option");
    expect(field).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    await waitFor(() => expect(field).toHaveAttribute("aria-activedescendant", options[0].id));
  });

  it("moves with the arrows, wraps, and picks with Enter", async () => {
    const onSelect = vi.fn();
    const taken: boolean[] = [];
    render(<Harness items={["pdf", "xlsx"]} onSelect={onSelect} onKey={t => taken.push(t)} />);
    const field = screen.getByRole("textbox", { name: "Nachricht" });
    const options = await screen.findAllByRole("option");
    act(() => { fireEvent.keyDown(field, { key: "ArrowDown" }); });
    expect(options[1]).toHaveAttribute("aria-selected", "true");
    act(() => { fireEvent.keyDown(field, { key: "ArrowDown" }); });
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    act(() => { fireEvent.keyDown(field, { key: "ArrowUp" }); });
    act(() => { fireEvent.keyDown(field, { key: "Enter" }); });
    expect(onSelect).toHaveBeenCalledWith("xlsx");
    expect(taken).toEqual([true, true, true, true]);
  });

  it("leaves Shift+Enter and letters to the field, closes on Escape", async () => {
    const taken: boolean[] = [];
    render(<Harness items={["pdf"]} onSelect={() => {}} onKey={t => taken.push(t)} />);
    const field = screen.getByRole("textbox", { name: "Nachricht" });
    await screen.findByRole("option");
    fireEvent.keyDown(field, { key: "Enter", shiftKey: true });
    fireEvent.keyDown(field, { key: "a" });
    act(() => { fireEvent.keyDown(field, { key: "Escape" }); });
    expect(taken).toEqual([false, false, true]);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(field).not.toHaveAttribute("aria-activedescendant");
  });

  it("closes on a press outside, not on one in the composer", async () => {
    render(<><Harness items={["pdf"]} onSelect={() => {}} /><button type="button">außen</button></>);
    await screen.findByRole("option");
    fireEvent.pointerDown(screen.getByRole("textbox", { name: "Nachricht" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    act(() => { fireEvent.pointerDown(screen.getByRole("button", { name: "außen" })); });
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("keeps a requested value that is an option", async () => {
    const onSelect = vi.fn();
    function Controlled() {
      const [value, setValue] = useState("b");
      return (
        <PromptInputMenu open onOpenChange={() => {}} value={value} onValueChange={setValue}>
          <PromptInputMenuContent label="Skills">
            {["a", "b", "c"].map(v => <PromptInputMenuItem key={v} value={v} onSelect={() => onSelect(v)}>{v}</PromptInputMenuItem>)}
          </PromptInputMenuContent>
          <PromptInputMenuAnchor><Field onKey={() => {}} /></PromptInputMenuAnchor>
        </PromptInputMenu>
      );
    }
    render(<Controlled />);
    const options = await screen.findAllByRole("option");
    await waitFor(() => expect(options[1]).toHaveAttribute("aria-selected", "true"));
    act(() => { fireEvent.keyDown(screen.getByRole("textbox", { name: "Nachricht" }), { key: "Enter" }); });
    expect(onSelect).toHaveBeenCalledWith("b");
  });

  it("highlights the option under the pointer", async () => {
    render(<Harness items={["pdf", "xlsx"]} onSelect={() => {}} />);
    const options = await screen.findAllByRole("option");
    act(() => { fireEvent.pointerMove(options[1]); });
    expect(options[1]).toHaveAttribute("aria-selected", "true");
  });

  it("leaves a key an input method is composing to the field", async () => {
    const taken: boolean[] = [];
    render(<Harness items={["pdf"]} onSelect={() => {}} onKey={t => taken.push(t)} />);
    await screen.findByRole("option");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Nachricht" }), { key: "Enter", keyCode: 229 });
    expect(taken).toEqual([false]);
  });

  it("does not show the empty state next to options on reopen", async () => {
    function Reopen() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setOpen(o => !o)}>toggle</button>
          <PromptInputMenu open={open} onOpenChange={setOpen}>
            <PromptInputMenuContent label="Skills">
              <PromptInputMenuItem value="pdf">pdf</PromptInputMenuItem>
              <PromptInputMenuEmpty>Nichts</PromptInputMenuEmpty>
            </PromptInputMenuContent>
            <PromptInputMenuAnchor><Field onKey={() => {}} /></PromptInputMenuAnchor>
          </PromptInputMenu>
        </>
      );
    }
    render(<Reopen />);
    await screen.findByRole("option");
    await waitFor(() => expect(screen.queryByText("Nichts")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "toggle" }));
    fireEvent.click(screen.getByRole("button", { name: "toggle" }));
    await screen.findByRole("option");
    await waitFor(() => expect(screen.queryByText("Nichts")).toBeNull());
  });

  it("does not take Enter when nothing matches", async () => {
    const taken: boolean[] = [];
    render(<Harness items={[]} onSelect={() => {}} onKey={t => taken.push(t)} />);
    await screen.findByText("Nichts");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Nachricht" }), { key: "Enter" });
    expect(taken).toEqual([false]);
  });
});

function ComposerField() {
  const menu = usePromptInputMenu();
  return <PromptInputTextarea aria-label="Nachricht" defaultValue="Hallo" onKeyDown={menu.onKeyDown} {...menu.inputProps} />;
}

function Composer({ open, onSubmit, onSelect }: { open: boolean; onSubmit: () => void; onSelect: () => void }) {
  return (
    <PromptInputMenu open={open} onOpenChange={() => {}}>
      <PromptInputMenuContent label="Skills">
        <PromptInputMenuItem value="pdf" onSelect={onSelect}>pdf</PromptInputMenuItem>
      </PromptInputMenuContent>
      <PromptInputMenuAnchor>
        <PromptInput onSubmit={onSubmit}>
          <ComposerField />
          <PromptInputSubmit aria-label="Senden" />
        </PromptInput>
      </PromptInputMenuAnchor>
    </PromptInputMenu>
  );
}

// Oracle: PromptInputTextarea runs the consumer's onKeyDown first and keeps
// its own Enter-to-send for every key the consumer did not take.
describe("PromptInputTextarea with a menu", () => {
  it("picks on Enter while the menu is open, without sending", async () => {
    const onSubmit = vi.fn();
    const onSelect = vi.fn();
    render(<Composer open onSubmit={onSubmit} onSelect={onSelect} />);
    await screen.findByRole("option");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Nachricht" }), { key: "Enter" });
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends on Enter while the menu is closed", async () => {
    const onSubmit = vi.fn();
    render(<Composer open={false} onSubmit={onSubmit} onSelect={() => {}} />);
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Nachricht" }), { key: "Enter" });
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });
});

// Oracle: the chip's contract — label and glyph, a named remove button only with onRemove;
// the attachment row shows for a leading chip alone.
describe("PromptInputChip in the attachment row", () => {
  it("shows the row for a leading chip without files, and removes", () => {
    const onRemove = vi.fn();
    render(
      <PromptInput onSubmit={() => {}}>
        <PromptInputAttachments leading={<PromptInputChip icon={<svg />} label="fristen" removeLabel="Skill fristen entfernen" onRemove={onRemove} />}>
          {() => null}
        </PromptInputAttachments>
      </PromptInput>,
    );
    expect(screen.getByText("fristen")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Skill fristen entfernen" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("renders no row without a chip or files", () => {
    const { container } = render(
      <PromptInput onSubmit={() => {}}>
        <PromptInputAttachments>{() => null}</PromptInputAttachments>
      </PromptInput>,
    );
    expect(container.querySelector("[data-slot=prompt-input-attachments]")).toBeNull();
  });
});
