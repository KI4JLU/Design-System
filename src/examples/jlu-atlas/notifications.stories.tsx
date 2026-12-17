import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Bell, CheckCheck, Settings } from "lucide-react";
import { PageLayout, PageSection } from "../../templates/page-layout";
import { FilterChips } from "../../components/filter-chips";
import { IconAction } from "../../components/icon-action";
import { IconTile } from "../../components/icon-tile";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "../../components/item";

/* ---------------------------------------------------------------------------
 * `PageLayout` with sample content from JustRAG's „Benachrichtigungen": the
 * header, the toolbar (type chips; „Alle gelesen" and settings), then one
 * `PageSection` per day, each a framed `ItemGroup`.
 * ------------------------------------------------------------------------- */

const meta = {
  title: "Examples/JLU Atlas/Notifications",
  component: PageLayout,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
  args: { label: "Benachrichtigungen" },
} satisfies Meta<typeof PageLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = (title: string, text: string, unread = false) => (
  <Item key={title} role="listitem" size="sm" variant={unread ? "highlight" : "default"}>
    <ItemMedia><IconTile size="md"><Bell /></IconTile></ItemMedia>
    <ItemContent className="min-w-0">
      <ItemTitle>{title}</ItemTitle>
      <ItemDescription>{text}</ItemDescription>
    </ItemContent>
  </Item>
);

export const Feed: Story = {
  args: {
    title: "Benachrichtigungen",
    description: "Was in deinen Themen passiert ist.",
    size: "content",
    filters: (
      <FilterChips
        aria-label="Typ"
        value="all"
        onValueChange={() => {}}
        options={[
          { value: "all", label: "Alle", count: 3 },
          { value: "sources", label: "Quellen", count: 1 },
          { value: "shares", label: "Freigaben", count: 2 },
        ]}
      />
    ),
    toolbarActions: (
      <>
        <IconAction variant="outline" label="Alle als gelesen markieren"><CheckCheck /></IconAction>
        <IconAction variant="outline" label="Einstellungen"><Settings /></IconAction>
      </>
    ),
    children: (
      <>
        <PageSection heading="Heute">
          <ItemGroup variant="card">
            {row("Neue Quelle in „Prüfungsordnung“", "Die Datei ist eingelesen und kann zitiert werden.", true)}
            {row("Thema geteilt", "Anna hat „Didaktik“ mit dir geteilt.")}
          </ItemGroup>
        </PageSection>
        <PageSection heading="Gestern">
          <ItemGroup variant="card">
            {row("Wartung am Freitag", "Von 18 bis 20 Uhr ist das System nicht erreichbar.")}
          </ItemGroup>
        </PageSection>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Benachrichtigungen" })).toBeVisible();
    await expect(canvas.getByRole("heading", { level: 2, name: "Heute" })).toBeVisible();
    await expect(canvas.getByRole("region", { name: "Gestern" })).toBeVisible();
  },
};
