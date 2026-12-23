import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ListFilter, Search } from "lucide-react";
import { DashboardLayout } from "./dashboard-layout";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { Card } from "../components/card";
import { FilterMenu } from "../components/filter-menu";
import { Grid } from "../components/grid";
import { Input } from "../components/input";
import { ListToolbar } from "../components/list-toolbar";
import { StatCard } from "../components/stat-card";
import { Slot, TemplateAnatomy } from "../docs/template-anatomy";
import { showsEverySlot } from "../test/fixtures/anatomy";

const meta = {
  title: "Templates/DashboardLayout",
  component: DashboardLayout,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof DashboardLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every slot with its name on it. */
export const Anatomy: Story = {
  args: { title: "Anatomy" },
  render: () => (
    <TemplateAnatomy
      template={DashboardLayout}
      views={[
        {
          props: {
            stats: [1, 2, 3, 4].map((n) => <Slot key={n} name="stats" block />),
          },
        },
      ]}
    />
  ),
  play: showsEverySlot(DashboardLayout),
};

const figure = (label: string, value: string) => (
  <StatCard key={label} label={label} value={value} />
);

const project = (name: string, state: "Active" | "Paused", text: string) => (
  <Card key={name} className="flex flex-col gap-2 p-4">
    <div className="flex items-start justify-between gap-2">
      {/* `h2`: the page title above is the `h1`. */}
      <h2 className="m-0 text-base font-semibold text-on-surface">{name}</h2>
      <Badge dot tone={state === "Active" ? "primary" : "neutral"}>
        {state}
      </Badge>
    </div>
    <p className="m-0 text-sm text-on-surface-variant">{text}</p>
  </Card>
);

/** Keeps its own choice, as an app would. */
function StateFilter() {
  const [state, setState] = useState("all");
  return (
    <FilterMenu
      icon={ListFilter}
      label="State"
      options={[
        { value: "all", label: "All" },
        { value: "active", label: "Active" },
        { value: "paused", label: "Paused" },
      ]}
      value={state}
      defaultValue="all"
      onChange={setState}
    />
  );
}

/** Search and a filter first, the title with its action, the key figures, then the page's own content. */
export const Example: Story = {
  args: {
    title: "Overview",
    description: "How your projects are doing this month.",
    toolbar: (
      <ListToolbar
        search={
          <Input
            leadingIcon={<Search aria-hidden />}
            placeholder="Search projects…"
            aria-label="Search projects"
          />
        }
        filters={<StateFilter />}
      />
    ),
    actions: <Button variant="outline">Export</Button>,
    stats: [
      figure("Projects", "24"),
      figure("Documents", "318"),
      figure("People", "12"),
      figure("Open tasks", "7"),
    ],
    children: (
      <Grid cols={3}>
        {project(
          "Annual report",
          "Active",
          "12 documents, edited two hours ago",
        )}
        {project("Budget", "Active", "4 documents, edited yesterday")}
        {project("Website", "Paused", "31 documents, edited in May")}
      </Grid>
    ),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByRole("heading", { level: 1 }).map((h) => h.textContent),
    ).toEqual(["Overview"]);
  },
};

/**
 * **The template in a page that already has an `<h1>`** — the normal case,
 * not the exception: an admin frame, a CMS page or an editorial system
 * carries the page heading, and the template is a section inside it. Two
 * `<h1>`s on one page would fail WCAG 1.3.1.
 *
 * `headingLevel={2}` hands the level back to the caller. Nothing changes
 * visually — the typography tokens don't depend on the level.
 */
export const NestedInPageWithOwnHeading: Story = {
  args: {
    title: "System status",
    headingLevel: 2,
    description: "Here the template is a section of the page, not the page.",
    children: (
      <Grid cols={2}>
        <Card className="p-4">Content A</Card>
        <Card className="p-4">Content B</Card>
      </Grid>
    ),
  },
  render: (args) => (
    // The frame stands for the app's own page.
    <div className="flex flex-col gap-stack-md p-8">
      <h1 className="m-0 font-headline-md text-display-lg text-on-surface">
        Administration
      </h1>
      <p className="m-0 text-body-base text-on-surface-variant">
        The page around the template; the page heading is its own.
      </p>
      <DashboardLayout {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    // Oracle: the document outline via the role layer (ARIA in HTML maps
    // h1–h6 to `heading` + `aria-level`) — no class names, no tag name.
    // Before `headingLevel` there were two elements at level 1 here.
    const levels = [
      ...canvasElement.querySelectorAll("h1, h2, h3, h4, h5, h6"),
    ].map((heading) => `${heading.tagName}:${heading.textContent}`);
    await expect(levels).toEqual(["H1:Administration", "H2:System status"]);
  },
};
