import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Plus, Search } from "lucide-react";
import { TableLayout } from "./table-layout";
import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { Input } from "../components/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/table";
import { TemplateAnatomy } from "../docs/template-anatomy";
import { showsEverySlot } from "../test/fixtures/anatomy";

const meta = {
  title: "Templates/TableLayout",
  component: TableLayout,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
  args: { title: "People" },
} satisfies Meta<typeof TableLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every slot with its name on it. */
export const Anatomy: Story = {
  render: () => <TemplateAnatomy template={TableLayout} views={[{ props: {} }]} />,
  play: showsEverySlot(TableLayout),
};

const PEOPLE = [
  ["Jane Doe", "Editor", "Active"],
  ["John Smith", "Reader", "Active"],
  ["Ada Lovelace", "Reader", "Invited"],
] as const;

/** A table with its search, its primary action and the page switch. */
export const Example: Story = {
  args: {
    description: "Everyone with access to the app.",
    actions: (
      <Button>
        <Plus size={16} aria-hidden="true" />
        Add person
      </Button>
    ),
    toolbar: (
      <Input leadingIcon={<Search aria-hidden />} placeholder="Search people…" aria-label="Search people" className="max-w-xs" />
    ),
    // `grid`: the rows sit in the template's card, so they are no cards themselves.
    children: (
      <Table variant="grid" aria-label="People">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>State</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {PEOPLE.map(([name, role, state]) => (
            <TableRow key={name}>
              <TableCell className="font-medium">{name}</TableCell>
              <TableCell>{role}</TableCell>
              <TableCell>
                <Badge tone={state === "Active" ? "success" : "neutral"}>{state}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    ),
    footer: (
      <>
        <span className="text-sm text-on-surface-variant">1–3 of 12</span>
        <div className="flex gap-stack-sm">
          <Button variant="outline" size="sm">Previous</Button>
          <Button variant="outline" size="sm">Next</Button>
        </div>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: "People" })).toBeVisible();
    await expect(canvas.getByRole("table", { name: "People" })).toBeVisible();
  },
};
