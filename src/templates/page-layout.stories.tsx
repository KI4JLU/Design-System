import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Bell, CheckCheck, Settings } from "lucide-react";
import { PageLayout, PageSection } from "./page-layout";
import { FilterChips } from "../components/filter-chips";
import { IconAction } from "../components/icon-action";
import { IconTile } from "../components/icon-tile";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "../components/item";
import { TemplateAnatomy } from "../docs/template-anatomy";
import { showsEverySlot } from "../test/fixtures/anatomy";

const meta = {
  title: "Templates/PageLayout",
  component: PageLayout,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
  args: { label: "Updates" },
} satisfies Meta<typeof PageLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = (title: string, text: string, unread = false) => (
  <Item key={title} role="listitem" size="sm" variant={unread ? "highlight" : "default"}>
    <ItemMedia>
      <IconTile size="md"><Bell /></IconTile>
    </ItemMedia>
    <ItemContent className="min-w-0">
      <ItemTitle>{title}</ItemTitle>
      <ItemDescription>{text}</ItemDescription>
    </ItemContent>
  </Item>
);

/** Every slot with its name on it. */
export const Anatomy: Story = {
  render: () => <TemplateAnatomy template={PageLayout} views={[{ props: { label: "Anatomy" } }]} />,
  play: showsEverySlot(PageLayout),
};

/** A feed: filters and actions in the toolbar, one `PageSection` per day. */
export const Example: Story = {
  args: {
    title: "Updates",
    description: "What happened in your projects.",
    size: "content",
    filters: (
      <FilterChips
        aria-label="Type"
        value="all"
        onValueChange={() => {}}
        options={[
          { value: "all", label: "All", count: 3 },
          { value: "documents", label: "Documents", count: 1 },
          { value: "people", label: "People", count: 2 },
        ]}
      />
    ),
    toolbarActions: (
      <>
        <IconAction variant="outline" label="Mark all as read"><CheckCheck /></IconAction>
        <IconAction variant="outline" label="Settings"><Settings /></IconAction>
      </>
    ),
    children: (
      <>
        <PageSection heading="Today">
          <ItemGroup variant="card">
            {row("New document in “Annual report”", "Jane Doe added “Figures”.", true)}
            {row("You joined “Budget”", "John Smith invited you.")}
          </ItemGroup>
        </PageSection>
        <PageSection heading="Yesterday">
          <ItemGroup variant="card">{row("Maintenance on Friday", "The app is offline from 6 to 8 pm.")}</ItemGroup>
        </PageSection>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Updates" })).toBeVisible();
    await expect(canvas.getByRole("heading", { level: 2, name: "Today" })).toBeVisible();
    await expect(canvas.getByRole("region", { name: "Yesterday" })).toBeVisible();
  },
};

/** The toolbar's „Slots" toggle: the same page with an outline and a name around what fills each slot. */
export const SlotsShown: Story = {
  ...Example,
  tags: ["!dev", "!autodocs"],
  globals: { slots: "show" },
  play: async ({ canvas }) => {
    const overlay = await waitFor(() => {
      const element = document.querySelector<HTMLElement>("[data-slot-overlay]");
      if (!element || element.childElementCount === 0) throw new Error("no outlines yet");
      return element;
    });
    const names = [...overlay.children].map((box) => box.textContent);
    await expect(names.sort()).toEqual(["children", "description", "filters", "title", "toolbarActions"]);
    // The outline lies on the content: the title's box is the box of its text.
    const title = overlay.querySelector("[data-outline='title']")!.firstElementChild!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(canvas.getByRole("heading", { level: 1 }));
    await expect(Math.abs(title.left - range.getBoundingClientRect().left)).toBeLessThanOrEqual(1);
    await expect(Math.abs(title.top - range.getBoundingClientRect().top)).toBeLessThanOrEqual(1);
    // No name lies on another, and none runs off the screen.
    const labels = [...overlay.children].map((box) => box.lastElementChild!.getBoundingClientRect());
    for (const [index, a] of labels.entries()) {
      await expect(a.right).toBeLessThanOrEqual(window.innerWidth);
      for (const b of labels.slice(index + 1)) {
        await expect(a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom).toBe(false);
      }
    }
  },
};
