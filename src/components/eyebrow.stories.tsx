import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Eyebrow } from "./eyebrow";

const meta: Meta<typeof Eyebrow> = {
  title: "Components/Data Display/Eyebrow",
  component: Eyebrow,
  args: { children: "Vorschau", tone: "default" },
  argTypes: { tone: { control: "inline-radio", options: ["default", "muted"] } },
};
export default meta;
type Story = StoryObj<typeof Eyebrow>;

/** The label of a block: written in normal case, shown in capitals. */
export const Default: Story = {};

/** `muted`: a quieter label, a group in a list or a caption over a field. */
export const Muted: Story = { args: { tone: "muted", children: "Herunterladen als" } };

/** `asChild` on a heading when the label names a section: the level is the call site's. */
export const AsHeading: Story = {
  render: () => (
    <section className="flex flex-col gap-3">
      <Eyebrow asChild tone="muted">
        <h3>Meine Vorlagen</h3>
      </Eyebrow>
      <p className="m-0 text-sm">Die Karten der Vorlagen stehen darunter.</p>
    </section>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("heading", { level: 3, name: "Meine Vorlagen" })).toBeInTheDocument();
  },
};
