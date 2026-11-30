import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight, Bell, CheckCheck, FolderSync, ListFilter, Settings, UserPlus } from "lucide-react";
import {
  Popover,
  PopoverAction,
  PopoverBody,
  PopoverContent,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";
import { CountBadge } from "./count-badge";
import { IconTile } from "./icon-tile";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "./item";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Label } from "./label";

const meta = {
  title: "Components/Overlays/Popover",
  component: Popover,
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Anchored panel for non-menu content (filters, pickers, mini forms). For
 * action lists, use DropdownMenu instead.
 */
export const FilterPanel: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <ListFilter aria-hidden className="h-4 w-4" />
          Filter
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label="Konversationen filtern">
        <p className="mb-3 text-sm font-semibold text-on-surface">Status</p>
        <div className="flex flex-col gap-2">
          {["Offen", "Beantwortet", "Eskaliert"].map((label) => (
            <div key={label} className="flex items-center gap-2">
              <Checkbox id={`filter-${label}`} defaultChecked={label === "Offen"} />
              <Label htmlFor={`filter-${label}`}>{label}</Label>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  ),
};

const INBOX = [
  { id: "1", icon: <UserPlus aria-hidden="true" />, tone: "info" as const, title: 'Anna hat dich zu „Prüfungsordnung“ eingeladen', meta: "vor 5 Min.", unread: true },
  { id: "2", icon: <FolderSync aria-hidden="true" />, tone: "primary" as const, title: '„Studienberatung“ hat 3 neue Quellen', meta: "vor 2 Std.", unread: true },
  { id: "3", icon: <FolderSync aria-hidden="true" />, tone: "primary" as const, title: '„Bibliothek“ wurde aktualisiert', meta: "Gestern", unread: false },
];

/**
 * `padding="none"`: a sectioned panel — header with actions, a scrolling
 * body of `Item` rows rendered as buttons, a footer action — each section
 * reaching the panel's edges, divided by hairlines. The bell's inbox.
 */
export const Sectioned: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Benachrichtigungen, 2 ungelesen">
          <CountBadge count={2}>
            <Bell aria-hidden="true" className="size-5" />
          </CountBadge>
        </Button>
      </PopoverTrigger>
      <PopoverContent padding="none" align="start" aria-label="Benachrichtigungen" className="w-96 max-w-(--radix-popover-content-available-width)">
        <PopoverHeader>
          <PopoverTitle>Benachrichtigungen</PopoverTitle>
          <PopoverAction>
            <Button variant="ghost" size="icon-sm" aria-label="Alle als gelesen markieren">
              <CheckCheck aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Einstellungen">
              <Settings aria-hidden="true" />
            </Button>
          </PopoverAction>
        </PopoverHeader>
        <PopoverBody>
          <ItemGroup>
            {INBOX.map((n) => (
              <div key={n.id} role="listitem">
                <Item asChild size="sm">
                  <button type="button">
                    <ItemMedia>
                      <IconTile tone={n.tone} size="md">{n.icon}</IconTile>
                    </ItemMedia>
                    <ItemContent className="min-w-0">
                      <ItemTitle className="w-full text-sm">
                        {n.unread && <span className="sr-only">Ungelesen: </span>}
                        {n.title}
                      </ItemTitle>
                      <ItemDescription className="truncate text-label-sm">{n.meta}</ItemDescription>
                    </ItemContent>
                    {n.unread && <CountBadge count={0} dot tone="primary" />}
                  </button>
                </Item>
              </div>
            ))}
          </ItemGroup>
        </PopoverBody>
        <PopoverFooter>
          <Button variant="ghost" className="w-full text-primary">
            Alle anzeigen
            <ArrowRight aria-hidden="true" />
          </Button>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  ),
};

