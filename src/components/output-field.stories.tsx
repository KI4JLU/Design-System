import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { OutputField } from "./output-field";
import { Textarea } from "./textarea";
import { Spinner } from "./spinner";

const meta = {
  title: "Components/Forms/OutputField",
  component: OutputField,
  args: { "aria-label": "Übersetzung", className: "max-w-xl", children: "Guten Tag, willkommen an der Justus-Liebig-Universität Gießen." },
} satisfies Meta<typeof OutputField>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The result of an action, framed like the field it answers. An `<output>`: a polite live region, so
 * a screenreader reads the result once it arrives.
 */
export const Playground: Story = {
  play: async ({ canvas }) => {
    const output = canvas.getByRole("status", { name: "Übersetzung" });
    await expect(output.tagName).toBe("OUTPUT");
    await expect(output).toHaveAttribute("aria-live", "polite");
  },
};

/** `pending` marks the region busy, so the spinner inside is not read out; the result is, when it arrives. */
export const Pending: Story = {
  args: {
    pending: true,
    children: (
      <span className="flex size-full items-center justify-center">
        <Spinner label="Wird übersetzt …" />
      </span>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status", { name: "Übersetzung" })).toHaveAttribute("aria-busy", "true");
  },
};

/** Next to the field it belongs to: `htmlFor` points at it. */
export const BesideItsSource: Story = {
  render: () => (
    <div className="grid max-w-3xl gap-3 sm:grid-cols-2">
      <Textarea id="quelle" aria-label="Text zum Übersetzen" defaultValue="Hello, welcome to Justus Liebig University Giessen." />
      <OutputField htmlFor="quelle" aria-label="Übersetzung">
        Hallo, willkommen an der Justus-Liebig-Universität Gießen.
      </OutputField>
    </div>
  ),
};
