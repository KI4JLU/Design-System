import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { AppShellLayout, type AppShellLayoutProps } from "./app-shell-layout";
import * as ShellStories from "./app-shell-layout.stories";
import { Alert, AlertDescription } from "../components/alert";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../components/breadcrumb";
import { Logo } from "../components/logo";
import { DESKTOP_QUERY } from "../lib/pane-layout";
import { showsEverySlot } from "../test/fixtures/anatomy";
import {
  HistoryControls,
  NativeShellHost,
  OWN_IFRAME_IN_DOCS,
  SidePanelDemo,
  alphaOf,
  bar,
  expectPanelBesideCard,
} from "../test/fixtures/app-shell-stories";

/* ---------------------------------------------------------------------------
 * The native shell: the same `AppShellLayout` an app renders on the web, in
 * its desktop window. The host sets `data-shell="native"` and
 * `data-titlebar` on `<html>`; the frame arranges itself from them — there is
 * no second layout, and the app never asks which platform it is on. These
 * stories stand in for the host (`NativeShellHost`) and show the app of
 * `Templates/AppShellLayout` › Example; the page „Native shell"
 * (`src/docs/NativeShell.mdx`) is their docs page and the host's setup guide.
 * ------------------------------------------------------------------------- */

/** The path to the page: a link in the bar, which is also the window's title bar. */
const breadcrumb = (
  <Breadcrumb aria-label="Breadcrumb" className="min-w-0">
    <BreadcrumbList className="flex-nowrap">
      <BreadcrumbItem className="shrink-0">
        <BreadcrumbLink href="#" onClick={(event) => event.preventDefault()}>Projects</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator>/</BreadcrumbSeparator>
      <BreadcrumbItem className="min-w-0">
        <BreadcrumbPage className="truncate">Annual report</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);

/** The app of the template's `Example`, with what a desktop window adds. */
const APP = {
  ...ShellStories.default.args,
  ...ShellStories.Example.args,
  logo: <Logo product="App" size="sm" />,
  titlebarControls: <HistoryControls back="Back" forward="Forward" />,
  pageLabel: breadcrumb,
} as AppShellLayoutProps;

/** The logo in the column's header row, past the mark that „Slots" puts before it. */
const brandOf = (headerRow: HTMLElement) => headerRow.querySelector(":scope > :first-child > :not(template)")!;

interface NativeAppProps extends Omit<AppShellLayoutProps, "leftOpen"> {
  /** Without one the page has no bar and no details panel, like an overview. */
  bar?: boolean;
  leftOpen?: boolean;
  titlebar?: "inset" | "hidden";
  /** Rendered beside the page (`AppShellSidePanel`). */
  beside?: ReactNode;
}

function NativeApp({ bar = true, leftOpen: initiallyOpen = true, titlebar, beside, ...app }: NativeAppProps) {
  const [leftOpen, setLeftOpen] = useState(initiallyOpen);
  const [panelOpen, setPanelOpen] = useState(true);
  const [tab, setTab] = useState("page");
  return (
    <NativeShellHost titlebar={titlebar}>
      <AppShellLayout
        {...app}
        bar={bar}
        pageLabel={bar ? app.pageLabel : undefined}
        headerActions={bar ? app.headerActions : undefined}
        rightPanel={bar && app.rightPanel ? { ...app.rightPanel, isOpen: panelOpen, onOpenChange: setPanelOpen } : undefined}
        mobileTabs={bar ? app.mobileTabs : app.mobileTabs.filter(({ pane }) => pane !== "right")}
        leftOpen={leftOpen}
        onLeftOpenChange={setLeftOpen}
        activeMobileTab={tab}
        onMobileTabChange={setTab}
      >
        {app.children}
        {beside}
      </AppShellLayout>
    </NativeShellHost>
  );
}

const meta = {
  title: "Templates/Native shell",
  component: AppShellLayout,
  // `view`: `AppShellLayout` again, so it is no building block of its own.
  tags: ["!autodocs", "view"],
  parameters: { layout: "fullscreen", controls: { disable: true }, ...OWN_IFRAME_IN_DOCS },
  args: APP,
} satisfies Meta<typeof AppShellLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A native shell (`<html data-shell="native" data-titlebar="inset">`): the
 * frame and the side column paint nothing, so the window's material shows,
 * the main column the opaque canvas. The column's header row starts after the
 * window controls and the top row drags the window. See „Native shell".
 */
export const Overview: Story = {
  render: (args) => <NativeApp {...args} bar={false} />,
  play: async ({ canvas, canvasElement }) => {
    const column = canvas.getByRole("complementary", { name: "Main navigation" });
    const content = canvasElement.querySelector("[data-slot='app-shell-content']") as HTMLElement;
    const frame = content.parentElement!.parentElement!;

    // Frame and side column transparent, main column opaque.
    await expect(alphaOf(getComputedStyle(frame).backgroundColor)).toBe(0);
    await expect(alphaOf(getComputedStyle(column).backgroundColor)).toBe(0);
    await expect(alphaOf(getComputedStyle(content).backgroundColor)).toBe(1);
    await expect(alphaOf(getComputedStyle(document.body).backgroundColor)).toBe(0);

    // One title-bar row: window controls, the brand right beside them, the
    // toggle at the column's far edge.
    const headerRow = column.querySelector("[data-titlebar-inset='start']") as HTMLElement;
    await expect(getComputedStyle(headerRow).paddingLeft).toBe("100px");
    const controls = canvasElement
      .querySelector("[data-slot='window-controls']")!
      .getBoundingClientRect();
    const toggle = within(headerRow).getByRole("button", { name: "Collapse navigation" });
    const toggleBox = toggle.getBoundingClientRect();
    const brand = brandOf(headerRow).getBoundingClientRect();
    await expect(brand.left).toBeCloseTo(controls.left - 19 + 100, 0);
    await expect(toggleBox.left).toBeGreaterThanOrEqual(brand.right);
    await expect(column.getBoundingClientRect().right - toggleBox.right).toBeLessThanOrEqual(16);
    // The app's window controls stand in the column, between brand and toggle.
    const back = within(headerRow).getByRole("button", { name: "Back" }).getBoundingClientRect();
    const forward = within(headerRow).getByRole("button", { name: "Forward" }).getBoundingClientRect();
    await expect(back.left).toBeGreaterThanOrEqual(brand.right);
    await expect(forward.right).toBeLessThanOrEqual(toggleBox.left);
    // Right-aligned: directly before the toggle, not after the brand.
    await expect(toggleBox.left - forward.right).toBeLessThanOrEqual(12);
    // Nothing reaches under the window controls, and everything shares one centre line.
    const mid = (box: DOMRect) => (box.top + box.bottom) / 2;
    for (const box of [brand, back, forward, toggleBox]) {
      await expect(box.left).toBeGreaterThanOrEqual(controls.right);
      await expect(mid(box)).toBeCloseTo(mid(controls), 0);
    }
    // …on one line with the controls, at the frame's top; the overview has no
    // chrome bar, so the page itself starts on that line too.
    const rowBox = headerRow.getBoundingClientRect();
    await expect(rowBox.top).toBeCloseTo(frame.getBoundingClientRect().top, 0);
    await expect(canvasElement.querySelector("[data-slot='app-shell-titlebar']")).toBeNull();
    await expect(content.getBoundingClientRect().top).toBeCloseTo(rowBox.top, 0);
    await expect((controls.top + controls.bottom) / 2).toBeCloseTo((rowBox.top + rowBox.bottom) / 2, 0);

    // Labels in the column are not selectable; it is the navigation.
    await expect(getComputedStyle(column).userSelect).toBe("none");

    // The row drags the window, its button does not.
    const region = (el: Element) => getComputedStyle(el).getPropertyValue("-webkit-app-region");
    await expect(region(headerRow)).toBe("drag");
    await expect(region(toggle)).toBe("no-drag");
  },
};

/** The same checks with „Slots" on: the marks move nothing. */
export const OverviewWithSlots: Story = {
  ...Overview,
  tags: ["!dev"],
  globals: { slots: "show" },
};

/** Every slot with its name on it, in the window: `titlebarControls` has its place only here. */
export const Anatomy: Story = {
  render: () => <NativeShellHost><ShellStories.ShellAnatomy /></NativeShellHost>,
  play: async () => {
    if (!window.matchMedia(DESKTOP_QUERY).matches) return;
    await showsEverySlot(AppShellLayout, { sidebarNarrowAction: "only in the drawer of a narrow screen" })();
  },
};

/**
 * Full screen (`data-titlebar="hidden"`): the window controls are gone, so
 * the brand stands at the column's left edge, on the line of the rows below
 * it, as on the web. The arrangement of the row stays.
 */
export const FullScreen: Story = {
  render: (args) => <NativeApp {...args} bar={false} titlebar="hidden" />,
  play: async ({ canvas }) => {
    const column = canvas.getByRole("complementary", { name: "Main navigation" });
    const headerRow = column.querySelector("[data-titlebar-inset='start']") as HTMLElement;
    const brand = brandOf(headerRow).getBoundingClientRect();
    // 8px row inset + the brand's own 10px: where it stands on the web.
    await expect(brand.left - column.getBoundingClientRect().left).toBeCloseTo(18, 0);
    // The row is otherwise the same: controls, then the toggle at the far edge.
    const toggle = within(headerRow).getByRole("button", { name: "Collapse navigation" }).getBoundingClientRect();
    const back = within(headerRow).getByRole("button", { name: "Back" }).getBoundingClientRect();
    const forward = within(headerRow).getByRole("button", { name: "Forward" }).getBoundingClientRect();
    await expect(back.left).toBeGreaterThanOrEqual(brand.right);
    await expect(toggle.left).toBeGreaterThanOrEqual(forward.right);
    // The arrows stay right-aligned, beside the toggle, with the brand moved left.
    await expect(toggle.left - forward.right).toBeLessThanOrEqual(12);
  },
};

/**
 * The overview collapsed in a native shell — a page without a chrome
 * bar: the title bar is the shell's empty title-bar row: it holds the
 * column's toggle after the window controls and drags the window; the rail
 * starts below it and the page beside it.
 */
export const OverviewCollapsed: Story = {
  render: (args) => <NativeApp {...args} bar={false} leftOpen={false} />,
  play: async ({ canvas, canvasElement }) => {
    const row = canvasElement.querySelector<HTMLElement>("[data-slot='app-shell-titlebar']");
    await expect(row).not.toBeNull();
    const rowBox = row!.getBoundingClientRect();
    const controls = canvasElement.querySelector("[data-slot='window-controls']")!.getBoundingClientRect();
    const toggle = await within(row!).findByRole("button", { name: "Expand navigation" });
    const toggleBox = toggle.getBoundingClientRect();
    // The toggle stands after the window controls, on their centre line.
    await expect(toggleBox.left).toBeGreaterThanOrEqual(controls.right);
    await expect((toggleBox.top + toggleBox.bottom) / 2).toBeCloseTo((controls.top + controls.bottom) / 2, 0);
    // The rail's own content starts below the row.
    const column = canvas.getByRole("complementary", { name: "Main navigation" });
    const firstIcon = column.querySelector("a, button") as HTMLElement;
    await expect(firstIcon.getBoundingClientRect().top).toBeGreaterThanOrEqual(rowBox.bottom);
    // The row drags the window; its button does not.
    const region = (el: Element) => getComputedStyle(el).getPropertyValue("-webkit-app-region");
    await expect(region(row!)).toBe("drag");
    await expect(region(toggle)).toBe("no-drag");
  },
};

/**
 * A collapsed column does not reach into the title bar: the bar spans the
 * window's full width and carries the column's toggle where it stands while
 * expanded; the rail starts below. On a page with a bar:
 * after the toggle the app's back / forward, then the breadcrumb.
 */
export const Collapsed: Story = {
  render: (args) => <NativeApp {...args} leftOpen={false} />,
  play: async ({ canvas, canvasElement }) => {
    const header = bar(canvasElement);
    const toggle = await within(header).findByRole("button", { name: "Expand navigation" });
    const expand = toggle.getBoundingClientRect();
    const controls = canvasElement
      .querySelector("[data-slot='window-controls']")!
      .getBoundingClientRect();
    const headerBox = header.getBoundingClientRect();
    const column = canvas.getByRole("complementary", { name: "Main navigation" });
    const frameLeft = column.getBoundingClientRect().left;

    // The bar is the whole title row: from the window's edge, opaque, over the rail.
    await expect(headerBox.left).toBeCloseTo(frameLeft, 0);
    await expect(alphaOf(getComputedStyle(header).backgroundColor)).toBe(1);
    const corner = document.elementFromPoint(frameLeft + 4, headerBox.bottom - 4);
    await expect(header.contains(corner)).toBe(true);
    // The rail's own content starts below it.
    const firstIcon = column.querySelector("a, button") as HTMLElement;
    await expect(firstIcon.getBoundingClientRect().top).toBeGreaterThanOrEqual(headerBox.bottom);

    // The brand stays where it stands while expanded: right after the controls.
    const brand = header.querySelector("[data-slot='app-shell-brand']")!.getBoundingClientRect();
    await expect(brand.left).toBeCloseTo(controls.left - 19 + 100, 0);
    // The toggle follows it, on the bar's centre line.
    await expect(expand.left).toBeGreaterThanOrEqual(brand.right);
    await expect((expand.top + expand.bottom) / 2).toBeCloseTo((headerBox.top + headerBox.bottom) / 2, 0);
    // The rail that is left has the page's colour.
    const content = canvasElement.querySelector("[data-slot='app-shell-content']") as HTMLElement;
    await expect(getComputedStyle(column).backgroundColor).toBe(getComputedStyle(content).backgroundColor);
    // It takes the click, and does not drag the window.
    const hit = document.elementFromPoint(
      (expand.left + expand.right) / 2,
      (expand.top + expand.bottom) / 2,
    );
    await expect(hit?.closest("button")).toBe(toggle);
    await expect(getComputedStyle(toggle).getPropertyValue("-webkit-app-region")).toBe("no-drag");
    // Then the app's window controls, then the bar's own content.
    const forward = within(header).getByRole("button", { name: "Forward" }).getBoundingClientRect();
    await expect(within(header).getByRole("button", { name: "Back" }).getBoundingClientRect().left).toBeGreaterThanOrEqual(expand.right);
    const breadcrumb = within(header).getByRole("link", { name: "Projects" });
    await expect(breadcrumb.getBoundingClientRect().left).toBeGreaterThan(forward.right);
  },
};

/**
 * In a native shell with the window controls inset (`data-titlebar="inset"`)
 * the right column floats as it does on the web: a card over the main area,
 * below the bar, opened by the last control of the title row.
 */
export const WithPanel: Story = {
  render: (args) => <NativeApp {...args} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    // At 1280px the page beside the card would be under twice the card, so the
    // frame closes it (`AppShell`, rule 3); opened by hand it lies over the page.
    const detailsToggle = await canvas.findByRole("button", { name: /^(Show|Hide) details$/ });
    if (detailsToggle.getAttribute("aria-expanded") !== "true") await userEvent.click(detailsToggle);
    const header = bar(canvasElement);
    const headerBox = header.getBoundingClientRect();
    const main = canvas.getByRole("main").getBoundingClientRect();
    const pane = await canvas.findByRole("complementary", { name: "Details" });
    const box = pane.getBoundingClientRect();
    // Over the main area, which keeps its full width up to the window's edge.
    await expect(main.right).toBeCloseTo(headerBox.right, 0);
    await expect(box.top).toBeGreaterThanOrEqual(headerBox.bottom);
    await expect(box.right).toBeLessThan(main.right);
    await expect(box.left).toBeGreaterThan(main.left);
    await expect(box.bottom).toBeLessThan(main.bottom);
    // An opaque card, in front of the page.
    await expect(alphaOf(getComputedStyle(pane).backgroundColor)).toBe(1);
    const hit = document.elementFromPoint(box.left + 24, box.top + 24);
    await expect(pane.contains(hit)).toBe(true);
    // Its toggle is the title row's last control, and closes it.
    const toggle = within(header).getByRole("button", { name: "Hide details" });
    await expect(toggle.getBoundingClientRect().right).toBeCloseTo(headerBox.right - 8, 0);
    // The same control as the left column's toggle: one box, one icon size.
    const leftToggle = canvas.getByRole("button", { name: "Collapse navigation" });
    const iconOf = (button: HTMLElement) => button.querySelector("svg")!.getBoundingClientRect();
    await expect(iconOf(toggle).width).toBe(20);
    await expect(iconOf(toggle).width).toBe(iconOf(leftToggle).width);
    await expect(toggle.getBoundingClientRect().width).toBe(leftToggle.getBoundingClientRect().width);
    await userEvent.click(toggle);
    await waitFor(() => expect(pane).not.toBeVisible());
    await userEvent.click(within(header).getByRole("button", { name: "Show details" }));
    await waitFor(() => expect(pane).toBeVisible());
  },
};

/**
 * In a native shell the first row is the window's title bar, so a notice is
 * the frame's last row: full width at the bottom of the window.
 */
export const WithNotice: Story = {
  args: {
    notice: (
        <Alert tone="info" layout="banner" live="polite">
          <AlertDescription>Maintenance tonight from 10 pm.</AlertDescription>
        </Alert>
    ),
  },
  render: (args) => <NativeApp {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const region = await canvas.findByRole("region", { name: "System notice" });
    const notice = region.getBoundingClientRect();
    const frame = region.parentElement!.getBoundingClientRect();
    const header = bar(canvasElement).getBoundingClientRect();
    const column = canvas.getByRole("complementary", { name: "Main navigation" }).getBoundingClientRect();
    // Title bar on top, one row: column header and chrome bar start at the frame's edge.
    await expect(column.top).toBeCloseTo(frame.top, 0);
    await expect(header.top).toBeCloseTo(frame.top, 0);
    // Notice at the bottom, full width, under the columns and the page.
    await expect(notice.bottom).toBeCloseTo(frame.bottom, 0);
    await expect(notice.left).toBeCloseTo(frame.left, 0);
    await expect(notice.width).toBeCloseTo(frame.width, 0);
    await expect(column.bottom).toBeCloseTo(notice.top, 0);
    await expect(canvas.getByRole("main").getBoundingClientRect().bottom).toBeCloseTo(notice.top, 0);
  },
};

const SIDE_PANEL_TEXT = {
  label: "Side panel",
  show: "Show side panel",
  hide: "Hide side panel",
  tabList: "Open documents",
  resize: "Width of the side panel",
  add: "Open a document",
  tabs: [
    { id: "outline", title: "Outline", closeLabel: "Close Outline", content: "Summary, results, outlook." },
    { id: "figures", title: "Figures", closeLabel: "Close Figures", content: "Twelve figures, three tables." },
  ],
};

/** A panel beside the page (`AppShellSidePanel`) in a native shell: opaque, its strip part of the title bar. */
export const WithSidePanel: Story = {
  render: (args) => <NativeApp {...args} beside={<SidePanelDemo text={SIDE_PANEL_TEXT} />} />,
  play: async ({ canvas, canvasElement }) => {
    const { column, strip } = await expectPanelBesideCard(canvas, canvasElement, {
      panel: SIDE_PANEL_TEXT.label,
      hidePanel: SIDE_PANEL_TEXT.hide,
      card: "Details",
      showCard: "Show details",
      hideCard: "Hide details",
    });
    await expect(alphaOf(getComputedStyle(column).backgroundColor)).toBe(1);
    const region = (el: Element) => getComputedStyle(el).getPropertyValue("-webkit-app-region");
    await expect(region(strip)).toBe("drag");
    await expect(region(within(column).getByRole("tab", { name: "Figures" }))).toBe("no-drag");
    await expect(region(within(column).getByRole("button", { name: SIDE_PANEL_TEXT.hide }))).toBe("no-drag");
  },
};
