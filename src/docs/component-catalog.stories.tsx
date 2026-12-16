import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ComponentCatalog } from "./component-catalog";
import type { CatalogSection } from "./catalog";

/*
 * The page `Components/Overview` draws `ComponentCatalog` over Storybook's own
 * index and manifest, which a story test has no server for. This story feeds
 * it a fixture instead, so the grouping, the filter and the links are checked
 * in Chromium.
 */

const item = (name: string, summary: string, guide = false) => ({
  id: `components-${name.toLowerCase()}`,
  name,
  summary,
  href: `./?path=/docs/components-${name.toLowerCase()}--docs`,
  stories: 3,
  guide,
});

const sections: CatalogSection[] = [
  {
    name: "Components",
    groups: [
      {
        name: "Actions",
        items: [item("Button", "The system's button.", true), item("CopyButton", "Copies a text to the clipboard.")],
      },
      { name: "Forms", items: [item("Input", "A single-line text field."), item("Switch", "")] },
    ],
  },
  { name: "Primitives", groups: [{ name: "", items: [item("Stack", "Vertical rhythm between blocks.")] }] },
];

const meta = {
  title: "Internals/ComponentCatalog",
  component: ComponentCatalog,
  parameters: { layout: "padded" },
  // A fixture for the tests, not a part of the design system: checked, but not
  // in the sidebar and without a docs page.
  tags: ["!dev", "!autodocs"],
  args: { sections },
} satisfies Meta<typeof ComponentCatalog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Sections with their count, groups under them, one card per building block. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const components = within(canvas.getByRole("region", { name: /^Components/ }));
    await expect(components.getByRole("heading", { level: 2 })).toHaveTextContent("Components 4");
    await expect(components.getByRole("heading", { level: 3, name: "Forms" })).toBeVisible();
    await expect(components.getAllByRole("link")).toHaveLength(4);

    const button = components.getByRole("link", { name: /Button.*The system's button\./ });
    await expect(button).toHaveAttribute("href", "./?path=/docs/components-button--docs");
    await expect(within(button).getByText("Guide")).toBeVisible();
    // A component without a sentence still has its card.
    await expect(components.getByRole("link", { name: "Switch" })).toBeVisible();
    // A section without groups draws no group heading.
    const primitives = within(canvas.getByRole("region", { name: /^Primitives/ }));
    await expect(primitives.queryByRole("heading", { level: 3 })).toBeNull();
  },
};

/** The field filters by name and description; empty groups and sections go. */
export const Filtered: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const filter = canvas.getByRole("searchbox", { name: "Filter building blocks" });
    await userEvent.type(filter, "clipboard");
    await expect(canvas.getAllByRole("link")).toHaveLength(1);
    await expect(canvas.getByRole("link", { name: /CopyButton/ })).toBeVisible();
    await expect(canvas.queryByRole("region", { name: /^Primitives/ })).toBeNull();
    await expect(canvas.queryByRole("heading", { level: 3, name: "Forms" })).toBeNull();

    await userEvent.clear(filter);
    await userEvent.type(filter, "nothing like this");
    await expect(canvas.queryByRole("link")).toBeNull();
    await expect(canvas.getByText(/Nothing matches/)).toBeVisible();
  },
};
