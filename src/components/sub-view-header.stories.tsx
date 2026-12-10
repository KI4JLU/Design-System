import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";
import { SubViewHeader } from "./sub-view-header";

const onBack = fn();

const meta = {
  title: "Primitives/SubViewHeader",
  component: SubViewHeader,
  args: {
    title: "Konto anlegen",
    description: "Lege ein Konto mit Passwort an. Danach bekommst du einen Einrichtungslink für die Person.",
    back: { trail: ["Benutzer"], onClick: onBack },
  },
} satisfies Meta<typeof SubViewHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The head of a form that replaced a list inside a settings section. */
export const Playground: Story = {
  // ORACLES: the args' strings and the spy; layout from the browser.
  play: async ({ canvas, userEvent }) => {
    onBack.mockClear();
    const back = canvas.getByRole("button", { name: "Zurück zu Benutzer" });
    const title = canvas.getByRole("heading", { level: 3, name: "Konto anlegen" });
    // Above the title, left-aligned with the title's text (its box spans the header, so measure
    // the text itself).
    const titleText = document.createRange();
    titleText.selectNodeContents(title);
    await expect(back.getBoundingClientRect().bottom).toBeLessThanOrEqual(title.getBoundingClientRect().top);
    await expect(Math.abs(back.getBoundingClientRect().left - titleText.getBoundingClientRect().left)).toBeLessThan(1);
    await userEvent.click(back);
    await expect(onBack).toHaveBeenCalledTimes(1);
  },
};

/** A long trail truncates on one line instead of wrapping. */
export const LongTrail: Story = {
  args: {
    title: "Einrichtungslink für tester4",
    description: undefined,
    back: { trail: ["Einstellungen", "Benutzer und Rollen", "Lokale Konten"], onClick: onBack },
  },
  decorators: [
    (Story) => (
      <div className="w-48">
        <Story />
      </div>
    ),
  ],
  // ORACLES: the args' trail; one line = the label's height is at most its computed line height.
  play: async ({ canvas }) => {
    const back = canvas.getByRole("button", { name: "Zurück zu Einstellungen, Benutzer und Rollen, Lokale Konten" });
    const label = within(back).getByText("Einstellungen · Benutzer und Rollen · Lokale Konten");
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    await expect(label.getBoundingClientRect().height).toBeLessThanOrEqual(parseFloat(getComputedStyle(label).lineHeight) + 0.5);
  },
};
