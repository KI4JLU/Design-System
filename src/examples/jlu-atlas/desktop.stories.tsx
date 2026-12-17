import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppShellLayout } from "../../templates/app-shell-layout";
import { Logo } from "../../components/logo";
import { AppShellFixture } from "../../test/fixtures/app-shell";
import { HistoryControls, NativeShellHost, OWN_IFRAME_IN_DOCS } from "../../test/fixtures/app-shell-stories";
import { MeinWissen } from "../../test/fixtures/mein-wissen";
import { TOPIC_NAME, TopicConversation } from "../../test/fixtures/topic-chat";

/* ---------------------------------------------------------------------------
 * JLU Atlas in its desktop window. How the frame behaves there, with its
 * checks, is on the page „Native shell" (app-shell-layout.native.stories.tsx).
 * ------------------------------------------------------------------------- */

const NATIVE = {
  logo: <Logo product="Atlas" size="sm" />,
  titlebarControls: <HistoryControls back="Zurück" forward="Vor" />,
};

const meta = {
  title: "Examples/JLU Atlas/In the desktop app",
  component: AppShellLayout,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen", controls: { disable: true }, ...OWN_IFRAME_IN_DOCS },
  // Required props only; every story renders the fixture, which owns the slots.
  args: {
    ...NATIVE,
    nav: null,
    leftOpen: true,
    onLeftOpenChange: () => {},
    mobileTabs: [],
    activeMobileTab: "page",
    onMobileTabChange: () => {},
  },
} satisfies Meta<typeof AppShellLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The overview: no chrome bar, so the page starts at the window's top edge. */
export const Overview: Story = {
  render: () => (
    <NativeShellHost>
      <AppShellFixture context="overview" bar={false} {...NATIVE}>
        <MeinWissen />
      </AppShellFixture>
    </NativeShellHost>
  ),
};

/** A topic: the breadcrumb and the sources toggle are in the window's title bar. */
export const Topic: Story = {
  render: () => (
    <NativeShellHost>
      <AppShellFixture context="topic" topic={TOPIC_NAME} {...NATIVE}>
        <TopicConversation />
      </AppShellFixture>
    </NativeShellHost>
  ),
};
