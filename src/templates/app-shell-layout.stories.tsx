import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { FileText, FolderOpen, Home, Info, Menu, Plus, Settings, Users } from "lucide-react";
import { AppShellLayout, type AppShellLayoutProps } from "./app-shell-layout";
import { PageLayout, PageSection } from "./page-layout";
import { Button } from "../components/button";
import { DropdownMenuItem } from "../components/dropdown-menu";
import { IconTile } from "../components/icon-tile";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "../components/item";
import { Logo } from "../components/logo";
import { NavItem } from "../components/nav-item";
import { SidebarUserMenu } from "../components/sidebar-user-menu";
import { DESKTOP_QUERY } from "../lib/pane-layout";
import { shownSlots } from "../docs/template-slots";
import { Slot, TemplateAnatomy } from "../docs/template-anatomy";
import { showsEverySlot } from "../test/fixtures/anatomy";
import { OWN_IFRAME_IN_DOCS } from "../test/fixtures/app-shell-stories";

/* ---------------------------------------------------------------------------
 * The template itself: what its slots are, and one neutral app in it. A real
 * product's screens, and the checks of the frame's mechanics on them, are in
 * src/examples/jlu-atlas/app-shell.stories.tsx.
 * ------------------------------------------------------------------------- */

const LABELS = {
  navLabel: "Main navigation",
  collapseLabel: "Collapse navigation",
  expandLabel: "Expand navigation",
  noticeLabel: "System notice",
  mobileTabs: [
    { id: "nav", icon: <Menu aria-hidden="true" />, label: "Navigation", pane: "left" as const },
    { id: "page", icon: <FolderOpen aria-hidden="true" />, label: "Page", pane: "main" as const },
    { id: "details", icon: <Info aria-hidden="true" />, label: "Details", pane: "right" as const },
  ],
};

const PANEL_LABELS = { label: "Details", expandLabel: "Show details", collapseLabel: "Hide details", closeLabel: "Close details" };

/** From `md` up the shell shows its columns; below, they are drawers. */
const isWide = () => window.matchMedia(DESKTOP_QUERY).matches;

/** The state an app keeps for the frame: which column is open, which area a narrow screen shows. */
function useFrame() {
  const [leftOpen, onLeftOpenChange] = useState(true);
  const [isOpen, onOpenChange] = useState(true);
  const [activeMobileTab, onMobileTabChange] = useState("page");
  return { frame: { leftOpen, onLeftOpenChange, activeMobileTab, onMobileTabChange }, panel: { isOpen, onOpenChange } };
}

export function ShellAnatomy() {
  const { frame, panel } = useFrame();
  return (
    <TemplateAnatomy
      template={AppShellLayout}
      views={[
        {
          props: {
            ...LABELS,
            ...frame,
            nav: <Slot name="nav" block />,
            // Wide enough for the names of the header row's two slots side by side.
            leftWidth: 320,
            rightPanel: {
              ...PANEL_LABELS,
              ...panel,
              header: <Slot name="rightPanel.header" />,
              content: <Slot name="rightPanel.content" block />,
              footer: <Slot name="rightPanel.footer" />,
            },
          },
        },
      ]}
    />
  );
}

function Shell(args: AppShellLayoutProps) {
  const { frame, panel } = useFrame();
  return <AppShellLayout {...args} {...frame} rightPanel={args.rightPanel && { ...args.rightPanel, ...panel }} />;
}

const row = (title: string, text: string) => (
  <Item key={title} role="listitem" size="sm">
    <ItemMedia>
      <IconTile size="md"><FileText /></IconTile>
    </ItemMedia>
    <ItemContent className="min-w-0">
      <ItemTitle>{title}</ItemTitle>
      <ItemDescription>{text}</ItemDescription>
    </ItemContent>
  </Item>
);

const meta = {
  title: "Templates/AppShellLayout",
  component: AppShellLayout,
  // Also used by the native shell's anatomy.
  excludeStories: ["ShellAnatomy"],
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen", controls: { disable: true }, ...OWN_IFRAME_IN_DOCS },
  args: {
    ...LABELS,
    logo: <Logo product="App" />,
    nav: null,
    leftOpen: true,
    onLeftOpenChange: () => {},
    activeMobileTab: "page",
    onMobileTabChange: () => {},
  },
} satisfies Meta<typeof AppShellLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every slot with its name on it. */
export const Anatomy: Story = {
  render: () => <ShellAnatomy />,
  // A narrow screen has another arrangement: the columns are closed drawers there.
  play: async () => {
    if (!isWide()) return;
    await showsEverySlot(AppShellLayout, {
      sidebarNarrowAction: "only in the drawer of a narrow screen",
      titlebarControls: "only in the title bar of a desktop window",
    })();
  },
};

/**
 * The anatomy as a narrow screen arranges it, with the navigation drawer open:
 * `sidebarNarrowAction` has its place only there. The test run has one wide
 * window, so the story answers the shell's own question („is it wide?") itself.
 */
export const AnatomyOnANarrowScreen: Story = {
  ...Anatomy,
  tags: ["!dev"],
  beforeEach: () => {
    const real = window.matchMedia;
    window.matchMedia = (query) => real.call(window, query === DESKTOP_QUERY ? "not all" : query);
    return () => {
      window.matchMedia = real;
    };
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Expand navigation" }));
    await waitFor(() => expect(shownSlots(document)).toContain("sidebarNarrowAction"));
  },
};

/** One app in the frame: navigation, a page, a details panel. */
export const Example: Story = {
  args: {
    nav: (
      <>
        {[
          { icon: Home, label: "Home" },
          { icon: FolderOpen, label: "Projects", active: true },
          { icon: Users, label: "People" },
        ].map(({ icon: Icon, label, active }) => (
          <NavItem key={label} type="button" label={label} active={active}>
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </NavItem>
        ))}
      </>
    ),
    sidebarFooter: (
      <SidebarUserMenu initials="JD" name="Jane Doe" role="Editor">
        <DropdownMenuItem>Settings</DropdownMenuItem>
        <DropdownMenuItem>Sign out</DropdownMenuItem>
      </SidebarUserMenu>
    ),
    pageLabel: "Projects",
    headerActions: (
      <Button type="button" variant="ghost" size="icon" aria-label="Project settings">
        <Settings size={20} aria-hidden="true" />
      </Button>
    ),
    rightPanel: {
      ...PANEL_LABELS,
      isOpen: true,
      onOpenChange: () => {},
      header: <h2 className="m-0 truncate text-base font-medium text-on-surface">Details</h2>,
      content: <p className="m-0 p-4 text-sm text-on-surface-variant">Pick a document to see who changed it and when.</p>,
    },
    children: (
      <PageLayout
        label="Annual report"
        title="Annual report"
        description="Everything that belongs to the project."
        size="content"
        toolbarActions={
          <Button>
            <Plus size={16} aria-hidden="true" />
            Add document
          </Button>
        }
      >
        <PageSection heading="Documents">
          <ItemGroup variant="card">
            {row("Outline", "Edited two hours ago")}
            {row("Figures", "Edited yesterday")}
            {row("Draft", "Edited last week")}
          </ItemGroup>
        </PageSection>
      </PageLayout>
    ),
  },
  render: (args) => <Shell {...args} />,
  play: async ({ canvas }) => {
    // One heading for the page, and it is the content template's, not the bar's.
    await expect(canvas.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Annual report"]);
    if (!isWide()) return;
    await expect(canvas.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Projects" })).toHaveAttribute("aria-current", "page");
  },
};
