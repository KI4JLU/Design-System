import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListCollapse } from "lucide-react";
import { Button } from "./button";
import { LabeledSeparator, Separator } from "./separator";

/**
 * A thin rule between two blocks, or between two controls in a row.
 * shadcn/ui `separator`
 * (https://ui.shadcn.com/r/styles/new-york-v4/separator.json), imported with
 * the shadcn CLI as a registry dependency of `button-group`. Radix Separator:
 * decorative by default (hidden from assistive technology).
 */
const meta = {
  title: "Components/Data Display/Separator",
  component: Separator,
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A horizontal rule between two blocks. */
export const Horizontal: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-3 text-sm">
      <span>Oben</span>
      <Separator />
      <span>Unten</span>
    </div>
  ),
};

/** A vertical rule between inline items. */
export const Vertical: Story = {
  render: () => (
    <div className="flex h-5 items-center gap-3 text-sm">
      <span>Links</span>
      <Separator orientation="vertical" />
      <span>Rechts</span>
    </div>
  ),
};

/** A rule with a line of text on it, between two blocks of a transcript. */
export const Labeled: Story = {
  render: () => (
    <div className="w-[32rem]">
      <LabeledSeparator>
        <ListCollapse aria-hidden="true" className="size-3.5" />
        38 ältere Nachrichten zusammengefasst · 14:32
      </LabeledSeparator>
    </div>
  ),
};

/** The text as a control: a ghost button that opens what the rule stands for. */
export const LabeledControl: Story = {
  render: () => (
    <div className="w-[32rem]">
      <LabeledSeparator>
        <Button variant="ghost" size="sm" aria-expanded={false}>
          <ListCollapse aria-hidden="true" />
          38 ältere Nachrichten zusammengefasst · 14:32
        </Button>
      </LabeledSeparator>
    </div>
  ),
};
