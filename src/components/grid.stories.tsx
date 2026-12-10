import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Grid } from "./grid";
import { Card, CardHeader, CardTitle, CardDescription } from "./card";

const meta = {
  title: "Primitives/Grid",
  component: Grid,
  argTypes: {
    cols: { control: "select", options: [1, 2, 3, 4, "auto", "tiles", "aside", "aside-start"] },
    gap: { control: "select", options: ["sm", "md", "lg", "gutter"] },
    asChild: { control: false },
  },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

/** `cols` is the desktop column count; the wrap to 1 column (mobile) is built in. */
export const Playground: Story = {
  args: { cols: 3, gap: "gutter" },
  render: (args) => (
    <Grid {...args}>
      {["Element A", "Element B", "Element C"].map((name) => (
        <Card key={name}>
          <CardHeader>
            <CardTitle className="text-body-base">{name}</CardTitle>
            <CardDescription>Zuletzt aktiv vor 2 Std.</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </Grid>
  ),
};

/**
 * `cols="auto"` fills as many tracks as FIT, so the count follows the
 * container's width instead of Tailwind's breakpoints.
 *
 * WHY IT IS MEASURED AND NOT JUST SHOWN. This is the variant a card wall wants,
 * and the failure it exists to fix is invisible in a class-name assertion:
 * `cols={3}` reaches three columns only at `xl`, so every width from 768px to
 * 1279px renders TWO columns with room for three. Only a browser can say how
 * many tracks were actually created.
 *
 * ORACLE: Chromium's resolved `grid-template-columns`, read back through
 * `getComputedStyle` as a list of used track sizes. It is the browser's own
 * answer to "how many columns are there", not a value this repo reports about
 * itself, and it is what a class-only assertion would miss entirely.
 */
export const AutoFillsToWidth: Story = {
  args: { cols: "auto", gap: "gutter" },
  render: (args) => (
    <div style={{ width: 960 }}>
      <Grid {...args} data-testid="auto-grid">
        {Array.from({ length: 6 }, (_, i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle className="text-body-base">Element {i + 1}</CardTitle>
              <CardDescription>Zuletzt aktiv vor 2 Std.</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </Grid>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const grid = within(canvasElement).getByTestId("auto-grid");
    const tracks = getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean);

    /* 960px at a 280px minimum and a 24px gap fits three tracks
       (3*280 + 2*24 = 888 <= 960) and not four (4*280 + 3*24 = 1192). The
       numbered `cols={3}` would give TWO here, which is the bug. */
    await expect(tracks).toHaveLength(3);
  },
};

/**
 * `cols="aside"`: a main column and a side column (settings beside a board). The side column is
 * 18rem, or `--grid-aside-width`; from `lg` down both stack, the aside after the content. The
 * cells keep their own height, so a short aside does not stretch to a tall board.
 */
export const Aside: Story = {
  args: { cols: "aside", gap: "lg" },
  render: (args) => (
    <Grid {...args}>
      <Card>
        <CardHeader>
          <CardTitle className="text-body-base">Text</CardTitle>
          <CardDescription>Die Hauptspalte nimmt den Rest der Breite.</CardDescription>
        </CardHeader>
        <div className="h-72" />
      </Card>
      <aside aria-label="Einstellungen">
        <Card>
          <CardHeader>
            <CardTitle className="text-body-base">Einstellungen</CardTitle>
            <CardDescription>Feste Breite, eigene Höhe.</CardDescription>
          </CardHeader>
        </Card>
      </aside>
    </Grid>
  ),
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector<HTMLElement>(".grid");
    if (!grid) throw new Error("no grid");
    const [main, aside] = Array.from(grid.children) as HTMLElement[];
    const mainBox = main.getBoundingClientRect();
    const asideBox = aside.getBoundingClientRect();
    // `lg` is the viewport's width, not the canvas's: check the layout the window is in.
    if (window.innerWidth >= 1024) {
      // Beside the content, 18rem wide, and not stretched to the height of the board.
      await expect(asideBox.left).toBeGreaterThan(mainBox.right - 1);
      await expect(Math.round(asideBox.width)).toBe(18 * 16);
      await expect(asideBox.height).toBeLessThan(mainBox.height);
    } else {
      // Below `lg` both stack, the aside after the content, each the full width.
      await expect(asideBox.top).toBeGreaterThanOrEqual(mainBox.bottom - 1);
      await expect(Math.round(asideBox.width)).toBe(Math.round(mainBox.width));
    }
  },
};

/**
 * `cols="aside-start"`: the fixed column first (what to export), the content in the rest (its
 * preview). 18rem, or `--grid-aside-width`; from `lg` down both stack, the narrow column first.
 */
export const AsideStart: Story = {
  args: { cols: "aside-start", gap: "lg" },
  render: (args) => (
    <Grid {...args}>
      <Card>
        <CardHeader>
          <CardTitle className="text-body-base">Auswahl</CardTitle>
          <CardDescription>Feste Breite, eigene Höhe.</CardDescription>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-body-base">Vorschau</CardTitle>
          <CardDescription>Die Inhaltsspalte nimmt den Rest der Breite.</CardDescription>
        </CardHeader>
        <div className="h-72" />
      </Card>
    </Grid>
  ),
  play: async ({ canvasElement }) => {
    const grid = canvasElement.querySelector<HTMLElement>(".grid");
    if (!grid) throw new Error("no grid");
    const [start, main] = Array.from(grid.children) as HTMLElement[];
    const startBox = start.getBoundingClientRect();
    const mainBox = main.getBoundingClientRect();
    if (window.innerWidth >= 1024) {
      // Before the content, 18rem wide, and not stretched to the content's height.
      await expect(mainBox.left).toBeGreaterThan(startBox.right - 1);
      await expect(Math.round(startBox.width)).toBe(18 * 16);
      await expect(startBox.height).toBeLessThan(mainBox.height);
    } else {
      // Stacked, the narrow column on top.
      await expect(mainBox.top).toBeGreaterThan(startBox.bottom - 1);
    }
  },
};
