import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { questionMessages } from "../test/fixtures/a2ui-question";
import { A2uiView } from "./a2ui-view";

/**
 * Shows an interface an agent describes with [A2UI](https://a2ui.org) v1.0,
 * built from design-system components. Imported from
 * `@ki4jlu/design-system/a2ui`, an entry of its own: load it lazily.
 */
const meta = {
  title: "Components/AI/A2uiView",
  component: A2uiView,
  args: { messages: questionMessages, onAction: fn() },
  decorators: [(Story) => <div className="max-w-2xl"><Story /></div>],
} satisfies Meta<typeof A2uiView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Question: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("radio", { name: /Kurzfassung/ }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Web" }));
    const send = canvas.getByRole("button", { name: "Antworten" });
    await waitFor(() => expect(send).toBeEnabled());
    await userEvent.click(send);
    await waitFor(() => expect(args.onAction).toHaveBeenCalled());
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Fallback: Story = { args: { messages: [], fallback: "Die Oberfläche lässt sich nicht anzeigen." } };
