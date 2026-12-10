import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SpeakerColorPicker } from "./speaker-color-picker";
import { NotchedInput } from "./notched-input";
import type { SpeakerColor } from "../lib/category-color";

/**
 * A speaker's colour, picked on the speaker's own dot (after ki-chat's avatar picker). The dot grows and
 * darkens under the pointer, says „Farbe ändern" as its tooltip and opens the ten speaker colours under
 * it. The value is a key such as `"category-3"`: store it as it is.
 */
const meta = {
  title: "Components/Forms/SpeakerColorPicker",
  component: SpeakerColorPicker,
  parameters: { layout: "padded" },
  args: { label: "Farbe von Stimme 1", value: "category-6", onChange: () => undefined },
  render: function Render(args) {
    const [value, setValue] = React.useState<SpeakerColor>(args.value);
    return <SpeakerColorPicker {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof SpeakerColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/**
 * The grid open: ten colours, five a row, the chosen one ringed and focused.
 *
 * `play` oracle: ki-chat's 5×2 picker — ten toggle buttons, the current colour pressed.
 */
export const Open: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Farbe von Stimme 1: Blau" }));
    const grid = within(document.body).getByRole("group", { name: "Farben" });
    await expect(grid.querySelectorAll("button")).toHaveLength(10);
    await expect(within(grid).getByRole("button", { name: "Blau" })).toHaveAttribute("aria-pressed", "true");
  },
};

/**
 * By keyboard: Enter opens the grid on the chosen colour, Tab walks the colours, Enter picks one and
 * the grid closes.
 *
 * `play` oracle: WAI-ARIA disclosure — focus moves into the panel and comes back to the trigger.
 */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("button", { name: /^Farbe von Stimme 1/ });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await expect(within(document.body).getByRole("button", { name: "Blau" })).toHaveFocus();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveAccessibleName("Farbe von Stimme 1: Himmelblau");
  },
};

/** The dot in front of a voice's name field, as in „Sprecher anpassen“. */
export const InARow: Story = {
  render: function Render(args) {
    const [colors, setColors] = React.useState<SpeakerColor[]>(["category-6", "category-2", "category-8"]);
    return (
      <div className="flex max-w-md flex-col gap-4">
        {colors.map((color, index) => (
          <div key={index} className="flex items-center gap-3">
            <SpeakerColorPicker
              {...args}
              label={`Farbe von Stimme ${index + 1}`}
              value={color}
              onChange={(next) => setColors((all) => all.map((c, i) => (i === index ? next : c)))}
            />
            <NotchedInput label={`Stimme ${index + 1}`} placeholder="Name" className="flex-1" />
          </div>
        ))}
      </div>
    );
  },
};

/** Small and large dots, and a disabled one. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <SpeakerColorPicker {...args} size="sm" />
      <SpeakerColorPicker {...args} />
      <SpeakerColorPicker {...args} size="lg" />
      <SpeakerColorPicker {...args} disabled />
    </div>
  ),
};
