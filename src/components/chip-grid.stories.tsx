import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus } from "lucide-react";
import { expect, within } from "storybook/test";
import { Button } from "./button";
import { ChipGrid } from "./chip-grid";
import { IconAction } from "./icon-action";

/** The samples of a voice (ki-chat's „Beispiel 1“ …), `count` of them, with the plus that adds one. */
function Samples({ count, width }: { count: number; width: string }) {
  return (
    <div style={{ maxWidth: width }} className="w-full rounded-lg border border-outline-variant p-4">
      <ChipGrid
        aria-label="Beispiele von Stimme 1"
        role="group"
        action={
          <IconAction size="icon-sm" variant="dashed" label="Weiteres Beispiel hinzufügen">
            <Plus aria-hidden="true" className="size-4" />
          </IconAction>
        }
      >
        {Array.from({ length: count }, (_, index) => (
          <Button key={index} type="button" variant="chip" size="sm" className="w-full" aria-pressed={index === 1}>
            {`Beispiel ${index + 1}`}
          </Button>
        ))}
      </ChipGrid>
    </div>
  );
}

const meta = {
  title: "Components/Actions/ChipGrid",
  component: Samples,
  parameters: { layout: "padded" },
  args: { count: 7, width: "40rem" },
} satisfies Meta<typeof Samples>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Seven samples in a dialog's width: five in the first row, two under the first two, the plus beside the first row. */
export const Seven: Story = {
  // ORACLES: the developer's sketch (10.12.2026) — every chip as wide as the first, the plus right of the fifth.
  play: async ({ canvas }) => {
    const chips = within(canvas.getByRole("group", { name: "Beispiele von Stimme 1" })).getAllByRole("button", {
      name: /^Beispiel/,
    });
    const first = chips[0]!.getBoundingClientRect();
    for (const chip of chips) await expect(Math.round(chip.getBoundingClientRect().width)).toBe(Math.round(first.width));
    // The sixth starts a new row under the first.
    await expect(Math.round(chips[5]!.getBoundingClientRect().left)).toBe(Math.round(first.left));
    const add = canvas.getByRole("button", { name: "Weiteres Beispiel hinzufügen" }).getBoundingClientRect();
    await expect(add.left).toBeGreaterThan(chips[4]!.getBoundingClientRect().right);
    await expect(Math.round(add.top)).toBe(Math.round(first.top));
  },
};

/** Twelve samples: three rows of five and two; the plus stays beside the first row. */
export const Twelve: Story = { args: { count: 12 } };

/** Three samples: as wide as in a full row, the rest of it left empty; the plus in its own column. */
export const Three: Story = { args: { count: 3 } };

/** A narrow dialog: three columns, then two; the chips stay equal. */
export const Narrow: Story = {
  args: { count: 7, width: "22rem" },
  // ORACLES: 22rem minus the frame's padding is under 24rem: two columns, so the third chip starts the second row.
  play: async ({ canvas }) => {
    const chips = canvas.getAllByRole("button", { name: /^Beispiel/ });
    await expect(Math.round(chips[2]!.getBoundingClientRect().left)).toBe(Math.round(chips[0]!.getBoundingClientRect().left));
  },
};
