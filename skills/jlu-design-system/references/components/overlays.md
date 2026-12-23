<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Overlays

Props declared in the design system; see [the index](../components.md).

## AlertDialog

A modal that interrupts and needs an answer — shadcn/ui `alert-dialog` (Radix AlertDialog, `role="alertdialog"`).

`import { AlertDialog } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-alertdialog--docs)

Also takes the props of: `@radix-ui/react-dialog`.

### AlertDialogAction

`import { AlertDialogAction } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` | `"default"` |  |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"default"` | The look, and with it the weight: one `default` per area, and a delete is always red. |

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### AlertDialogCancel

`import { AlertDialogCancel } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` | `"default"` |  |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"outline"` | The look, and with it the weight: one `default` per area, and a delete is always red. |

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### AlertDialogContent

`import { AlertDialogContent } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `"default" \| "sm"`: `"sm"`, `"default"` | `"default"` |  |

Also takes the props of: `@radix-ui/react-dialog`, `@radix-ui/react-dismissable-layer`, `@radix-ui/react-primitive`, `react`.

### AlertDialogDescription

`import { AlertDialogDescription } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### AlertDialogFooter

`import { AlertDialogFooter } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### AlertDialogHeader

`import { AlertDialogHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### AlertDialogMedia

`import { AlertDialogMedia } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### AlertDialogOverlay

`import { AlertDialogOverlay } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-dialog`, `@radix-ui/react-primitive`, `react`.

### AlertDialogPortal

`import { AlertDialogPortal } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-dialog`.

### AlertDialogTitle

`import { AlertDialogTitle } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### AlertDialogTrigger

`import { AlertDialogTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

## BottomSheet

A sheet from the bottom edge that is as tall as its content, and no taller than half the screen — the height a phone's own half-height sheets have.

`import { BottomSheet } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-bottomsheet--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `open` (required) | `boolean` |  | Shown (`true`) or not. |
| `onOpenChange` (required) | `(open: boolean) => void` |  | The sheet was swiped away, or closed by the scrim or Esc; carries the REQUESTED state. |
| `label` (required) | `string` |  | Accessible name of the sheet's dialog. |
| `header` | `React.ReactNode` |  | A fixed row above the scrolling content: title, a close button. |
| `footer` | `React.ReactNode` |  | A fixed row below the scrolling content. |
| `children` | `React.ReactNode` |  | The scrolling content. |

Also takes the props of: `@base-ui/react`, `react`.

## Dialog

Accessible modal dialog built on Radix.

`import { Dialog } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-dialog--docs)

Also takes the props of: `@radix-ui/react-dialog`.

### DialogBody

The part of a `scrollable="body"` dialog that scrolls, between the header and the footer, which stay in view.

`import { DialogBody } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### DialogClose

`import { DialogClose } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### DialogContent

`import { DialogContent } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `closeLabel` | `string` | `"Schließen"` | Accessible name of the built-in close ("X") button. |
| `showClose` | `boolean` |  | Render the built-in close ("X") button. |
| `size` | `"lg" \| "palette" \| "reading" \| "md" \| "xl"` |  |  |
| `scrollable` | `boolean \| "body"`: `false`, `true`, `"body"` |  |  |

Also takes the props of: `@radix-ui/react-dialog`, `@radix-ui/react-dismissable-layer`, `@radix-ui/react-primitive`, `react`.

### DialogDescription

`import { DialogDescription } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### DialogEyebrow

A label on the close button's line, top left — a status `Badge` naming what the dialog is about ("Einladung", "Link zurückgezogen").

`import { DialogEyebrow } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### DialogFooter

The dialog's actions: Abbrechen (`outline`) first, the primary action last; a confirm step that deletes uses `variant="destructive"`.

`import { DialogFooter } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `layout` | `"fill" \| "end"` | `"end"` |  |

Also takes the props of: `react`.

### DialogHeader

`import { DialogHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### DialogOverlay

`import { DialogOverlay } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-dialog`, `@radix-ui/react-primitive`, `react`.

### DialogPager

Previous / next through a series in one dialog (release notes, search results), with the position between the buttons.

`import { DialogPager } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `position` (required) | `React.ReactNode` |  | Where the shown item is, e.g. "3 von 12". |
| `previousLabel` (required) | `string` |  | Names of the two buttons. |
| `nextLabel` (required) | `string` |  |  |
| `onPrevious` | `() => void` |  | Leave out at the first / last item: the button is then disabled. |
| `onNext` | `() => void` |  |  |

Also takes the props of: `react`.

### DialogPaletteHints

Key hints under a `size="palette"` dialog's field when the field is not a combobox (a second mode, e.g. a chat composer the palette switches to): end-aligned on the 24px edge a `ComboboxFooter`'s hints use, 12px under the field.

`import { DialogPaletteHints } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `hints` (required) | `KbdHint[]` |  |  |

Also takes the props of: `react`.

### DialogPortal

`import { DialogPortal } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-dialog`.

### DialogTitle

The dialog's accessible name — always there.

`import { DialogTitle } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### DialogToolbar

The row under a dialog's header that acts on what the dialog shows — a synced source, a document, a record: „Synchronisieren" at the start, facts about it in the middle, icon actions at the end.

`import { DialogToolbar } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `actions` | `React.ReactNode` |  | Start: what can be done with the thing the dialog shows ("Sync now"), as buttons with a label. |
| `children` | `React.ReactNode` |  | Facts about it ("Last synced …", "Next …"), one per child; a hairline separates them, and they wrap among themselves. |
| `iconActions` | `React.ReactNode` |  | End: icon actions (rename) and the window's own controls (enlarge); the last one ends under the close button. |

Also takes the props of: `react`.

### DialogTrigger

`import { DialogTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

## Drawer

A panel that slides in from a screen edge and is dismissed by swiping it back.

`import { Drawer } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-drawer--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `direction` | `DrawerDirection`: `"top"`, `"right"`, `"bottom"`, `"left"` | `"bottom"` | The edge the drawer comes from. |
| `children` | `React.ReactNode` |  |  |

Also takes the props of: `@base-ui/react`.

### DrawerBody

The drawer's scrolling body.

`import { DrawerBody } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### DrawerClose

`import { DrawerClose } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  |  |
| `children` | `React.ReactNode` |  |  |

Also takes the props of: `@base-ui/react`, `react`.

### DrawerContent

`import { DrawerContent } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### DrawerDescription

`import { DrawerDescription } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### DrawerFooter

`import { DrawerFooter } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### DrawerHeader

`import { DrawerHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### DrawerOverlay

`import { DrawerOverlay } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### DrawerPortal

`import { DrawerPortal } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### DrawerTitle

`import { DrawerTitle } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### DrawerTrigger

`import { DrawerTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  |  |
| `children` | `React.ReactNode` |  |  |

Also takes the props of: `@base-ui/react`, `react`.

## FloatingToolbar

A small toolbar floating over something on the page (a clicked sentence, a selected word).

`import { FloatingToolbar } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-floatingtoolbar--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `open` (required) | `boolean` |  |  |
| `onOpenChange` (required) | `(open: boolean) => void` |  |  |
| `anchor` (required) | `FloatingToolbarAnchor \| null` |  | What the toolbar hangs on: an element, or a virtual one (a text range, a clicked word, a point). |
| `label` (required) | `string` |  | The toolbar's accessible name. |
| `side` | `"top" \| "bottom"` | `"top"` | Where it opens first; it flips to the other side when there is no room. |
| `align` | `"start" \| "center" \| "end"`: `"center"`, `"start"`, `"end"` | `"start"` |  |
| `container` | `HTMLElement \| null` |  | Where it is rendered. |
| `autoFocus` | `boolean` | `false` | Whether focus moves into the toolbar when it opens. |
| `className` | `string` |  |  |
| `children` (required) | `React.ReactNode` |  |  |

Also takes the props of: `react`.

### FloatingToolbarSeparator

A vertical hairline between groups of actions.

`import { FloatingToolbarSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-separator`, `react`.

## HoverCard

A card that opens while the pointer rests on its trigger — for a short explanation the reader may want and may skip.

`import { HoverCard } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-hovercard--docs)

Also takes the props of: `@radix-ui/react-hover-card`.

### HoverCardContent

`import { HoverCardContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-hover-card`, `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### HoverCardTrigger

`import { HoverCardTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

## HoverPreview

A preview card for one trigger: it opens when the pointer rests on the trigger (or keyboard focus stays on it), never while the pointer is only passing over.

`import { HoverPreview } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-hoverpreview--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `content` (required) | `React.ReactNode` |  | The preview: usually a `FilePreview`. |
| `children` (required) | `React.ReactElement<TriggerProps>` |  | The trigger. |
| `side` | `Side`: `"top"`, `"right"`, `"bottom"`, `"left"` |  | Where the card opens for this item; default: the group's. |
| `align` | `Align`: `"center"`, `"start"`, `"end"` |  |  |
| `className` | `string` |  | Classes for the card while it shows this item. |
| `disabled` | `boolean` |  | No preview; the trigger renders untouched. |

### HoverPreviewGroup

The previews of a list, a rail or a row of chips, as one calm surface.

`import { HoverPreviewGroup } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` (required) | `React.ReactNode` |  |  |
| `restDelay` | `number` | `400` | How long the pointer has to rest on an item before its preview opens, in ms. |
| `warmDuration` | `number` | `300` | How long the group stays warm after its preview closed, in ms: an item entered within it shows its preview at once. |
| `closeDelay` | `number` | `100` | Grace period for the pointer to reach the next item or the card, in ms. |
| `side` | `Side`: `"top"`, `"right"`, `"bottom"`, `"left"` | `"top"` | Where the card opens; an item's own `side` wins. |
| `align` | `Align`: `"center"`, `"start"`, `"end"` | `"start"` | Default `start`. |
| `sideOffset` | `number` | `4` |  |
| `className` | `string` |  | Classes for the card; an item's own `className` is added on top. |

## InfoHint

An info icon beside a title or a label, with an explanation that would be too loud as a box of its own.

`import { InfoHint } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-infohint--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | The button's accessible name, e.g. „Mehr zum Kontext“. |
| `children` (required) | `React.ReactNode` |  | The explanation: plain text, no links or buttons. |
| `side` | `TooltipContentProps["side"]`: `"top"`, `"right"`, `"bottom"`, `"left"` |  |  |
| `align` | `TooltipContentProps["align"]`: `"center"`, `"start"`, `"end"` |  |  |

Also takes the props of: `react`.

## Popover

A small panel anchored to its trigger, for what is not a list of actions: a filter panel, a picker, a short form.

`import { Popover } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-popover--docs)

Also takes the props of: `@radix-ui/react-popover`.

### PopoverAction

The header's actions (icon buttons), at its end.

`import { PopoverAction } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PopoverAnchor

`import { PopoverAnchor } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### PopoverBody

The panel's content between header and footer.

`import { PopoverBody } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PopoverClose

`import { PopoverClose } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### PopoverContent

`import { PopoverContent } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `padding` | `"default" \| "none"` | `"default"` | `default`: the panel pads its content. |
| `size` | `"default" \| "md" \| "lg"`: `"default"`, `"lg"`, `"md"` | `"default"` | `default` 18rem, `md` 20rem (a compact summary), `lg` 24rem (an inbox list). |

Also takes the props of: `@radix-ui/react-dismissable-layer`, `@radix-ui/react-popover`, `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### PopoverDescription

`import { PopoverDescription } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PopoverFooter

The panel's closing actions — a "show all" link, a confirm button.

`import { PopoverFooter } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PopoverHeader

`import { PopoverHeader } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PopoverTitle

`import { PopoverTitle } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### PopoverTrigger

`import { PopoverTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

## SettingsDialog

The settings window: a left column with search and one row per section, the chosen section on the right under its title, and the close button in the top-right corner like every Dialog.

`import { SettingsDialog } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-settingsdialog--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `open` (required) | `boolean` |  |  |
| `onOpenChange` (required) | `(open: boolean) => void` |  |  |
| `sections` (required) | `SettingsSection[]` |  |  |
| `value` | `string` |  | Controlled section; omit for uncontrolled (starts on the first). |
| `onValueChange` | `(value: string) => void` |  |  |
| `title` | `string` | `"Einstellungen"` | Accessible name of the dialog. |
| `closeLabel` | `string` | `"Schließen"` |  |
| `backLabels` | `Partial<BreadcrumbBackLabels>` |  | Localised navigation and back labels for the phone breadcrumb. |
| `searchPlaceholder` | `string` | `"Einstellungen suchen"` |  |
| `emptyLabel` | `string` | `"Keine Treffer"` | Shown when the search matches no section. |
| `size` | `"default" \| "xl"` | `"default"` | `default`: a fixed 900×640 window for quick preferences that apply as they change. |
| `fitTo` | `React.RefObject<HTMLElement \| null>` |  | With `size="xl"`: the element whose box the dialog covers from `sm` — typically the page's content area, so the dialog spans exactly that region while the overlay still dims and disables the whole page. |
| `footer` | `React.ReactNode` |  | Actions under the section pane, outside its scroll — for settings that are saved explicitly (status on the left, Abbrechen/Speichern on the right). |
| `maximizable` | `boolean` | `false` | Shows a maximize toggle next to the close button: maximized, the dialog fills the window (1rem inside it from `sm`, full screen below), whatever `size` and `fitTo` say. |
| `maximized` | `boolean` |  | Controlled maximized state; omit for uncontrolled (starts restored). |
| `onMaximizedChange` | `(maximized: boolean) => void` |  |  |
| `maximizeLabel` | `string` | `"Maximieren"` |  |
| `restoreLabel` | `string` | `"Wiederherstellen"` |  |

### SettingsRow

One line of a settings section: label (+ description) left, control right, a rule below.

`import { SettingsRow } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `React.ReactNode` |  |  |
| `description` | `React.ReactNode` |  |  |
| `control` | `React.ReactNode` |  | The control on the right (Select, Switch, Button) — or a read-only value. |
| `labelId` | `string` |  | Id for the label, so the control can point `aria-labelledby` at it. |

Also takes the props of: `react`.

## TitleTooltips

Catch-all for native `title` tooltips: mount once near the app root and every element carrying a `title` attribute shows the design system's tooltip instead of the browser's — including titles added later, in third-party markup or inside portals.

`import { TitleTooltips } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-titletooltips--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `delayDuration` | `number` | `0` | Hover delay before the tooltip opens, in ms. |

## Tooltip

A short hint for a control that already has its accessible name.

`import { Tooltip } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-overlays-tooltip--docs)

Also takes the props of: `@radix-ui/react-tooltip`.

### TooltipContent

`import { TooltipContent } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `container` | `HTMLElement \| null` |  | Where the tooltip is portalled. |
| `tone` | `"primary" \| "dark"` | `"primary"` | `primary` (default), or `dark`: a neutral surface that is dark in both themes, for a longer explanation (`InfoHint`). |

Also takes the props of: `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `@radix-ui/react-tooltip`, `react`.

### TooltipProvider

`import { TooltipProvider } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-tooltip`.

### TooltipTrigger

`data-slot` lets `TitleTooltips` skip titles inside an explicit trigger.

`import { TooltipTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.
