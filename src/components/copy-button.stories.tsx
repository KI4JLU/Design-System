import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Bookmark, Settings } from "lucide-react";
import { CopyButton } from "./copy-button";
import { IconAction } from "./icon-action";

const meta = {
  title: "Components/Actions/CopyButton",
  component: CopyButton,
  args: { text: "Guten Tag, willkommen an der Justus-Liebig-Universität Gießen." },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Copies `text`. The tooltip says „Kopieren“ and, for a moment after a copy, „Kopiert!“, which a
 * polite live region reads out too. Without a text the button is off.
 */
export const Playground: Story = {
  play: async ({ canvas }) => {
    // A headless browser refuses clipboard writes without a permission; a stub stands in for it.
    const written: string[] = [];
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text: string) => void written.push(text) },
      configurable: true,
    });
    await userEvent.click(canvas.getByRole("button", { name: "Kopieren" }));
    await waitFor(() => expect(within(document.body).getAllByText("Kopiert!").length).toBeGreaterThan(0));
    await expect(written).toEqual(["Guten Tag, willkommen an der Justus-Liebig-Universität Gießen."]);
  },
};

/** Nothing to copy yet: the button is disabled. */
export const Empty: Story = { args: { text: undefined } };

/** `whenEmpty="confirm"`: stays usable without a text and only confirms (a board that may still be empty). */
export const ConfirmWhenEmpty: Story = { args: { text: undefined, whenEmpty: "confirm" } };

/** Another language: `labels` replaces both words. */
export const English: Story = { args: { labels: { copy: "Copy", copied: "Copied!" } } };

/**
 * `IconAction` is the icon button with a tooltip that `CopyButton` is built on: the label is the
 * accessible name and the tooltip; `Button` props pass through (`aria-expanded` for a toggle).
 */
export const IconActions: Story = {
  render: () => (
    <div className="flex items-center gap-1">
      <IconAction label="Einstellungen" aria-expanded={false} aria-controls="panel">
        <Settings aria-hidden className="size-4" />
      </IconAction>
      <IconAction label="Merken" tooltip="Zu den Favoriten">
        <Bookmark aria-hidden className="size-4" />
      </IconAction>
      <IconAction label="Gesperrt" disabled>
        <Settings aria-hidden className="size-4" />
      </IconAction>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Einstellungen" })).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByRole("button", { name: "Gesperrt" })).toBeDisabled();
  },
};
