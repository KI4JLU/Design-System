import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingDown,
  XCircle,
} from "lucide-react";
import { Badge } from "./badge";
import { Grid } from "./grid";
import {
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";
import { StatCard } from "./stat-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

/**
 * A figure of a dashboard's stats row (`DashboardLayout stats`): a label over a large value, an
 * optional line under it (a trend), an icon tile at the end. The status tone is the tile's only;
 * the card keeps its surface. With `onClick` — also as a popover's trigger — the whole card is the
 * control, with the flat hover of a nav row.
 */
const meta = {
  title: "Components/Data Display/StatCard",
  component: StatCard,
  parameters: { layout: "padded" },
  args: {
    label: "Runs today",
    value: "128",
    tone: "neutral",
    icon: <Activity />,
  },
  argTypes: {
    tone: {
      control: "inline-radio",
      options: ["neutral", "success", "warning", "caution", "error"],
    },
  },
} satisfies Meta<typeof StatCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** A row of figures, each status in its tile: done, waiting, slow, failed. */
export const Tones: Story = {
  render: () => (
    <Grid cols={4}>
      <StatCard
        label="Done"
        value="42"
        tone="success"
        icon={<CheckCircle2 />}
      />
      <StatCard label="Waiting" value="7" tone="neutral" icon={<Clock />} />
      <StatCard
        label="Throughput"
        value="3.1/h"
        tone="warning"
        icon={<AlertTriangle />}
        sub={
          <Badge tone="warning">
            <TrendingDown aria-hidden /> −0.5/h vs. previous 24 h
          </Badge>
        }
      />
      <StatCard label="Failed" value="2" tone="error" icon={<XCircle />} />
    </Grid>
  ),
  play: async ({ canvasElement }) => {
    const cards = Array.from(
      canvasElement.querySelectorAll<HTMLElement>("[data-slot=stat-card]"),
    );
    await expect(
      cards.map((c) =>
        c.querySelector("[data-slot=icon-tile]")!.getAttribute("data-tone"),
      ),
    ).toEqual(["success", "neutral", "warning", "error"]);
    // Not clickable: no button, no tab stop.
    await expect(within(canvasElement).queryAllByRole("button")).toHaveLength(
      0,
    );
  },
};

/**
 * Clickable: the card opens a detail popover (header, table, footnote). It is a button in the tab
 * order, Enter and Space open it, and its flat hover stays while the popover is open.
 */
export const WithDetail: Story = {
  name: "With a detail popover",
  render: () => (
    <div className="max-w-xs">
      <Popover>
        <PopoverTrigger asChild>
          <StatCard
            label="Throughput"
            value="3.1/h"
            tone="warning"
            icon={<AlertTriangle />}
          />
        </PopoverTrigger>
        <PopoverContent size="md" padding="none" align="start">
          <PopoverHeader>
            <PopoverTitle>Throughput, last 24 h</PopoverTitle>
          </PopoverHeader>
          <PopoverBody>
            <Table density="compact">
              <TableHeader>
                <TableRow>
                  <TableHead>Agent</TableHead>
                  <TableHead>Cards/h</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>Agent 1</TableCell>
                  <TableCell>1.4</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Agent 2</TableCell>
                  <TableCell>1.7</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </PopoverBody>
          <PopoverFooter>
            <p className="m-0 px-4 py-2 text-xs text-on-surface-variant">
              Cards that reached Done, per hour.
            </p>
          </PopoverFooter>
        </PopoverContent>
      </Popover>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole("button", { name: /Throughput/ });
    card.focus();
    await userEvent.keyboard("{Enter}");
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole("dialog")).toBeInTheDocument();
    // The flat hover stays while the popover is open.
    await expect(card).toHaveAttribute("data-state", "open");
    await expect(card.className).toContain("data-[state=open]:bg-hover");
    await userEvent.keyboard("{Escape}");
    await expect(card).toHaveAttribute("data-state", "closed");
  },
};
