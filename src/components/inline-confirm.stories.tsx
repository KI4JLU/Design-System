import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Trash2 } from "lucide-react";
import { InlineConfirm } from "./inline-confirm";

const meta: Meta<typeof InlineConfirm> = {
  title: "Components/Actions/InlineConfirm",
  component: InlineConfirm,
  args: { label: "Beispiel löschen", icon: <Trash2 aria-hidden="true" />, onConfirm: fn() },
};
export default meta;
type Story = StoryObj<typeof InlineConfirm>;

/** At rest: one red icon button (`ghost-destructive`), the error container on hover. */
export const Default: Story = {};

/** Pressed: ✕ and ✓ framed together in its place; ✕ has the focus, the filled red ✓ (`destructive`) runs the action. */
export const Asking: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Beispiel löschen" }));
    await expect(canvas.getByRole("button", { name: "Abbrechen" })).toHaveFocus();
    await expect(args.onConfirm).not.toHaveBeenCalled();
  },
};
