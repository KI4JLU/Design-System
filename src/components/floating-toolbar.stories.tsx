import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowLeftToLine, Undo2, X } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FloatingToolbar, FloatingToolbarSeparator, type FloatingToolbarAnchor } from "./floating-toolbar";
import { Button } from "./button";

const meta = {
  title: "Components/Overlays/FloatingToolbar",
  component: FloatingToolbar,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FloatingToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

const SENTENCES = [
  "Guten Tag, willkommen an der Justus-Liebig-Universität Gießen.",
  "Die Bibliothek ist montags bis freitags von acht bis zwanzig Uhr geöffnet.",
  "Für Fragen wenden Sie sich bitte an das Studierendensekretariat.",
];

/**
 * A toolbar over a clicked sentence. The anchor is the sentence's own element (any object with a
 * `getBoundingClientRect` will do, a text range or a point included): the toolbar sits above it,
 * flips below at the edge of the viewport and follows it on scroll, and Escape and a click
 * elsewhere close it. Nothing is measured here.
 */
function Sentences() {
  const [anchor, setAnchor] = React.useState<FloatingToolbarAnchor | null>(null);
  return (
    <div className="max-w-xl space-y-2 text-base">
      {SENTENCES.map((sentence) => (
        <p key={sentence}>
          <span
            role="button"
            tabIndex={0}
            className="cursor-pointer rounded-sm hover:bg-hover"
            onClick={(event) => setAnchor(event.currentTarget)}
            onKeyDown={(event) => {
              if (event.key === "Enter") setAnchor(event.currentTarget);
            }}
          >
            {sentence}
          </span>
        </p>
      ))}
      <FloatingToolbar open={anchor !== null} onOpenChange={(open) => !open && setAnchor(null)} anchor={anchor} label="Satzmenü">
        <Button type="button" variant="ghost" size="icon" aria-label="Rückgängig">
          <Undo2 aria-hidden className="size-4" />
        </Button>
        <Button type="button" variant="ghost" size="icon" aria-label="In den Quelltext">
          <ArrowLeftToLine aria-hidden className="size-4" />
        </Button>
        <FloatingToolbarSeparator />
        <Button type="button" variant="ghost" size="sm">
          Umformulieren
        </Button>
        <Button type="button" variant="ghost" size="sm" disabled>
          Wort ersetzen
        </Button>
        <FloatingToolbarSeparator />
        <Button type="button" variant="ghost" size="icon" aria-label="Schließen" onClick={() => setAnchor(null)}>
          <X aria-hidden className="size-4" />
        </Button>
      </FloatingToolbar>
    </div>
  );
}

export const OverASentence: Story = {
  args: { open: false, onOpenChange: () => {}, anchor: null, label: "Satzmenü", children: null },
  render: () => <Sentences />,
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByText(SENTENCES[1]));
    const toolbar = await body.findByRole("toolbar", { name: "Satzmenü" });
    await expect(toolbar).toBeVisible();
    await userEvent.click(within(toolbar).getByRole("button", { name: "Umformulieren" }));
    // Arrow keys move between the actions; the disabled one is skipped.
    await userEvent.keyboard("{ArrowRight}");
    await expect(within(toolbar).getByRole("button", { name: "Schließen" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("toolbar")).toBeNull());
  },
};

/** A click on another sentence moves the toolbar there; a click on empty space closes it. */
export const MovesWithTheClick: Story = {
  args: OverASentence.args,
  render: () => <Sentences />,
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByText(SENTENCES[0]));
    await body.findByRole("toolbar");
    await userEvent.click(canvas.getByText(SENTENCES[2]));
    await body.findByRole("toolbar");
    await userEvent.click(canvasElement.ownerDocument.body);
    await waitFor(() => expect(body.queryByRole("toolbar")).toBeNull());
  },
};
