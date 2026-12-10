import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Search as SearchIcon, X } from "lucide-react";
import { expect } from "storybook/test";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "./input-group";

/**
 * A field with things attached at its edges: an icon, a hint, a button.
 * JLURAG's chat composer is one (`PromptInput` renders an `InputGroup`; see
 * `Components/AI/PromptInputAdaptiveTextarea → ChatComposer`); this is the
 * plain form.
 */
const meta = {
  title: "Components/Forms/InputGroup",
  component: InputGroup,
  parameters: { layout: "padded" },
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

function SearchField() {
  const [value, setValue] = useState("Prüfung");
  return (
    <InputGroup className="w-96">
      <InputGroupAddon>
        <SearchIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        aria-label="Quellen durchsuchen"
        placeholder="Quellen durchsuchen …"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupText>12 Treffer</InputGroupText>
        {value && (
          <InputGroupButton size="icon-xs" aria-label="Suche leeren" onClick={() => setValue("")}>
            <X aria-hidden="true" />
          </InputGroupButton>
        )}
      </InputGroupAddon>
    </InputGroup>
  );
}

/**
 * **A search field** with a leading icon, a hit count and a clear button.
 *
 * `play` (Chromium), oracles in brackets:
 * 1. the addons sit inside the field's frame, the icon before the text and
 *    the button after it [the boxes];
 * 2. a click on the icon puts the focus into the field — the addon is part
 *    of the field, not dead space [focus];
 * 3. the clear button empties the field [the value].
 */
export const Search: Story = {
  render: () => <SearchField />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const group = canvasElement.querySelector<HTMLElement>("[data-slot='input-group']")!;
    const field = canvas.getByRole("textbox", { name: "Quellen durchsuchen" });
    const icon = group.querySelector("svg")!;
    const clear = canvas.getByRole("button", { name: "Suche leeren" });
    const frame = group.getBoundingClientRect();
    await expect(icon.getBoundingClientRect().right).toBeLessThanOrEqual(field.getBoundingClientRect().left + 1);
    await expect(clear.getBoundingClientRect().right).toBeLessThanOrEqual(frame.right);
    await expect(icon.getBoundingClientRect().left).toBeGreaterThanOrEqual(frame.left);

    await userEvent.click(icon);
    await expect(field).toHaveFocus();

    await userEvent.click(clear);
    await expect(field).toHaveValue("");
  },
};

/**
 * **Invalid**: `aria-invalid` on the control turns the whole frame to the
 * error colour, not only the input inside it.
 *
 * `play` oracle: the frame's border colour equals the `--color-error` token
 * [computed style against the token, read back through a probe].
 */
export const Invalid: Story = {
  render: () => (
    <InputGroup className="w-96">
      <InputGroupInput aria-label="Kürzel" aria-invalid="true" defaultValue="Ä!" />
      <InputGroupAddon align="inline-end">
        <InputGroupText>Nur Buchstaben</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  ),
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector<HTMLElement>("[data-slot='input-group']")!;
    const probe = document.createElement("span");
    probe.style.color = "var(--color-error)";
    canvasElement.appendChild(probe);
    const error = getComputedStyle(probe).color;
    probe.remove();
    await expect(getComputedStyle(group).borderTopColor).toBe(error);
  },
};

/**
 * `size="sm"`: the small field of a dense editor, as ki-chat's sample editor („Start: 02:20"): 28px
 * high, no shadow, the label small and semibold inside, the value small, bold and centred.
 */
export const Small: Story = {
  render: () => (
    <div className="flex max-w-xl gap-2">
      <InputGroup size="sm" className="min-w-0 flex-1">
        <InputGroupAddon>
          <label htmlFor="start">Start</label>
          <span aria-hidden="true">:</span>
        </InputGroupAddon>
        <InputGroupInput id="start" defaultValue="02:20" inputMode="numeric" />
      </InputGroup>
      <InputGroup size="sm" className="min-w-0 flex-1">
        <InputGroupAddon>
          <label htmlFor="end">Ende</label>
          <span aria-hidden="true">:</span>
        </InputGroupAddon>
        <InputGroupInput id="end" defaultValue="02:25" inputMode="numeric" />
      </InputGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector<HTMLElement>("[data-slot=input-group][data-size=sm]");
    if (!field) throw new Error("no small field");
    await expect(Math.round(field.getBoundingClientRect().height)).toBe(28);
    await expect(getComputedStyle(field).boxShadow).toBe("none");
    const value = canvasElement.querySelector<HTMLInputElement>("#start");
    if (!value) throw new Error("no value");
    await expect(getComputedStyle(value).fontWeight).toBe("700");
    await expect(getComputedStyle(value).textAlign).toBe("center");
  },
};
