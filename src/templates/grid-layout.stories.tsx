import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { FolderPlus, Plus } from "lucide-react";
import { GridLayout } from "./grid-layout";
import { Button } from "../components/button";
import { Card, CardDescription, CardHeader, CardTitle } from "../components/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "../components/empty";
import { FilterChips } from "../components/filter-chips";
import { Item, ItemContent, ItemDescription, ItemTitle } from "../components/item";
import { Slot, TemplateAnatomy } from "../docs/template-anatomy";
import { showsEverySlot } from "../test/fixtures/anatomy";

const meta = {
  title: "Templates/GridLayout",
  component: GridLayout,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
  args: { label: "Projects" },
} satisfies Meta<typeof GridLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

const PROJECTS = [
  { name: "Annual report", text: "12 documents", favorite: true },
  { name: "Budget", text: "4 documents", favorite: true },
  { name: "Website", text: "31 documents", favorite: false },
  { name: "Summer school", text: "9 documents", favorite: false },
  { name: "Archive", text: "140 documents", favorite: false },
];
type Project = (typeof PROJECTS)[number];

const card = ({ name, text }: Project) => (
  <Card key={name} className="h-full">
    <CardHeader>
      <CardTitle className="text-body-base">{name}</CardTitle>
      <CardDescription>{text}</CardDescription>
    </CardHeader>
  </Card>
);

const page = {
  title: "Projects",
  description: "Everything you work on.",
  filters: (
    <FilterChips
      aria-label="Filter projects"
      value="all"
      onValueChange={() => {}}
      options={[
        { value: "all", label: "All", count: PROJECTS.length },
        { value: "mine", label: "Mine", count: 3 },
      ]}
    />
  ),
  toolbarActions: (
    <Button>
      <Plus size={16} aria-hidden="true" />
      New project
    </Button>
  ),
};

const cell = (name: string, index: number) => <Slot key={index} name={name} block />;

/** Every slot with its name on it: in groups, as a list, and with no cell at all. */
export const Anatomy: Story = {
  render: () => (
    <TemplateAnatomy
      template={GridLayout}
      views={[
        {
          caption: "Cards in groups",
          omit: ["items", "listHeader", "emptyState"],
          props: {
            label: "Cards in groups",
            groups: ["a", "b"].map((id) => ({
              id,
              label: <Slot name="groups.label" />,
              items: [0, 1, 2].map((index) => cell("groups.items", index)),
            })),
          },
        },
        {
          caption: "One list",
          omit: ["title", "description", "filters", "toolbarActions", "emptyState"],
          props: { label: "One list", view: "list", items: [0, 1].map((index) => cell("items", index)) },
        },
        {
          caption: "No cells",
          omit: ["title", "description", "filters", "toolbarActions", "items", "listHeader"],
          props: { label: "No cells", emptyState: <Slot name="emptyState" block /> },
        },
      ]}
    />
  ),
  play: showsEverySlot(GridLayout),
};

/** One grid of cards. */
export const Example: Story = {
  args: { ...page, items: PROJECTS.map(card) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "Projects" })).toBeVisible();
    await expect(canvas.queryByRole("heading", { level: 2 })).toBeNull();
    // As many columns as fit the grid's own width, each at least 17.5rem.
    const cards = PROJECTS.map(({ name }) => canvas.getByText(name));
    let grid = cards[0].parentElement!;
    while (getComputedStyle(grid).display !== "grid" || !cards.every((card) => grid.contains(card))) grid = grid.parentElement!;
    const gap = parseFloat(getComputedStyle(grid).columnGap);
    const min = 17.5 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    const fit = Math.max(1, Math.floor((grid.clientWidth + gap) / (min + gap)));
    const lefts = new Set(cards.map((card) => Math.round(card.getBoundingClientRect().left)));
    await expect(lefts.size).toBe(Math.min(fit, cards.length));
  },
};

/** Two groups with cells: both get a small heading. */
export const InGroups: Story = {
  args: {
    ...page,
    // Elements, not strings: the „Slots" toggle marks elements inside a structure.
    groups: [
      { id: "favorites", label: <>Favourites</>, items: PROJECTS.filter((p) => p.favorite).map(card) },
      { id: "rest", label: <>Other projects</>, items: PROJECTS.filter((p) => !p.favorite).map(card) },
    ],
  },
  play: async ({ canvas }) => {
    const headings = canvas.getAllByRole("heading", { level: 2 });
    await expect(headings.map((h) => h.textContent)).toEqual(["Favourites", "Other projects"]);
  },
};

/** `view="list"`: one column of rows. */
export const AsList: Story = {
  args: {
    ...page,
    view: "list",
    items: PROJECTS.map(({ name, text }) => (
      <Item key={name} variant="outline" size="sm">
        <ItemContent>
          <ItemTitle>{name}</ItemTitle>
          <ItemDescription>{text}</ItemDescription>
        </ItemContent>
      </Item>
    )),
  },
};

/** No cells: `emptyState` takes the grid's place, header and toolbar stay. */
export const NoProjects: Story = {
  args: {
    ...page,
    items: [],
    emptyState: (
      <Empty>
        <EmptyHeader>
          <FolderPlus aria-hidden="true" />
          <EmptyTitle>No projects yet</EmptyTitle>
          <EmptyDescription>Create one and add your first document.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline">New project</Button>
        </EmptyContent>
      </Empty>
    ),
  },
};
