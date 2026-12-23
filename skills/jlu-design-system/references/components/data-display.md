<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Data Display

Props declared in the design system; see [the index](../components.md).

## Accordion

Items that fold under their trigger: `type="single"` keeps one open, `type="multiple"` several.

`import { Accordion } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-accordion--docs)

Also takes the props of: `@radix-ui/react-accordion`, `@radix-ui/react-primitive`, `react`.

### AccordionContent

`import { AccordionContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### AccordionItem

`import { AccordionItem } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-accordion`, `@radix-ui/react-primitive`, `react`.

### AccordionTrigger

`import { AccordionTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

## Avatar

A person as a circle with their initials.

`import { Avatar } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-avatar--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `initials` (required) | `string` |  | 1–2 characters, e.g. "SK". |
| `size` | `keyof typeof avatarSizes`: `"xs"`, `"sm"`, `"default"`, `"lg"` | `"default"` |  |
| `tone` | `"primary" \| "neutral"`: `"neutral"`, `"primary"` | `"primary"` | `primary` (default): the primary container. |
| `online` | `boolean` | `false` | Shows a success-colored presence dot (with an sr-only status text). |
| `onlineLabel` | `string` | `"online"` | Screen-reader text of the presence dot. |

Also takes the props of: `react`.

## Card

A surface that holds one item: a topic in a grid, a step in a guide, a row in a list.

`import { Card } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-card--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `"default" \| "sm" \| "xs"`: `"xs"`, `"sm"`, `"default"` | `"default"` | The parts' side inset (`CardHeader`, `CardStrip`, `CardContent`, `CardFooter`): `default` 24px, `sm` 12px — a card in a narrow column (a board's column, a side rail), where 24px on each side leaves too little for the rows inside. |
| `interactive` | `boolean \| "border" \| "fill"`: `false`, `true`, `"fill"`, `"border"` | `false` | Hover highlight for clickable cards, no movement, so nothing around it shifts. |
| `accent` | `boolean` | `false` | Left accent border (steps, callouts, list rows) in `accentColor`, else primary. |
| `accentColor` | `string` |  | The card's colour (any CSS colour, usually a category's) for the band glow, the hairline and `accent`/`tint`. |
| `tint` | `boolean` | `false` | The accent colour faded in from the left edge. |

Also takes the props of: `react`.

### CardBand

`import { CardBand } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CardContent

The card's body, at the card's inset (24px, 12px in a `size="sm"` card) on the sides and the bottom.

`import { CardContent } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CardDescription

`import { CardDescription } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CardFooter

`import { CardFooter } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CardHairline

The rule under a `CardBand`: 2px, solid, in the card's accent colour, with a soft halo of its glow rising into the band (none with reduced colours); without an accent colour a 1px line in the card's border colour, no halo.

`import { CardHairline } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CardHeader

`import { CardHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CardMeta

One line of facts — a count, a date, a category — wrapping when it does not fit (e.g. a catalog card's footer).

`import { CardMeta } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CardMetaItem

One fact: an icon, a muted label and the value in the text colour — `<CardMetaItem><Clock aria-hidden="true" /><CardMetaLabel>Genutzt</CardMetaLabel> <CardMetaValue>vor 2 Stunden</CardMetaValue></CardMetaItem>`.

`import { CardMetaItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `tone` | `"neutral" \| "primary"` | `"neutral"` | `primary`: icon and value in the primary colour. |

Also takes the props of: `react`.

### CardMetaLabel

The fact's name, muted: „Genutzt", „von".

`import { CardMetaLabel } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CardMetaList

The card's facts stacked one per line — „Genutzt vor 2 Stunden", „von Test User" — each a `CardMetaItem`.

`import { CardMetaList } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CardMetaValue

The fact itself, in the text colour and semibold — the primary colour in a `tone="primary"` item.

`import { CardMetaValue } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CardStrip

A row across the whole card, flush with its edges and divided from the rest by a hairline: the strip at the head of a card that names its content („VORSCHAU", with an `Eyebrow`), a band that holds a control (a player, `tone="raised"`), a group's row in a list (`tone="muted"`), or the foot with the actions (`divider="top"`, usually `tone="muted"`).

`import { CardStrip } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `tone` | `"raised" \| "plain" \| "muted"` |  |  |
| `size` | `"sm" \| "default"` |  |  |
| `divider` | `"none" \| "top" \| "bottom"` |  |  |

Also takes the props of: `react`.

### CardTitle

A card title is not a page heading, which is why this renders a `div` and keeps doing so by default: cards appear in grids, and a grid of `<h2>`s that name nothing in the outline is worse than a grid of styled text (see rule PAG-02, `rules/PAG-02.md`).

`import { CardTitle } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` | Render the single child element instead of a `div` (e.g. an `<h1>`). |
| `size` | `"default" \| "sm"`: `"sm"`, `"default"` | `"default"` | `default`: 24px (`headline-md`). |

Also takes the props of: `react`.

## Carousel

Slides side by side, one or a few in view, moved by swiping or with the previous and next buttons.

`import { Carousel } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-carousel--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `opts` | `CarouselOptions` |  |  |
| `plugins` | `CarouselPlugin` |  |  |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` |  |
| `setApi` | `(api: CarouselApi) => void` |  |  |
| `wheel` | `boolean` | `false` | Scroll with the mouse wheel and the trackpad too (Embla's wheel-gestures plugin), not only by dragging and the buttons; it settles on a snap point. |

Also takes the props of: `react`.

### CarouselContent

`import { CarouselContent } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `fadeEdges` | `boolean` | `false` | Fade the viewport out on the side(s) more slides lie on, instead of a hard clip. |

Also takes the props of: `react`.

### CarouselDots

One dot per slide: the slides in view as long dots in the primary colour, the rest small and muted.

`import { CarouselDots } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `dotLabel` | `(index: number, count: number) => string` | `(i, n) => 'Slide ${i + 1} of ${n}'` | Accessible name of the dot for slide `index` (0-based) of `count`. |

Also takes the props of: `react`.

### CarouselItem

`import { CarouselItem } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### CarouselNext

`import { CarouselNext } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"outline"` | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` | `"icon"` |  |
| `label` | `string` | `"Next slide"` | Screen-reader text of the button. |

Also takes the props of: `react`.

### CarouselPrevious

`import { CarouselPrevious } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"outline"` | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` | `"icon"` |  |
| `label` | `string` | `"Previous slide"` | Screen-reader text of the button. |

Also takes the props of: `react`.

## CodeBlock

Code/terminal viewer: a header row — the language on the left, the actions on the right (an app's own `actions`, copy, and with `collapsible` a fold toggle) — a hairline, then the code.

`import { CodeBlock } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-codeblock--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `code` (required) | `string` |  | The raw code to display and copy. |
| `language` | `string` |  | Shown in the header, e.g. `python`. |
| `actions` | `React.ReactNode` |  | Extra header actions before the copy button, e.g. an app's „Code ausführen". |
| `collapsible` | `boolean` | `false` | Adds a fold toggle that hides the code below the header. |
| `defaultCollapsed` | `boolean` | `false` | Start folded (with `collapsible`). |
| `copyLabel` | `string` | `"Code kopieren"` | Copy-button name in idle state. |
| `copiedLabel` | `string` | `"Kopiert"` | Copy-button name shown briefly after a successful copy. |
| `collapseLabel` | `string` | `"Code einklappen"` | Fold-toggle name while the code shows. |
| `expandLabel` | `string` | `"Code ausklappen"` | Fold-toggle name while the code is folded. |

Also takes the props of: `react`.

## Collapsible

One block that folds under its trigger, without a look of its own.

`import { Collapsible } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-collapsible--docs)

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### CollapsibleContent

`import { CollapsibleContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-collapsible`, `@radix-ui/react-primitive`, `react`.

### CollapsibleTrigger

`import { CollapsibleTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

## ColorSwatch

A round dot in one colour (a speaker, a category); `SpeakerDot` is its deprecated name.

`import { ColorSwatch } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-colorswatch--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `color` (required) | `string` |  | Any CSS colour, usually a token: `var(--color-category-3)`. |
| `size` | `keyof typeof swatchSizes`: `"sm"`, `"default"`, `"lg"` | `"default"` |  |
| `raised` | `boolean` | `true` | A ring in the surface colour and a soft shadow lift the dot off the surface. |

Also takes the props of: `react`.

### SpeakerDot

**Deprecated** since 0.124.0, removed in 0.150.0. Use `ColorSwatch`, the same component under its general name.

`import { SpeakerDot } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `color` (required) | `string` |  | Any CSS colour, usually a token: `var(--color-category-3)`. |
| `size` | `keyof typeof swatchSizes`: `"sm"`, `"default"`, `"lg"` |  |  |
| `raised` | `boolean` |  | A ring in the surface colour and a soft shadow lift the dot off the surface. |

Also takes the props of: `react`.

## Eyebrow

The small capital label over a block: 12px, semibold, wide tracking, upper case.

`import { Eyebrow } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-eyebrow--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `tone` | `"default" \| "muted"` | `"default"` | `default`: the label of a block („VORSCHAU" over a card's content). |
| `asChild` | `boolean` | `false` | Render the single child element instead of a `span` — an `<h2>`/`<h3>` when the label names a section. |

Also takes the props of: `react`.

## FileTile

A file as a portrait tile in a grid (the „Raster" of a file browser): a 5:6 preview, then the name and one meta line.

`import { FileTile } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-filetile--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `title` (required) | `string` |  | The file name; the tile's accessible name. |
| `meta` | `React.ReactNode` |  | One line under the name, e.g. „Verwaltung · gestern". |
| `badge` | `string` |  | The short type label („PDF", „WEB"). |
| `imageUrl` | `string` |  | A picture URL (object/data URL): an image or a rendered first page. |
| `text` | `string` |  | The start of a text file, shown as a miniature page when there is no picture. |
| `loading` | `boolean` | `false` | The preview is being prepared: a skeleton at the preview's final size. |
| `marks` | `React.ReactNode` |  | Bottom-right corner of the preview (topic dots); decorative unless named. |
| `onOpen` | `() => void` |  | Opens the file. |
| `selectable` | `boolean` | `false` | Shows the selection checkbox. |
| `selected` | `boolean` | `false` |  |
| `onSelectedChange` | `(selected: boolean) => void` |  |  |
| `selectLabel` | `string` | `"Select"` | Accessible name of the checkbox: `${selectLabel} ${title}`. |
| `selectionMode` | `boolean` | `false` | Keep the checkbox visible (something in the grid is selected). |

Also takes the props of: `react`.

## IconTile

A square field around one icon, tinted in a tone: a role's icon, the media of an `Item` (`<ItemMedia><IconTile tone="warning"><Star /></IconTile></ItemMedia>`), a card's emblem on its hairline.

`import { IconTile } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-icontile--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |
| `tone` | `"neutral" \| "info" \| "success" \| "warning" \| "error" \| "primary" \| "caution" \| "accent" \| "tint" \| "solid"` | `"primary"` |  |
| `size` | `"sm" \| "lg" \| "md" \| "xl" \| "2xl" \| "3xl"` | `"md"` |  |
| `shape` | `"circle" \| "square"` | `"square"` |  |
| `halo` | `boolean` | `false` |  |

Also takes the props of: `react`.

## Item

One entry of a list or a menu as a row: media at the start (an icon, an avatar), a title and a description, actions at the end.

`import { Item } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-item--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `"sm" \| "default" \| "compact"` | `"default"` |  |
| `variant` | `"default" \| "outline" \| "muted" \| "selected" \| "highlight" \| "tinted"` | `"default"` |  |
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

### ItemActions

`import { ItemActions } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### ItemContent

`import { ItemContent } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### ItemDescription

`import { ItemDescription } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### ItemFooter

`import { ItemFooter } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### ItemGroup

`variant="card"` frames the group as one card (DS addition, see item-variants.ts).

`import { ItemGroup } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"default" \| "card"` | `"default"` |  |

Also takes the props of: `react`.

### ItemHeader

`import { ItemHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### ItemMedia

`import { ItemMedia } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"icon" \| "default" \| "image"` | `"default"` |  |

Also takes the props of: `react`.

### ItemSeparator

`import { ItemSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-separator`, `react`.

### ItemSkeleton

DS addition: an `Item` while it loads — the row's own padding and gap, a tile where its `IconTile` (`md`) will be, a bar per text line.

`import { ItemSkeleton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `VariantProps<typeof itemVariants>["size"]`: `"sm"`, `"default"`, `"compact"` | `"default"` | The `Item` size it stands in for. |
| `lines` | `1 \| 2 \| 3`: `1`, `3`, `2` | `2` | Text lines, 1–3: title, description, meta. |
| `media` | `boolean` | `true` | An `IconTile` (`md`) at the start, as the row it stands in for has. |

Also takes the props of: `react`.

### ItemTitle

`import { ItemTitle } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### ItemTrigger

DS addition: the row's main action, as its title text (inside `ItemTitle`).

`import { ItemTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

## Kanban

A board of columns whose cards move within and between columns, and whose columns reorder, by pointer and keyboard (ReUI `kanban`).

`import { Kanban } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-kanban--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `Record<string, T[]>` |  |  |
| `onValueChange` (required) | `(value: Record<string, T[]>) => void` |  |  |
| `getItemValue` (required) | `(item: T) => string` |  |  |
| `children` (required) | `ReactNode` |  |  |
| `onMove` | `(event: KanbanMoveEvent) => void` |  |  |
| `onValueCommit` | `( value: Record<string, T[]>, meta: KanbanCommitMeta<T> ) => void` |  |  |
| `restoreOnCancel` | `boolean` | `false` |  |
| `onDragStart` | `(event: DragStartEvent) => void` |  |  |
| `onDragEnd` | `(event: DragEndEvent) => void` |  |  |
| `onDragCancel` | `(event: DragCancelEvent) => void` |  |  |
| `accessibility` | `React.ComponentProps<typeof DndContext>["accessibility"]` |  |  |
| `asChild` | `boolean` | `false` |  |
| `modifiers` | `Modifiers` |  |  |
| `background` | `"dots" \| "none"`: `"none"`, `"dots"` | `"dots"` | `dots` (default): the board is a canvas with a dot grid under the columns, and the columns (also the one being dragged) take a calmer surface. |

Also takes the props of: `react`.

### KanbanBoard

`import { KanbanBoard } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

### KanbanColumn

`import { KanbanColumn } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  |  |
| `disabled` | `boolean` |  |  |
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

### KanbanColumnContent

`import { KanbanColumnContent } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  |  |
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

### KanbanColumnHandle

`import { KanbanColumnHandle } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `cursor` | `boolean` | `true` |  |
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

### KanbanItem

`import { KanbanItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  |  |
| `disabled` | `boolean` |  |  |
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

### KanbanItemHandle

`import { KanbanItemHandle } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `cursor` | `boolean` | `true` |  |
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

### KanbanOverlay

`import { KanbanOverlay } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` | `\| ReactNode \| ((params: { value: UniqueIdentifier variant: "column" \| "item" }) => ReactNode)` |  |  |

Also takes the props of: `@dnd-kit/core`.

## Kbd

Keyboard key hint ("⌘ K", "Esc").

`import { Kbd } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-kbd--docs)

Also takes the props of: `react`.

### KbdGroup

Groups several `Kbd` into one chord ("⌘" "K").

`import { KbdGroup } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### KbdHints

A row of key hints („↵ Öffnen", „Tab Suchen"), end-aligned, wrapping rather than overflowing.

`import { KbdHints } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `hints` (required) | `KbdHint[]` |  |  |

Also takes the props of: `react`.

## Logo

Platform wordmark: prefix ("JLU") + product name in a brand badge — „JLU [RAG]", „JLU [API]".

`import { Logo } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-logo--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `product` (required) | `string` |  | Product/platform name shown in the badge (e.g. "RAG", "API"). |
| `prefix` | `string` | `"JLU"` | Wordmark before the badge. |
| `size` | `"sm" \| "default" \| "lg" \| "xl" \| "xxl"` |  |  |

Also takes the props of: `react`.

## PersonList

A framed list of people: members of a team or a topic, the users of an app.

`import { PersonList } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-personlist--docs)

Also takes the props of: `react`.

### PersonRow

The avatar, the name over the

`import { PersonRow } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` | `React.ReactNode` |  | What the row offers on its end side: a role badge or select, an actions menu. |
| `initials` (required) | `string` |  | One or two characters for the avatar, e.g. „AL". |
| `name` (required) | `string` |  | The name shown, e.g. „Ada Lovelace"; the app decides how a name is put together. |
| `username` (required) | `string` |  | The account name, shown after an „@". |

Also takes the props of: `react`.

## Pipeline

The pipeline: a row of `PipelineStage`s, one column each, as many as the workflow has.

`import { Pipeline } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-pipeline--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `current` | `string` |  | The `value` of the stage the workflow is at, in a single-card lane: the stages before it are done (a check). |
| `background` | `"dots" \| "none"`: `"none"`, `"dots"` | `"dots"` | `dots` (default): the dotted canvas. |
| `children` (required) | `ReactNode` |  | `PipelineStage`s, in order. |

Also takes the props of: `react`.

### PipelineCard

A card in a stage: a muted `Item` tile on the canvas colour, so the dots stop at its edge and its tone is the board's (the muted tile is see-through, made for a column).

`import { PipelineCard } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `code` | `ReactNode` |  | The card's key (`APP-301`), above its title. |
| `title` (required) | `ReactNode` |  |  |
| `time` | `ReactNode` |  | How long the card has been in the workflow, with a clock, in its footer. |
| `children` | `ReactNode` |  | More in the footer, before the time: a label `Badge`, an `Avatar`. |
| `working` | `boolean` | `false` | The card is being worked on: an arc runs round its 1px ring, slowly (a turn a minute), standing still with reduced motion. |
| `workingLabel` | `string` | `"Working"` | What a working card says to screen readers. |
| `minutes` | `number` |  | How long the card has been at work, in minutes. |

Also takes the props of: `react`.

### PipelineLane

One lane: its label over its steps, the steps on the lanes' columns, and its card in the stage it is in.

`import { PipelineLane } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | Who runs the lane ("Agent 1"): over its steps, its heading (an h3) and its name. |
| `current` | `string` |  | The `value` of the stage its card is in. |
| `times` | `Partial<Record<string, ReactNode>>` | `{}` | How long each stage took, or has run (the current one), by the stage's `value`. |
| `minutes` | `Partial<Record<string, number>>` | `{}` | The same in minutes: each stage's check or number takes the time's colour (`pipelineTimeTone`). |
| `children` | `ReactNode` |  | The lane's card, a `PipelineCard`; it stands in the current stage's column. |

Also takes the props of: `react`.

### PipelineLanes

Pipeline lanes (DS composition, 0.148.0): several cards running through a workflow's stages in parallel, one lane each — a swimlane per agent or worker.

`import { PipelineLanes } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `stages` (required) | `readonly PipelineLaneStage[]` |  | The workflow's stages, in order, as many as it has. |
| `background` | `"dots" \| "none"`: `"none"`, `"dots"` | `"dots"` | `dots` (default): the dotted canvas. |
| `children` (required) | `ReactNode` |  | `PipelineLane`s, one per card in the workflow. |

Also takes the props of: `react`.

### PipelineStage

A stage: its step on the track, its label, and the cards it holds, stacked.

`import { PipelineStage } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  | The stage's id, as `Pipeline current` names it. |
| `label` (required) | `ReactNode` |  | The stage's name, under its step (an h3). |
| `time` | `ReactNode` |  | The time in the stage, on its label's line: how long a done stage took, how long the current one has run ("1 min 46 s"). |
| `minutes` | `number` |  | The time in the stage in minutes: its check or number takes the time's colour (`pipelineTimeTone`). |
| `children` | `ReactNode` |  | The `PipelineCard`s in the stage, the first to arrive first; they stack. |

Also takes the props of: `react`.

## ScrollingText

One line of text that never wraps: cut with an ellipsis at rest, and shown in full by scrolling to its end while the pointer rests on it — or anywhere on the `Card` it is in — or while it holds the keyboard focus.

`import { ScrollingText } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-scrollingtext--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` | Render the single child element instead of a `span` (a button, a link). |

Also takes the props of: `react`.

## Separator

A thin rule between two blocks, or between two controls in a row.

`import { Separator } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-separator--docs)

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-separator`, `react`.

### LabeledSeparator

A horizontal rule with content on it: a centred line of text between two blocks („38 ältere Nachrichten zusammengefasst · 14:32"), or a control that acts on what the rule separates (a ghost `Button` that opens a summary).

`import { LabeledSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## SharingMembers

Everyone holding a role: the owner as a badge, everyone else with a role picker and an actions menu.

`import { SharingMembers } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-sharing--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `labels` | `Partial<SharingMembersLabels>` |  | German defaults. |
| `loading` | `boolean` | `false` |  |
| `roles` (required) | `readonly SharingRole[]` |  | The roles a person can be given (not the owner's). |
| `onRoleChange` (required) | `(member: SharingMember, role: string) => void` |  |  |
| `members` (required) | `readonly SharingMember[]` |  |  |
| `ownerRole` (required) | `string` |  | The role that moves only by a hand-over: its row shows a badge instead of a picker. |
| `roleOf` | `(member: SharingMember) => string` |  | The role a row shows: the stored one, or an unsaved draft of it. |
| `actionsOf` (required) | `(member: SharingMember) => ActionMenuItem[]` |  | What a row's menu offers (hand over ownership, remove). |

Also takes the props of: `react`.

### SharingBulkAdd

Adding people by name: a token field that shows every name as a chip, a CSV import and the role they get.

`import { SharingBulkAdd } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `role` (required) | `string` |  |  |
| `onSubmit` (required) | `() => void` |  | Called on submit, unless a name is still being looked up. |
| `labels` | `Partial<SharingBulkAddLabels>` |  | German defaults. |
| `chips` (required) | `readonly SharingBulkChip[]` |  |  |
| `query` (required) | `string` |  | The text being typed. |
| `onQueryChange` (required) | `(query: string) => void` |  |  |
| `onCommit` (required) | `(names: string[]) => void` |  | Typed text was committed (Enter, Tab, comma, paste): the parts, trimmed. |
| `onRemoveLast` (required) | `() => void` |  |  |
| `onRemoveChip` (required) | `(key: string) => void` |  |  |
| `suggestion` | `SharingBulkSuggestion \| null` |  |  |
| `onSelectSuggestion` | `(suggestion: SharingBulkSuggestion) => void` |  | The suggestion was chosen. |
| `onUploadFile` (required) | `(file: File \| undefined) => void` |  | A CSV or text file of names was chosen. |
| `notice` | `string` |  | Said politely below the field, e.g. names that become pending invites. |
| `errorNotice` | `string` |  | Said as an error below the field, e.g. names that were skipped. |
| `roles` (required) | `readonly SharingRole[]` |  |  |
| `onRoleChange` (required) | `(role: string) => void` |  |  |
| `busy` | `boolean` | `false` | Whether a name is still being looked up: submitting waits. |

Also takes the props of: `react`.

### SharingInviteLinks

A form for a new invite link (a title and the role it grants) and the active links with their use, a copy button and a withdraw action.

`import { SharingInviteLinks } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `onCopy` (required) | `(link: SharingInviteLink) => void` |  |  |
| `labels` | `Partial<SharingInviteLinksLabels>` |  | German defaults. |
| `roles` (required) | `readonly SharingRole[]` |  |  |
| `links` (required) | `readonly SharingInviteLink[]` |  |  |
| `onCreate` (required) | `(role: string, title: string) => Promise<boolean>` |  | Makes a link with the chosen role and title; resolves `true` when it was made (the form is then cleared). |
| `onRevoke` (required) | `(link: SharingInviteLink) => void` |  |  |

Also takes the props of: `react`.

### SharingPending

Names without an account yet, each with its role and a button to withdraw it.

`import { SharingPending } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `labels` | `Partial<SharingPendingLabels>` |  | German defaults. |
| `roles` (required) | `readonly SharingRole[]` |  |  |
| `onRevoke` (required) | `(username: string) => void` |  |  |
| `pending` (required) | `readonly SharingPendingInvite[]` |  |  |

Also takes the props of: `react`.

### SharingRoleSelect

The role picker: one `Select` over the roles a person can be given.

`import { SharingRoleSelect } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `roles` (required) | `readonly SharingRole[]` |  |  |
| `value` (required) | `string` |  |  |
| `onValueChange` (required) | `(role: string) => void` |  |  |
| `label` (required) | `string` |  | The accessible name; the trigger shows only the chosen role. |
| `id` | `string` |  | For a visible `<Label htmlFor>`. |
| `wide` | `boolean` |  | Full width of its column (up to 20rem) instead of the compact row width. |
| `disabled` | `boolean` |  |  |
| `className` | `string` |  |  |

Also takes the props of: `react`.

## Sortable

Drag-to-reorder in groups: sort inside a group, outline the other group, commit on drop.

`import { Sortable } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-sortable--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `Record<string, T[]>` |  | The groups in their order, each with its items in their order. |
| `getItemValue` | `(item: T) => string` |  | An item's id: unique across all groups. |
| `onValueCommit` (required) | `(value: Record<string, T[]>, meta: SortableCommitMeta<T>) => void` |  | A drop changed something: the new `value`, and what happened. |
| `strategy` | `"grid" \| "vertical"` | `"grid"` | `grid` (cards, default) or `vertical` (rows). |
| `disabled` | `boolean` | `false` | No dragging. |
| `lockedGroups` | `readonly string[]` | `NONE` | Groups whose items keep their order (a list sorted by date): items can be carried out of and into them, but are not sorted inside by hand. |
| `sortableGroups` | `readonly string[]` | `NONE` | Groups that are themselves sorted among the groups, by their `SortableGroupHandle`. |
| `placement` | `"start" \| "end"` | `"end"` | Where an item lands in a group when dropped on its free area, not on an item. |
| `outside` | `{ boundsRef: React.RefObject<HTMLElement \| null>; group: string }` |  | An item let go beside `boundsRef` (left or right of it) goes to `group`: dragging a row out of a sidebar returns it to the plain list. |
| `onDragStart` | `() => void` |  | A drag began / ended (dropped or cancelled) — for the consumer's own drag state. |
| `onDragEnd` | `() => void` |  |  |
| `announcements` | `Announcements` |  |  |
| `screenReaderInstructions` | `ScreenReaderInstructions` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

### SortableDropZone

A drop target for a group that has no items yet, shown only while an item is dragged — so an empty group can still be dropped into.

`import { SortableDropZone } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `group` (required) | `string` |  | The group a drop here lands in. |
| `children` (required) | `React.ReactNode` |  |  |

Also takes the props of: `react`.

### SortableGroup

`import { SortableGroup } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  | The group's key in `value`. |
| `items` (required) | `string[]` |  | The items' ids, in the order they are rendered. |
| `asChild` | `boolean` |  | Render onto the child element (a `Grid`, a `SidebarSection`) instead of a `<div>`. |
| `unstyled` | `boolean` |  | The group brings its own look for `data-drop-target` / `data-dragging`: the default dashed outline is left off. |

Also takes the props of: `react`.

### SortableGroupHandle

The part of a sortable group it is dragged by (its heading), with mouse or touch.

`import { SortableGroupHandle } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

### SortableItem

One item: the whole element is the mouse and touch handle.

`import { SortableItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  | The item's id (`getItemValue`): unique across all groups, and not starting with `group:`. |
| `asChild` | `boolean` |  | Render onto the child element (a `SidebarCard`) instead of a wrapping `<div>`. |

Also takes the props of: `react`.

### SortableItemHandle

The grip of a sortable item: its keyboard handle.

`import { SortableItemHandle } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` | `"icon"` |  |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"ghost"` | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `label` (required) | `string` |  | Accessible name ("Verschieben: Biochemie"). |
| `vertical` | `boolean` | `false` | A vertical grip (beside a list row) instead of the horizontal one (over a card). |

Also takes the props of: `react`.

### SortableOverlay

The carried item, in a layer of its own on `<body>`: lifted — a little larger, with a shadow — and flown to its place on drop (dropped in place with reduced motion).

`import { SortableOverlay } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `(params: { value: string }) => React.ReactNode` |  | The carried item, by its id. |
| `lift` | `"card" \| "row"`: `"row"`, `"card"` | `"card"` | How much the carried copy is lifted: a card more than a full-width row. |
| `className` | `string` |  |  |

## StatCard

A figure of a dashboard's stats row (`DashboardLayout stats`, 0.149.0): a label over a large value, an optional line under it, an icon tile at the end in a status tone.

`import { StatCard } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-data-display-statcard--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `React.ReactNode` |  | What the figure counts ("Runs today"), small, over it. |
| `value` (required) | `React.ReactNode` |  | The figure itself, large (`text-stat-lg`). |
| `sub` | `React.ReactNode` |  | A line under the figure: a trend `Badge`, a short note. |
| `icon` | `React.ReactNode` |  | An icon at the end, in a tile (`IconTile size="xl"`). |
| `tone` | `StatCardTone`: `"neutral"`, `"success"`, `"warning"`, `"error"`, `"caution"` | `"neutral"` | The status, in the icon's tile only — the card keeps its own surface (no fill in the tone). |
| `disabled` | `boolean` |  | A clickable card that can't be pressed now (also passed on by a disabled Radix trigger). |

Also takes the props of: `react`.
