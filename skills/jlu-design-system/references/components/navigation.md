<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Navigation

Props declared in the design system; see [the index](../components.md).

## BottomTabBar

The mobile area switch: a `<nav>` landmark fixed to the bottom edge with N icon+label tabs, the current one marked `aria-current="page"`.

`import { BottomTabBar } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-bottomtabbar--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `items` (required) | `BottomTabBarItem[]` |  |  |
| `activeId` (required) | `string` |  | Id of the current tab. |
| `onChange` (required) | `(id: string) => void` |  |  |
| `label` (required) | `string` |  | Accessible name of the <nav> landmark; translate it with the rest of the UI. |

Also takes the props of: `react`.

## Breadcrumb

The path to the current page or view.

`import { Breadcrumb } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-breadcrumb--docs)

Also takes the props of: `react`.

### BreadcrumbBack

The back navigation of a sub-view: a leading chevron and the trail to the parent level, as one link, in the primary colour.

`import { BreadcrumbBack } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `trail` (required) | `string[]` |  | The parent level's path, outermost first — `["Tetris", "Mitglieder"]` is shown as "‹ Tetris · Mitglieder". |
| `href` | `string` |  | Navigate to a URL (an `<a>`) instead of handling `onClick` (a `<button>`). |
| `labels` | `Partial<BreadcrumbBackLabels>` |  |  |

Also takes the props of: `react`.

### BreadcrumbEllipsis

`import { BreadcrumbEllipsis } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | `string` | `"Weitere"` | Screen-reader text. |

Also takes the props of: `react`.

### BreadcrumbItem

`import { BreadcrumbItem } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### BreadcrumbLink

`import { BreadcrumbLink } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  | Render the consumer's own link (e.g. a router `Link`) instead of an `<a>`. |

Also takes the props of: `react`.

### BreadcrumbList

`import { BreadcrumbList } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### BreadcrumbPage

The current page: not a link, announced as the current location.

`import { BreadcrumbPage } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### BreadcrumbSeparator

`import { BreadcrumbSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## NavItem

Sidebar/menu navigation row: icon + label (+ optional trailing element, e.g. a chevron with `ml-auto`).

`import { NavItem } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-navitem--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |
| `label` | `string` |  | The row's text, as a plain string — the accessible name and the tooltip text while the surrounding `SidePanel` is collapsed. |
| `active` | `boolean` |  |  |
| `level` | `"sub" \| "top"` |  |  |

Also takes the props of: `react`.

## Pagination

The page switch under a long list or table: previous, next and the page numbers between them.

`import { Pagination } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-pagination--docs)

Also takes the props of: `react`.

### PaginationContent

`import { PaginationContent } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PaginationEllipsis

`import { PaginationEllipsis } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PaginationItem

`import { PaginationItem } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PaginationLink

`import { PaginationLink } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `isActive` | `boolean` |  |  |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` | `"icon"` |  |

Also takes the props of: `react`.

### PaginationNext

`import { PaginationNext } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `isActive` | `boolean` |  |  |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` |  |  |

Also takes the props of: `react`.

### PaginationPrevious

`import { PaginationPrevious } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `isActive` | `boolean` |  |  |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` |  |  |

Also takes the props of: `react`.

## SidebarAction

A side panel's primary action row ("Neuer Chat"): a flat, full-width 38px row — not a filled button — whose label is left-aligned and whose icon sits on the same vertical axis as the SidebarCards' icons below it (same 10px inset, sidebarRowInsetX).

`import { SidebarAction } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-sidebaraction--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"ghost"` | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` |  |  |
| `icon` (required) | `React.ReactNode` |  | Leading icon, 18px, on the same axis as the rows' icons below it. |
| `trailing` | `React.ReactNode` |  | Shown at the row's end, right-aligned — a shortcut hint (`Kbd`), a count. |

Also takes the props of: `react`.

## SidebarCard

The row of a side panel — a chat in a history list, a source in a sources list.

`import { SidebarCard } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-sidebarcard--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `icon` | `React.ReactNode` |  | Leading glyph (an svg, or an emoji string), shown small and grey. |
| `iconText` | `string` |  | A short type label instead of a glyph ("PDF", "DOCX"), shown as a grey badge. |
| `title` (required) | `string` |  |  |
| `onOpen` | `() => void` |  | Opens the item: the title button and a click anywhere on the card. |
| `meta` | `React.ReactNode` |  | Secondary lines under the title (status, errors, progress). |
| `extra` | `React.ReactNode` |  | Inline controls before the checkbox (e.g. retry). |
| `indicator` | `React.ReactNode` |  | A quiet mark in the trailing column that says something about the row at rest (which area a chat belongs to): an icon, not a control. |
| `actions` | `SidebarCardAction[]` |  |  |
| `actionsLabel` | `string` |  | Accessible name prefix of the actions trigger: `${actionsLabel} ${title}`. |
| `active` | `boolean` |  |  |
| `activeTone` | `"primary" \| "neutral"`: `"neutral"`, `"primary"` | `"primary"` | How the open row (`active`) shows. |
| `selectable` | `boolean` |  | Show the selection checkbox. |
| `selected` | `boolean` | `false` |  |
| `onSelectedChange` | `(selected: boolean) => void` |  |  |
| `selectLabel` | `string` |  | Accessible name prefix of the checkbox: `${selectLabel} ${title}`. |
| `selectionMode` | `boolean` |  | Batch mode: a click toggles the selection instead of opening; menu and extras hide. |
| `muted` | `boolean` |  | Greyed out: the item is there and fully usable, but currently left out of something (a source excluded from the chat). |
| `error` | `string` |  | A failure on this row (an ingest that failed): the row is tinted in the error colour and the message is its tooltip and accessible description — no extra line, so the row stays one line. |
| `busy` | `string` |  | Work in progress on this row (an ingest running or queued): the leading tile becomes a spinner, and the text is its tooltip and accessible description — no status line. |
| `status` | `SidebarItemStatus`: `"failed"`, `"running"`, `"attention"`, `"unread"`, `"draft"` |  | The state of the row's own work (a chat answer): its glyph takes the leading slot in place of the icon, which only shows while there is nothing to report (see SidebarItemStatus). |
| `statusLabel` | `string` |  | What `status` says ("Antwort wird erstellt"): the accessible description of the row's controls (the glyph is decorative). |
| `statusSlot` | `"icon" \| "indicator"` | `"icon"` | Where the `status` glyph stands. |
| `selectionTone` | `SidebarSelectionTone`: `"default"`, `"destructive"` | `"default"` | What the selection is for. |
| `titleTestId` | `string` |  |  |

Also takes the props of: `react`.

### SidebarCardList

The `<ul>` for SidebarCards: flat rows, 1px apart.

`import { SidebarCardList } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `iconSlot` | `"icon" \| "badge"` | `"icon"` | `badge`: every card's leading slot is as wide as a type badge (30px), so a list that mixes badges ("PDF") and glyphs (a feed icon) keeps its titles on one line. |

Also takes the props of: `react`.

### SidebarSelectionBar

The bar a side panel shows while its cards are in selection mode.

`import { SidebarSelectionBar } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `countLabel` (required) | `string` |  | e.g. "3 ausgewählt" |
| `iconSlot` | `"icon" \| "badge"` | `"icon"` | The list's `iconSlot`, so the ✕ sits on the cards' leading column and the count on their titles. |
| `onCancel` (required) | `() => void` |  |  |
| `cancelLabel` | `string` | `"Abbrechen"` |  |
| `children` | `React.ReactNode` |  | Batch actions, right-aligned (icon buttons). |

Also takes the props of: `react`.

## SidebarFilterMenu

The filter menu of a side panel's list, beside its section heading: each row names a setting and its current value and opens the values; choosing one keeps the menu open, so several can be set in one go.

`import { SidebarFilterMenu } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-sidebarfiltermenu--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | Accessible name of the trigger, and its tooltip. |
| `activeLabel` | `string` |  | Accessible name while a filter hides rows; defaults to `label`. |
| `filters` (required) | `SidebarFilter[]` |  |  |
| `onValueChange` (required) | `(key: string, value: string) => void` |  |  |
| `active` | `boolean` | `false` | A filter is hiding rows: the trigger turns primary and stays in sight. |
| `resetLabel` | `string` |  | "Zurücksetzen": offered with `onReset`, disabled while everything is at its default. |
| `onReset` | `() => void` |  |  |
| `resetDisabled` | `boolean` |  |  |
| `actions` | `{ label: string; onSelect: () => void }[]` | `[]` | Further entries under the reset (e.g. "Neuen Abschnitt erstellen"). |
| `icon` | `React.ReactNode` |  |  |

## SidebarPanel

The body of a side column — the SAME frame on the left and the right, so a change to one is a change to both: a fixed head (`head`, then optional `nav` rows, then the list's `title`) and, below it, the column's list, which alone scrolls (`SidebarScrollArea`: scrollbar kept in the right gutter, content fading at scrollable edges).

`import { SidebarPanel } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-sidebarpanel--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `title` | `React.ReactNode` |  | The list's label ("Verlauf"): small and grey, directly above the list. |
| `titleAside` | `React.ReactNode` |  | Beside the heading, right-aligned (a small control, a count). |
| `head` | `React.ReactNode` |  | Fixed content under the heading: the primary action, a search, a selection bar. |
| `nav` | `React.ReactNode` |  | Navigation rows (`NavItem`s) that stay put between the head and the scrolling list — so one column can carry page navigation AND a content list (`SidebarCard`s). |
| `fade` | `number` | `24` | Fade at scrollable edges in px (0 = hard crop). |
| `density` | `"default" \| "compact"` | `"default"` | `compact`: the panel of a card under its own header row (the frame's card at the top right): no top inset, and its `SidebarSection`s start without the heading's top margin and stand 14px apart. |

Also takes the props of: `react`.

## SidebarRailItem

One rail entry: a flat 36px icon button on the row radius — a quiet fill on hover and focus, the primary tint while active, like the expanded rows.

`import { SidebarRailItem } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-sidebarrail--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `active` | `boolean` |  | The open entry: primary tint. |
| `muted` | `boolean` |  | An entry that is switched off (e.g. a source excluded from answers). |
| `variant` | `"item" \| "action"`: `"action"`, `"item"` | `"item"` | `action` = the rail's leading action (new chat, add source) — flat, like SidebarAction. |
| `iconText` | `string` |  | A short type label instead of an icon child ("PDF"). |
| `interactive` | `boolean` | `true` | `false` renders a display-only entry (e.g. a source the user may see but not open): a `<span>` instead of a button — no button role, not focusable, no hover or focus fill. |
| `status` | `SidebarItemStatus`: `"failed"`, `"running"`, `"attention"`, `"unread"`, `"draft"` |  | The state of the entry's work, as on SidebarCard: its glyph replaces the icon child (and `iconText`). |

Also takes the props of: `react`.

### SidebarRail

The collapsed 60px rail of a side panel: a column of icon entries (one per chat, per source).

`import { SidebarRail } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## SidebarScrollArea

The scrolling part of a side panel (a chat list, a source list) under a fixed head: `min-h-0 flex-1 overflow-y-auto`, with the scrollbar kept in the right gutter (`useScrollbarGutter`) so cards are exactly as wide as the controls above them, and content fading out at an edge with more to scroll instead of a hard crop (`useScrollFade`).

`import { SidebarScrollArea } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-sidebarscrollarea--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `gutter` | `number` | `16` | Room on the right the scrollbar may take, in px. |
| `fade` | `number` | `24` | Fade the content out at an edge with more to scroll (px; 0 = hard crop). |
| `as` | `"div" \| "ul"` | `"div"` | Render as a list (`<ul>`) instead of a `<div>`. |

Also takes the props of: `react`.

## SidebarSection

A named, foldable section of a side panel's list ("Angepinnt", a section of the user's own, "Verlauf"): the heading — typeset like `SidebarPanel`'s title — folds the rows below it; controls beside it stay out of sight until the heading is hovered.

`import { SidebarSection } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-sidebarsection--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `count` | `number` |  | How many rows the section holds, at the heading's end: primary while there is something, quiet at 0, so an empty section says so without a line of its own. |
| `label` (required) | `string` |  | The section's name: its heading, which folds it. |
| `aside` | `React.ReactNode` |  | Another control beside the heading (a `SidebarSectionButton`, a filter menu). |
| `actions` | `ActionMenuItem[]` |  | The section's own menu, as a ⋯ beside the heading (revealed on hover). |
| `open` | `boolean` | `true` | Whether the rows show (default true). |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `empty` | `React.ReactNode` |  | What an open section without rows says ("Hier ist noch nichts"). |
| `actionsLabel` | `string` |  | Accessible name of that ⋯ trigger. |
| `renaming` | `boolean` | `false` | The heading is a field holding the name, selected: the name is edited in place. |
| `onRename` | `(name: string \| null) => void` |  | The editing ended: the new name, or null when it is kept (Escape, empty, unchanged). |
| `renameLabel` | `string` |  | Accessible name of the name field. |
| `maxNameLength` | `number` |  | The longest name the field takes. |

Also takes the props of: `react`.

### SidebarCardGroup

A labelled run of rows inside a section — a day of a history.

`import { SidebarCardGroup } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | `React.ReactNode` |  | The group's label ("Heute", a topic's name): small and grey, in sentence case. |

Also takes the props of: `react`.

### SidebarCardPreview

What a row's `HoverPreview` says: the full title, then a few quiet lines.

`import { SidebarCardPreview } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `title` (required) | `React.ReactNode` |  | The row's full title, which the row itself truncates. |
| `lines` | `{ icon?: React.ReactNode; text: React.ReactNode }[]` | `[]` | Short facts under it, one per line; `icon` leads its line. |

Also takes the props of: `react`.

### SidebarSectionButton

An icon control beside a section heading — see `sidebarSectionButtonClasses`.

`import { SidebarSectionButton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `reveal` | `boolean` |  | Hidden until the heading is hovered or focused (default true). |
| `active` | `boolean` |  | Primary colour, always visible: the control shows a state. |

Also takes the props of: `react`.

## SidebarUserMenu

The user menu in the sidebar footer: an initials avatar, the name above the role, a chevron — the whole row is the trigger of a `DropdownMenu`.

`import { SidebarUserMenu } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-sidebarusermenu--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `initials` (required) | `string` |  | 1–2 characters for the avatar, e.g. "JL". |
| `name` (required) | `React.ReactNode` |  | Display name — the emphasized first line. |
| `role` | `React.ReactNode` |  | Secondary line under the name (role, e-mail, tenant …). |
| `children` (required) | `React.ReactNode` |  | Menu entries — `DropdownMenuItem`s (use `asChild` for links). |

## Stepper

Steps in order, horizontal or vertical, each active, completed, inactive or loading (ReUI `stepper`): a wizard's steps, or the stages of a pipeline.

`import { Stepper } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-stepper--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `defaultValue` | `number` | `1` |  |
| `value` | `number` |  |  |
| `onValueChange` | `(value: number) => void` |  |  |
| `orientation` | `StepperOrientation`: `"horizontal"`, `"vertical"` | `"horizontal"` |  |
| `indicators` | `StepIndicators` | `{}` |  |

Also takes the props of: `react`.

### StepperContent

`import { StepperContent } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `number` |  |  |
| `forceMount` | `boolean` |  |  |

Also takes the props of: `react`.

### StepperDescription

`import { StepperDescription } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### StepperIndicator

`import { StepperIndicator } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### StepperItem

`import { StepperItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `step` (required) | `number` |  |  |
| `completed` | `boolean` | `false` |  |
| `disabled` | `boolean` | `false` |  |
| `loading` | `boolean` | `false` |  |

Also takes the props of: `react`.

### StepperNav

`import { StepperNav } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### StepperPanel

`import { StepperPanel } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### StepperSeparator

`import { StepperSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### StepperTitle

`import { StepperTitle } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### StepperTrigger

`import { StepperTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

## Tabs

A strip of tabs and the panel of the chosen one.

`import { Tabs } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-navigation-tabs--docs)

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-tabs`, `react`.

### TabsContent

The `role="tabpanel"`, named by its trigger via `aria-labelledby`.

`import { TabsContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-tabs`, `react`.

### TabsList

The `role="tablist"`.

`import { TabsList } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `TabsListVariant`: `"underline"`, `"segmented"`, `"enclosed"` | `"underline"` | See `TabsListVariant`. |

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-tabs`, `react`.

### TabsTrigger

A single `role="tab"`.

`import { TabsTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-tabs`, `react`.
