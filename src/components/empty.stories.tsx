import type { Meta, StoryObj } from "@storybook/react-vite";
import { BellOff, SearchX } from "lucide-react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./empty";
import { Button } from "./button";

const meta = {
  title: "Components/Feedback/Empty",
  component: Empty,
} satisfies Meta<typeof Empty>;

export default meta;
type Story = StoryObj<typeof meta>;

/** shadcn/ui `empty`: nothing here yet, with the way out. */
export const Default: Story = {
  render: () => (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <BellOff aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Keine Benachrichtigungen</EmptyTitle>
        <EmptyDescription>Hier erscheint, was sich in deinen Themen tut.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

/** A filter that matches nothing: dashed outline and an action. */
export const WithAction: Story = {
  render: () => (
    <Empty className="border border-outline-variant">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchX aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Nichts gefunden</EmptyTitle>
        <EmptyDescription>Kein Eintrag passt zu diesem Filter.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline">Filter zurücksetzen</Button>
      </EmptyContent>
    </Empty>
  ),
};
