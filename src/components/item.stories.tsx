import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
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
  ItemTrigger,
} from "./item";
import { IconTile } from "./icon-tile";
import { Button } from "./button";

const meta = {
  title: "Components/Data Display/Item",
  component: Item,
  argTypes: {
    variant: { control: "select", options: ["default", "outline", "muted", "highlight", "selected", "tinted"] },
    size: { control: "select", options: ["default", "sm", "compact"] },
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

/** `variant="tinted"`: one card that stands out from the text around it, such as a file an answer made. */
export const Tinted: Story = {
  render: () => (
    <Item variant="tinted" size="sm" className="max-w-md">
      <ItemMedia><IconTile tone="tint"><Eye /></IconTile></ItemMedia>
      <ItemContent>
        <ItemTitle><ItemTrigger>Wärmepumpen im Altbau.md</ItemTrigger></ItemTitle>
        <ItemDescription>Dokument · MD · 14,8 KB</ItemDescription>
      </ItemContent>
      <ItemActions><Button variant="ghost" size="icon-sm" aria-label="Herunterladen"><Eye /></Button></ItemActions>
    </Item>
  ),
};

/** `variant="selected"`: the chosen one in a list of choices (what to export); the others are `outline`. */
export const Selected: Story = {
  render: () => {
    const [chosen, setChosen] = React.useState("summary");
    return (
      <div className="flex max-w-sm flex-col gap-2">
        {[
          { id: "summary", title: "Zusammenfassung", text: "Kernaussagen & Ergebnisse" },
          { id: "full", title: "Volltext-Transkript", text: "Wort für Wort, mit Sprechern" },
          { id: "raw", title: "Rohdaten (JSON)", text: "Für eigene Tools & KI" },
        ].map((choice) => (
          <Item key={choice.id} asChild variant={choice.id === chosen ? "selected" : "outline"}>
            <button type="button" aria-pressed={choice.id === chosen} onClick={() => setChosen(choice.id)}>
              <ItemMedia><IconTile size="md" tone={choice.id === chosen ? "solid" : "neutral"}><Star /></IconTile></ItemMedia>
              <ItemContent>
                <ItemTitle>{choice.title}</ItemTitle>
                <ItemDescription>{choice.text}</ItemDescription>
              </ItemContent>
            </button>
          </Item>
        ))}
      </div>
    );
  },
  // ORACLES: the first choice is the chosen one; choosing another moves the variant.
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole("button", { name: /Zusammenfassung/ });
    const second = canvas.getByRole("button", { name: /Volltext/ });
    await expect(first).toHaveAttribute("data-variant", "selected");
    await expect(second).toHaveAttribute("data-variant", "outline");
    await userEvent.click(second);
    await expect(second).toHaveAttribute("data-variant", "selected");
    await expect(first).toHaveAttribute("data-variant", "outline");
  },
};

/**
 * `size="compact"`: `sm`'s spacing with a 14px title and a 12px description — a list of choices in a
 * narrow column (JustRAG's export documents, 300px wide).
 */
function CompactChoices() {
  const [chosen, setChosen] = React.useState("summary");
  return (
    <div className="flex w-[300px] flex-col gap-2">
      {[
        { id: "summary", title: "Zusammenfassung", text: "Kernaussagen & Ergebnisse" },
        { id: "full", title: "Volltext-Transkript", text: "Wort für Wort, mit Sprechern" },
      ].map((choice) => (
        <Item key={choice.id} asChild size="compact" variant={choice.id === chosen ? "selected" : "outline"}>
          <button type="button" aria-pressed={choice.id === chosen} onClick={() => setChosen(choice.id)}>
            <ItemMedia><IconTile size="md" tone={choice.id === chosen ? "solid" : "neutral"}><Star /></IconTile></ItemMedia>
            <ItemContent>
              <ItemTitle>{choice.title}</ItemTitle>
              <ItemDescription>{choice.text}</ItemDescription>
            </ItemContent>
          </button>
        </Item>
      ))}
    </div>
  );
}

export const Compact: Story = {
  render: () => <CompactChoices />,
  // ORACLE: the browser — the type sizes the owner asked for (16.12.2026): 14px title, 12px description.
  play: async ({ canvasElement }) => {
    for (const title of canvasElement.querySelectorAll<HTMLElement>('[data-slot="item-title"]')) {
      await expect(getComputedStyle(title).fontSize).toBe("14px");
    }
    for (const text of canvasElement.querySelectorAll<HTMLElement>('[data-slot="item-description"]')) {
      await expect(getComputedStyle(text).fontSize).toBe("12px");
    }
  },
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

/**
 * `ItemTrigger`: the row's main action as its title, stretched over the row — a click anywhere
 * opens it and the row lights up on hover, like a chat in the history. The tile and the menu stay
 * controls of their own.
 */
export const ClickableRows: Story = {
  render: () => (
    <div className="max-w-xl">
      <ItemGroup variant="card">
        {["Neue Quelle in „Prüfungsordnung“", "Thema geteilt", "Version v26.12.1"].map((title) => (
          <Item key={title} role="listitem" size="sm">
            <ItemMedia><IconTile size="md"><Star /></IconTile></ItemMedia>
            <ItemContent>
              <ItemTitle className="block w-full truncate"><ItemTrigger onClick={() => {}}>{title}</ItemTrigger></ItemTitle>
              <ItemDescription className="truncate">Ein Klick auf die Zeile öffnet den Eintrag.</ItemDescription>
            </ItemContent>
            <ItemActions><Button variant="ghost" size="icon-sm" aria-label="Mehr"><Eye /></Button></ItemActions>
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
