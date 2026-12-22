<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Actions

Props declared in the design system; see [the index](../components.md).

## ActionMenu

The ⋮ overflow menu of a card or list row: a ghost icon trigger and a dropdown of labelled actions.

`import { ActionMenu } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-actions-actionmenu--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `actions` (required) | `ActionMenuItem[]` |  |  |
| `label` (required) | `string` |  | Accessible name of the ⋮ trigger. |
| `triggerClassName` | `string` |  | Classes for the trigger button (size, shape). |
| `variant` | `ButtonProps["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` |  | The trigger's Button variant; `ghost` by default. |
| `align` | `"start" \| "center" \| "end"`: `"center"`, `"start"`, `"end"` |  |  |

## Button

The system's button — a `<button>` with the variants from `buttonVariants`, and via `asChild` also a link.

`import { Button } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-actions-button--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` |  | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `asChild` | `boolean` | `false` | Render the single child with the button's look. |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` |  |  |

Also takes the props of: `react`.

## ButtonGroup

Joins buttons into one bar: inner corners squared, inner borders shared.

`import { ButtonGroup } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-actions-buttongroup--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` |  |

Also takes the props of: `react`.

### ButtonGroupSeparator

`import { ButtonGroupSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-separator`, `react`.

### ButtonGroupText

`import { ButtonGroupText } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |

Also takes the props of: `react`.

## ContextMenu

A menu of actions for the thing under the pointer: it opens on right-click (and the context-menu key) on desktop and on a long-press (~700 ms) on touch — the mobile entry point to a message's actions.

`import { ContextMenu } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-actions-contextmenu--docs)

Also takes the props of: `@radix-ui/react-context-menu`.

### ContextMenuCheckboxItem

`import { ContextMenuCheckboxItem } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### ContextMenuContent

`import { ContextMenuContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### ContextMenuGroup

`import { ContextMenuGroup } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### ContextMenuItem

`import { ContextMenuItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `inset` | `boolean` |  |  |
| `variant` | `"default" \| "destructive"` | `"default"` |  |

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### ContextMenuLabel

`import { ContextMenuLabel } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `inset` | `boolean` |  |  |

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### ContextMenuPortal

`import { ContextMenuPortal } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`.

### ContextMenuRadioGroup

`import { ContextMenuRadioGroup } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### ContextMenuRadioItem

`import { ContextMenuRadioItem } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### ContextMenuSeparator

`import { ContextMenuSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### ContextMenuShortcut

`import { ContextMenuShortcut } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### ContextMenuSub

`import { ContextMenuSub } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-context-menu`.

### ContextMenuSubContent

`import { ContextMenuSubContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### ContextMenuSubTrigger

`import { ContextMenuSubTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `inset` | `boolean` |  |  |

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### ContextMenuTrigger

`import { ContextMenuTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-context-menu`, `@radix-ui/react-primitive`, `react`.

## CopyButton

Copies a text to the clipboard.

`import { CopyButton } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-actions-copybutton--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `text` (required) | `string \| undefined` |  | The text to copy. |
| `whenEmpty` | `"disable" \| "confirm"` | `"disable"` | Without a text: `disable` turns the button off, `confirm` keeps it usable. |
| `labels` | `Partial<CopyButtonLabels>` |  | German defaults „Kopieren“ / „Kopiert!“. |
| `confirmDuration` | `number` | `1500` | How long the confirmation stays, in milliseconds. |
| `onCopied` | `(text: string) => void` |  | Called with the text once it is on the clipboard (`onCopy` stays the DOM's copy-event handler). |
| `onCopyError` | `() => void` |  | Called when the text could not be written (the app says so, e.g. with a toast). |
| `size` | `"icon" \| "sm" \| "default" \| "lg" \| "field" \| "control" \| "toolbar" \| "icon-sm"` |  |  |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` |  | The look, and with it the weight: one `default` per area, and a delete is always red. |

Also takes the props of: `react`.

## DropdownMenu

A menu of actions that opens from a button: the user menu, a row's „more" menu, a sort menu.

`import { DropdownMenu } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-actions-dropdownmenu--docs)

Also takes the props of: `@radix-ui/react-dropdown-menu`.

### DropdownMenuContent

`import { DropdownMenuContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### DropdownMenuGroup

`import { DropdownMenuGroup } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### DropdownMenuItem

`import { DropdownMenuItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"default" \| "destructive"` |  |  |
| `selected` | `boolean` |  |  |

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### DropdownMenuLabel

`import { DropdownMenuLabel } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### DropdownMenuPortal

`import { DropdownMenuPortal } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`.

### DropdownMenuRadioGroup

`import { DropdownMenuRadioGroup } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### DropdownMenuRadioItem

One option of a `DropdownMenuRadioGroup`.

`import { DropdownMenuRadioItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `indicator` | `"dot" \| "check"` | `"dot"` | The chosen row's mark at the end: `dot` (default) or `check`. |

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### DropdownMenuSeparator

`import { DropdownMenuSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### DropdownMenuSub

`import { DropdownMenuSub } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-dropdown-menu`.

### DropdownMenuSubContent

`import { DropdownMenuSubContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### DropdownMenuSubTrigger

A row that opens a nested menu; renders its own trailing chevron.

`import { DropdownMenuSubTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-menu`, `@radix-ui/react-primitive`, `react`.

### DropdownMenuTrigger

`import { DropdownMenuTrigger } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

## InlineConfirm

A small action that asks once, in its own place: the icon button turns into a pair — ✕ to cancel, ✓ to confirm — framed together, where it stood.

`import { InlineConfirm } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-actions-inlineconfirm--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | The action's name: the trigger's accessible name and tooltip („Beispiel löschen"). |
| `icon` (required) | `React.ReactNode` |  | The trigger's icon (a trash can). |
| `onConfirm` (required) | `() => void` |  | Runs on the second step, the ✓. |
| `confirmLabel` | `string` | `"Bestätigen"` | Name of the ✓. |
| `cancelLabel` | `string` | `"Abbrechen"` | Name of the ✕. |
| `variant` | `"ghost-destructive" \| "destructive-outline" \| "destructive"`: `"destructive"`, `"destructive-outline"`, `"ghost-destructive"` | `"ghost-destructive"` | The trigger's look, always one of the delete variants (rule ACT-01). |
| `className` | `string` |  |  |

## MenuItem

Row inside a dropdown/popover menu or listbox.

`import { MenuItem } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-actions-menuitem--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` | `false` |  |
| `variant` | `"default" \| "destructive"` |  |  |
| `selected` | `boolean` |  |  |
| `highlighted` | `boolean` |  |  |

Also takes the props of: `react`.
