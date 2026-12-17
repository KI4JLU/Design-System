import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useState } from "react";
import { BookOpen, Plus, Search, Star, Users } from "lucide-react";
import {
  SectionedGridLayout,
  type SectionedGridLayoutProps,
  type SectionedGridSection,
} from "./sectioned-grid-layout";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "../components/card";
import { SectionEmpty, SectionGrid, SectionHeader, SectionPanel } from "../docs/section-fields";
import { FieldsTable, Slot, TemplateAnatomy } from "../docs/template-anatomy";
import { showsEverySlot } from "../test/fixtures/anatomy";

// The grid cells are built locally here and deliberately app-neutral: no
// existing Card story has the shape of a grid cell (Card.Basic brings a
// `max-w-sm` and a stats body, Card.Interactive renders its own two-column
// grid). The density of a real cell is kept: title, meta line, a status
// badge, an action.
const CELLS = [
  { name: "Annual report", meta: "Edited two hours ago", tone: "primary", state: "Shared" },
  { name: "Budget", meta: "Edited three days ago", tone: "neutral", state: "Private" },
  { name: "Website", meta: "Edited last week", tone: "neutral", state: "Private" },
  { name: "Summer school", meta: "Edited two weeks ago", tone: "primary", state: "Shared" },
] as const;

function DemoCells({ count = CELLS.length }: { count?: number }) {
  return (
    <>
      {CELLS.slice(0, count).map((cell) => (
        <Card key={cell.name} interactive className="flex flex-col">
          <CardHeader>
            <div className="flex items-start justify-between gap-stack-sm">
              <CardTitle className="text-body-base">{cell.name}</CardTitle>
              <Badge tone={cell.tone}>{cell.state}</Badge>
            </div>
            <CardDescription>{cell.meta}</CardDescription>
          </CardHeader>
          <CardFooter className="mt-auto">
            <Button variant="outline" size="sm">
              Open
            </Button>
          </CardFooter>
        </Card>
      ))}
    </>
  );
}

/** The "create" cell: the first cell of the same grid, not a row of its own. */
function CreateCell({ label }: { label: string }) {
  return (
    <Button
      variant="outline"
      className="h-full min-h-40 w-full flex-col gap-stack-sm border-dashed"
      aria-label={label}
    >
      <Plus width="1.5em" height="1.5em" aria-hidden />
      <span>{label}</span>
    </Button>
  );
}

const meta = {
  title: "Templates/SectionedGridLayout",
  component: SectionedGridLayout,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
  // Base args only for the props table: every story renders through `render`
  // with its own state, because the open/closed state lives with the consumer
  // and can only exist as local state in Storybook.
  args: {
    label: "Projects",
    title: "Projects",
    sections: [],
    cols: 3,
  },
  argTypes: {
    sections: { control: false },
    title: { control: false },
    description: { control: false },
    actions: { control: false },
  },
} satisfies Meta<typeof SectionedGridLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

const closed = { onOpenChange: () => {}, isOpen: false };

// Elements, not strings, where a section takes content: the „Slots" toggle marks
// elements inside a structure.
const SECTIONS: SectionedGridSection[] = [
  {
    ...closed,
    id: "favorites",
    isOpen: true,
    title: <>Favourites</>,
    icon: <Star className="text-primary" width="1em" height="1em" aria-hidden />,
    count: 2,
    items: <DemoCells count={2} />,
  },
  {
    ...closed,
    id: "discover",
    title: <>Discover</>,
    icon: <Search className="text-on-surface-variant" width="1em" height="1em" aria-hidden />,
    body: <p className="m-0 text-body-base text-on-surface-variant">A whole panel of its own can go here, not only a grid.</p>,
  },
  {
    ...closed,
    id: "shared",
    title: <>Shared with me</>,
    icon: <Users className="text-on-surface-variant" width="1em" height="1em" aria-hidden />,
    count: 0,
    emptyState: <>Nothing shared yet.</>,
  },
  {
    ...closed,
    id: "mine",
    isOpen: true,
    title: <>My projects</>,
    icon: <BookOpen className="text-on-surface-variant" width="1em" height="1em" aria-hidden />,
    count: 4,
    headerAction: (
      <Button variant="outline" size="sm">
        <Plus width="1em" height="1em" aria-hidden />
        <span>New</span>
      </Button>
    ),
    createCell: <CreateCell label="New project" />,
    items: <DemoCells />,
  },
];

/**
 * Keeps which sections are open, as an app does: the state lives outside the
 * template. The sections' own `isOpen` is where it starts.
 */
function Interactive({ sections, ...props }: SectionedGridLayoutProps) {
  const [open, setOpen] = useState(() => new Map(sections.map(({ id, isOpen }) => [id, isOpen])));
  return (
    <SectionedGridLayout
      {...props}
      sections={sections.map((section) => ({
        ...section,
        isOpen: open.get(section.id) ?? false,
        onOpenChange: (isOpen) => setOpen((previous) => new Map(previous).set(section.id, isOpen)),
      }))}
    />
  );
}

const page = {
  title: "Projects",
  description: "Everything you work on, sorted by how you use it.",
  actions: <span className="text-body-base text-on-surface-variant">6 projects</span>,
  sections: SECTIONS,
};

const section = { onOpenChange: () => {}, isOpen: true, title: <Slot name="sections.title" /> };

/** Every slot with its name on it, and the three things a section's body can be. */
export const Anatomy: Story = {
  render: () => (
    <TemplateAnatomy
      template={SectionedGridLayout}
      views={[
        {
          props: {
            label: "Anatomy",
            sections: [
              {
                ...section,
                id: "grid",
                icon: <Slot name="sections.icon" />,
                count: 3,
                headerAction: <Slot name="sections.headerAction" />,
                createCell: <Slot name="sections.createCell" block />,
                items: [1, 2].map((n) => <Slot key={n} name="sections.items" block />),
              },
              { ...section, id: "empty", emptyState: <Slot name="sections.emptyState" /> },
              { ...section, id: "free", body: <Slot name="sections.body" block /> },
            ],
          },
        },
      ]}
    />
  ),
  play: showsEverySlot(SectionedGridLayout),
};

/** The guide's tables of section fields, read from the types. Hidden: a check, not an example. */
export const SectionFields: Story = {
  tags: ["!dev"],
  render: () => (
    <>
      <FieldsTable of={SectionHeader} label="Header" />
      <FieldsTable of={SectionGrid} label="Grid" />
      <FieldsTable of={SectionEmpty} label="Empty" />
      <FieldsTable of={SectionPanel} label="Panel" />
    </>
  ),
  play: async ({ canvas }) => {
    const fields = (label: string) =>
      [...canvas.getByRole("table", { name: label }).querySelectorAll("tbody tr")].map((row) => row.querySelector("code")?.textContent);
    // One field per table, and none of another shape's: the list itself is the types' business.
    await expect(fields("Header")).toContain("headerAction");
    const shapes = { Grid: "items", Empty: "emptyState", Panel: "body" };
    for (const label of Object.keys(shapes)) {
      await expect(fields(label).filter((name) => Object.values(shapes).includes(name ?? ""))).toEqual([shapes[label as keyof typeof shapes]]);
    }
  },
};

/**
 * A title row, then sections. Two are open, two closed — the state
 * comes from outside, and the template never changes it itself.
 */
export const Example: Story = {
  args: page,
  render: (args) => <Interactive {...args} />,
};

/**
 * All sections closed: only the header rows remain. The body is
 * **unmounted**, not hidden with CSS — expanding mounts it again (and so
 * triggers a reload, if the body brings one).
 */
export const AllCollapsed: Story = {
  args: { ...page, sections: SECTIONS.map((entry) => ({ ...entry, isOpen: false })) },
  render: (args) => <Interactive {...args} />,
};

/**
 * **One level lower, all of it.** `headingLevel={2}` shifts the page title
 * **and** every section heading together — title `h2`, sections `h3`. The two
 * levels are a single number and its successor, no longer two fixed values:
 * before, a forced `h1` and a forced `h2` stood side by side and couldn't move
 * together.
 *
 * For a page whose `<h1>` is elsewhere (admin frame, CMS) — there it is the
 * difference between a clean outline and a second `<h1>`.
 */
export const NestedHeadingLevels: Story = {
  args: { ...page, headingLevel: 2 },
  render: (args) => (
    <div className="flex flex-col gap-stack-md">
      <div className="px-margin-page pt-8">
        <h1 className="m-0 font-headline-md text-display-lg text-on-surface">Administration</h1>
      </div>
      <Interactive {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    // Oracle: the document outline (ARIA in HTML: h1–h6 -> `heading` + level).
    // Exactly one element at level 1, and it belongs to the frame, not the
    // template; the four sections are at level 3.
    const levels = [...canvasElement.querySelectorAll("h1, h2, h3, h4, h5, h6")].map(
      (heading) => heading.tagName,
    );
    await expect(levels).toEqual(["H1", "H2", "H3", "H3", "H3", "H3"]);
  },
};
