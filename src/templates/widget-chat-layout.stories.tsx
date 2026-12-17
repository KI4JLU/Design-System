import type { Meta, StoryObj } from "@storybook/react-vite";
import { SendHorizontal } from "lucide-react";
import { WidgetChatLayout } from "./widget-chat-layout";
import { Avatar } from "../components/avatar";
import { Button } from "../components/button";
import { ChatBubble } from "../components/chat-bubble";
import { Textarea } from "../components/textarea";
import { TemplateAnatomy } from "../docs/template-anatomy";
import { showsEverySlot } from "../test/fixtures/anatomy";

const meta = {
  title: "Templates/WidgetChatLayout",
  component: WidgetChatLayout,
  tags: ["!autodocs"],
  // The widget fills its parent: the page it is embedded in decides the size.
  decorators: [
    (Story) => (
      <div className="h-96 max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WidgetChatLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every slot with its name on it. */
export const Anatomy: Story = {
  render: () => <TemplateAnatomy template={WidgetChatLayout} views={[{ props: {} }]} />,
  play: showsEverySlot(WidgetChatLayout),
};

const conversation = (
  <>
    <ChatBubble from="user">When does the library open?</ChatBubble>
    <ChatBubble from="assistant">On weekdays at 8 am, on Saturdays at 10 am.</ChatBubble>
    <ChatBubble from="user">And on public holidays?</ChatBubble>
    <ChatBubble from="assistant">It stays closed on public holidays.</ChatBubble>
  </>
);

const composer = (
  <div className="flex items-end gap-stack-sm">
    <Textarea variant="inline" rows={1} placeholder="Write a message…" aria-label="Message" className="flex-1" />
    <Button size="icon" aria-label="Send">
      <SendHorizontal width="1em" height="1em" aria-hidden />
    </Button>
  </div>
);

/** A chat widget: who answers, the conversation, the input. */
export const Example: Story = {
  args: {
    header: (
      <>
        <Avatar initials="AS" online aria-label="Assistant, online" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold text-on-surface">Assistant</span>
          <span className="text-xs text-on-surface-variant">Online</span>
        </div>
      </>
    ),
    children: conversation,
    composer,
  },
};

/** Without a header: embedded where the page already says who answers. */
export const Headless: Story = { args: { children: conversation, composer } };
