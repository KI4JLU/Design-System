import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronRight, Eye, Star } from "lucide-react";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemSkeleton,
  ItemTitle,
} from "./item";
import { IconTile } from "./icon-tile";
import { Button } from "./button";

const meta = {
  title: "Components/Data Display/Item",
  component: Item,
  argTypes: {
    variant: { control: "select", options: ["default", "outline", "muted", "highlight"] },
    size: { control: "select", options: ["default", "sm"] },
  },
  args: { variant: "outline", size: "default" },
} satisfies Meta<typeof Item>;

export default meta;
type Story = StoryObj<typeof meta>;

/** shadcn/ui `item`: media, content and actions in one row. */
export const Playground: Story = {
  render: (args) => (
    <Item {...args} className="max-w-md">
      <ItemMedia variant="icon"><Eye /></ItemMedia>
      <ItemContent>
        <ItemTitle>Dein Zugang: Leser</ItemTitle>
        <ItemDescription>Du stellst Fragen an das Thema und liest die Antworten.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm">Öffnen</Button>
      </ItemActions>
    </Item>
  ),
};

/** With a tinted `IconTile` as the media — a notice in a dialog. */
export const WithIconTile: Story = {
  render: () => (
    <Item variant="muted" className="max-w-md">
      <ItemMedia>
        <IconTile tone="warning" size="lg"><Star /></IconTile>
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Du hast bereits Zugang als Leser</ItemTitle>
        <ItemDescription>
          Speichere das Thema als Favorit, dann findest du es auch ohne den Link schnell wieder.
        </ItemDescription>
      </ItemContent>
    </Item>
  ),
};

/** A list as an `ItemGroup`, entries as links (`asChild`). */
export const Group: Story = {
  render: () => (
    <ItemGroup className="max-w-md">
      {["Prüfungsordnung", "Modulhandbuch"].map((name, i) => (
        <div key={name} role="listitem">
          {i > 0 && <ItemSeparator />}
          <Item asChild size="sm">
            <a href="#">
              <ItemContent>
                <ItemTitle>{name}</ItemTitle>
              </ItemContent>
              <ItemActions><ChevronRight className="size-4" aria-hidden /></ItemActions>
            </a>
          </Item>
        </div>
      ))}
    </ItemGroup>
  ),
};

/** `ItemGroup variant="card"`: one framed list; the first row is `highlight` (unread). */
export const CardGroup: Story = {
  render: () => (
    <div className="max-w-xl">
      <ItemGroup variant="card">
        {[
          { title: "Neue Quelle in „Prüfungsordnung“", text: "Die Datei ist eingelesen und kann zitiert werden.", unread: true },
          { title: "Thema geteilt", text: "Anna hat „Didaktik“ mit dir geteilt." },
          { title: "Wartung am Freitag", text: "Von 18 bis 20 Uhr ist das System nicht erreichbar." },
        ].map((n) => (
          <Item key={n.title} role="listitem" size="sm" variant={n.unread ? "highlight" : "default"}>
            <ItemMedia><IconTile size="md"><Star /></IconTile></ItemMedia>
            <ItemContent className="min-w-0">
              <ItemTitle>{n.title}</ItemTitle>
              <ItemDescription>{n.text}</ItemDescription>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
    </div>
  ),
};

/** `ItemSkeleton`: the same list while it loads, at its final size. */
export const Loading: Story = {
  render: () => (
    <div className="max-w-xl" aria-busy="true">
      <ItemGroup variant="card">
        {[0, 1, 2].map((i) => <ItemSkeleton key={i} size="sm" lines={3} />)}
      </ItemGroup>
    </div>
  ),
};
