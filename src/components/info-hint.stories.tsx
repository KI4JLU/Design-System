import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Badge } from "./badge";
import { Button } from "./button";
import { InfoHint } from "./info-hint";
import { Popover, PopoverAction, PopoverBody, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "./popover";

const meta = {
  title: "Components/Overlays/InfoHint",
  component: InfoHint,
  args: {
    label: "Mehr zum Kontext",
    children: "Bei langen Chats werden ältere Nachrichten zusammengefasst. Quellen, Dateien und offene Aufgaben bleiben erhalten.",
  },
} satisfies Meta<typeof InfoHint>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Beside a title. The tooltip is dark in both themes. */
export const BesideTitle: Story = {
  render: (args) => (
    <div className="flex items-center gap-1 p-24">
      <h2 className="m-0 text-sm font-medium">Kontext dieses Chats</h2>
      <InfoHint {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole("button", { name: "Mehr zum Kontext" }));
    await expect(await within(document.body).findByRole("tooltip")).toHaveTextContent("Bei langen Chats");
  },
};

/** In a popover's header. The panel takes the initial focus, so the hint does not open with it. */
export const InPopoverHeader: Story = {
  render: (args) => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">Kontext</Button>
      </PopoverTrigger>
      <PopoverContent
        padding="none"
        size="md"
        aria-label="Kontext dieses Chats"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
      >
        <PopoverHeader>
          <PopoverTitle>Kontext dieses Chats</PopoverTitle>
          <InfoHint {...args} />
          <PopoverAction>
            <Badge appearance="text" tone="neutral">37 % belegt</Badge>
          </PopoverAction>
        </PopoverHeader>
        <PopoverBody>
          <p className="m-0 p-3 text-sm text-on-surface-variant">Zusammenfassen ab 80 %</p>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Kontext" }));
    const panel = await within(document.body).findByRole("dialog", { name: "Kontext dieses Chats" });
    await expect(panel).toHaveFocus();
    await expect(within(document.body).queryByRole("tooltip")).toBeNull();
  },
};
