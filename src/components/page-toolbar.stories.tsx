import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckCheck, LayoutGrid, List, Plus, Settings } from "lucide-react";
import * as React from "react";
import { expect } from "storybook/test";
import { Button } from "./button";
import { Container } from "./container";
import { FilterChips } from "./filter-chips";
import { IconAction } from "./icon-action";
import { PageHeader } from "./page-header";
import { PageToolbar } from "./page-toolbar";
import { SegmentedControl } from "./segmented-control";

const meta = {
  title: "Primitives/PageToolbar",
  component: PageToolbar,
} satisfies Meta<typeof PageToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A notification inbox: two filters at the start, two actions at the end. */
function Inbox() {
  const [filter, setFilter] = React.useState("all");
  const [type, setType] = React.useState("all");
  return (
    <Container className="flex flex-col gap-stack-lg py-gutter">
      <PageHeader title="Benachrichtigungen" description="Updates zu deinen Themen, Freigaben und Ankündigungen des KI-Teams." />
      <PageToolbar
        filters={(
          <FilterChips
            aria-label="Typ"
            value={type}
            onValueChange={setType}
            options={[
              { value: "all", label: "Alle Typen", count: 8 },
              { value: "topics", label: "Themen", count: 2 },
              { value: "shares", label: "Freigaben", count: 2 },
              { value: "processing", label: "Verarbeitung", count: 2 },
              { value: "announcements", label: "Ankündigungen", count: 2 },
            ]}
          />
        )}
        actions={(
          <>
            <SegmentedControl
              aria-label="Anzeigen"
              value={filter}
              onValueChange={setFilter}
              options={[{ value: "all", label: "Alle" }, { value: "unread", label: "Ungelesen" }]}
            />
            <IconAction variant="outline" label="Alle als gelesen markieren"><CheckCheck /></IconAction>
            <IconAction variant="outline" label="Einstellungen"><Settings /></IconAction>
          </>
        )}
      />
    </Container>
  );
}

/**
 * **The rule:** the header holds the title and its description only; the
 * page's filters sit at the start of this row, its actions at the end.
 *
 * `play` oracles [the DOM; the boxes]: the header holds no button; the chips
 * start at the row's start, the last action ends at its end, all on one line.
 */
/** A box shrunk by `by` px on every side: the chip strip's box without its focus-ring padding. */
function inset(r: DOMRect, by = 4) {
  return { left: r.left + by, right: r.right - by, top: r.top + by, bottom: r.bottom - by, width: r.width - 2 * by, height: r.height - 2 * by };
}

export const HeaderAndToolbar: Story = {
  // A known wide width: below 42rem the row correctly becomes two.
  render: () => (
    <div className="w-[960px] max-w-none">
      <Inbox />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelector("header")!.querySelector("button")).toBeNull();
    const row = canvasElement.querySelector<HTMLElement>("[data-slot='page-toolbar']")!.getBoundingClientRect();
    // The chip strip reaches 4px past its chips on every side (`-m-1 p-1`, room for their focus ring): measure inside it.
    const first = inset(canvas.getByRole("group", { name: "Typ" }).getBoundingClientRect());
    const last = canvas.getByRole("button", { name: "Einstellungen" }).getBoundingClientRect();
    await expect(first.left).toBeCloseTo(row.left, 0);
    await expect(last.right).toBeCloseTo(row.right, 0);
    await expect(Math.abs(first.top + first.height / 2 - (last.top + last.height / 2))).toBeLessThan(2);
  },
};

/**
 * **A narrow page** (390px): two rows, never three — the chip strip alone on
 * top, the toggle and the actions on one line under it; nothing sticks out.
 *
 * `play` oracles [the boxes; scroll vs. client width]: the chips span the row;
 * toggle and settings are below the chips and on the same line (vertical
 * overlap); the toggle starts at the row's start, settings ends at its end;
 * the page does not scroll sideways.
 */
export const Narrow: Story = {
  render: () => (
    <div data-slot="narrow" className="w-[390px] overflow-hidden">
      <Inbox />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = canvasElement.querySelector<HTMLElement>("[data-slot='page-toolbar']")!.getBoundingClientRect();
    // The chip strip reaches 4px past its chips on every side (`-m-1 p-1`, room for their focus ring): measure inside it.
    const chips = inset(canvas.getByRole("group", { name: "Typ" }).getBoundingClientRect());
    const toggle = canvas.getByRole("group", { name: "Anzeigen" }).getBoundingClientRect();
    const settings = canvas.getByRole("button", { name: "Einstellungen" }).getBoundingClientRect();
    await expect(chips.left).toBeCloseTo(row.left, 0);
    await expect(chips.width).toBeCloseTo(row.width, 0);
    await expect(toggle.top).toBeGreaterThanOrEqual(chips.bottom);
    await expect(toggle.left).toBeCloseTo(row.left, 0);
    await expect(settings.top).toBeGreaterThanOrEqual(chips.bottom);
    await expect(settings.top).toBeLessThan(toggle.bottom);
    await expect(toggle.top).toBeLessThan(settings.bottom);
    await expect(settings.right).toBeCloseTo(row.right, 0);
    const narrow = canvasElement.querySelector<HTMLElement>("[data-slot='narrow']")!;
    await expect(narrow.scrollWidth).toBeLessThanOrEqual(narrow.clientWidth);
  },
};

/**
 * **Chips, a view switch and the primary action** („Mein Wissen") at 390px:
 * two rows; the switch shows its icons only, the labels stay its names.
 *
 * `play` oracles [the boxes; the accessible names]: switch and „Neues Thema"
 * share the second line; the switch's buttons are still named „Karten" and
 * „Liste"; the label text is not painted (sr-only: 1px box).
 */
export const NarrowViewSwitch: Story = {
  render: function Render() {
    const [view, setView] = React.useState("card");
    const [chip, setChip] = React.useState("all");
    return (
      <div className="w-[390px] overflow-hidden">
        <Container className="flex flex-col gap-stack-lg py-gutter">
          <PageToolbar
            filters={(
              <FilterChips
                aria-label="Themen filtern"
                value={chip}
                onValueChange={setChip}
                options={[{ value: "all", label: "Alle" }, { value: "fav", label: "Favoriten" }, { value: "ki", label: "KI" }]}
              />
            )}
            actions={(
              <>
                <SegmentedControl
                  aria-label="Ansicht"
                  value={view}
                  onValueChange={setView}
                  options={[
                    { value: "card", label: "Karten", icon: <LayoutGrid className="size-4" aria-hidden="true" />, showLabel: true },
                    { value: "list", label: "Liste", icon: <List className="size-4" aria-hidden="true" />, showLabel: true },
                  ]}
                />
                <Button><Plus aria-hidden="true" /> Neues Thema</Button>
              </>
            )}
          />
        </Container>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const cards = canvas.getByRole("button", { name: "Karten" });
    const create = canvas.getByRole("button", { name: "Neues Thema" }).getBoundingClientRect();
    const sw = cards.getBoundingClientRect();
    await expect(sw.top).toBeLessThan(create.bottom);
    await expect(create.top).toBeLessThan(sw.bottom);
    await expect(canvas.getByRole("button", { name: "Liste" })).toBeInTheDocument();
    const label = cards.querySelector("[data-slot='segmented-control-label']")!.getBoundingClientRect();
    await expect(label.width).toBeLessThanOrEqual(1);
  },
};

/** Actions only: the row holds them at its end. */
export const ActionsOnly: Story = {
  render: () => (
    <Container className="flex flex-col gap-stack-lg py-gutter">
      <PageHeader title="Mein Wissen" description="Deine privaten Themen und Quellen." />
      <PageToolbar actions={<Button><Plus aria-hidden="true" /> Neues Thema</Button>} />
    </Container>
  ),
};
