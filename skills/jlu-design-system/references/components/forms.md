<!-- Generated from the source by `node scripts/manifest.mjs`. Do not edit. -->

# Forms

Props declared in the design system; see [the index](../components.md).

## Checkbox

A checkbox, with a third state for a group that is only partly checked.

`import { Checkbox } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-checkbox--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `locked` | `boolean` | `false` | A value that is shown but cannot be changed here — fixed by something else (a role, a policy). |
| `tone` | `CheckboxTone`: `"default"`, `"destructive"` | `"default"` | `destructive` ticks in the error colour: the box marks something for removal (a delete selection), not a choice to keep. |

Also takes the props of: `@radix-ui/react-checkbox`, `@radix-ui/react-primitive`, `react`.

## ColorField

A colour as a pill: a round swatch and the hex value.

`import { ColorField } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-colorfield--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `string` |  | `#RRGGBB`. |
| `onChange` (required) | `(value: string) => void` |  | Called with `#RRGGBB` (upper case) — never with an incomplete value. |
| `label` (required) | `string` |  | Names the field (the trigger carries it, with the current value). |
| `disabled` | `boolean` | `false` |  |
| `presets` | `readonly string[]` | `COLOR_PRESETS` | The colours offered as a grid, `#RRGGBB`. |
| `labels` | `Partial<ColorFieldLabels>` |  |  |

Also takes the props of: `react`.

## Combobox

A text field with a filterable, grouped listbox anchored under it: the WAI-ARIA APG combobox pattern ("list autocomplete").

`import { Combobox } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-combobox--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open state of the list. |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | Called whenever the combobox asks to open or close the list. |
| `size` | `"default" \| "palette"` | `"default"` | `palette`: the search palette of a dialog (⌘K) — the one-line chat composer's field, a larger panel radius and more room around groups, rows and footer; group headings a step quieter than the rows. |

Also takes the props of: `cmdk`, `react`.

### ComboboxContent

The open list and the panel it shares with the field — portalled (an `overflow` ancestor such as the app bar cannot clip it) and `z-50`.

`import { ComboboxContent } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `"default" \| "md" \| "lg"`: `"default"`, `"lg"`, `"md"` |  | `default` 18rem, `md` 20rem (a compact summary), `lg` 24rem (an inbox list). |
| `padding` | `"default" \| "none"` |  | `default`: the panel pads its content. |

Also takes the props of: `@radix-ui/react-dismissable-layer`, `@radix-ui/react-popover`, `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `react`.

### ComboboxEmpty

Shown when no option is rendered (client mode: nothing matches; server mode: nothing was returned).

`import { ComboboxEmpty } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### ComboboxFooter

The palette's footer row: the context on the left, three key hints on the right (`↵` open, `↑` `↓` navigate, `esc` close, each a `Kbd`).

`import { ComboboxFooter } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` | `React.ReactNode` |  | The context at the leading edge — what the list searches, e.g. the scope and „Alle Seiten". |
| `labels` | `Partial<ComboboxFooterLabels>` |  | The words next to the three key hints. |
| `hints` | `ComboboxFooterHint[]` |  | Replaces the three default hints with your own, in order — e.g. a `Tab` hint for a second mode of the palette. |

Also takes the props of: `react`.

### ComboboxGroup

A titled group of options.

`import { ComboboxGroup } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### ComboboxInput

The field: the design system's `Input` (same `fieldVariants` look, same `leadingIcon` slot, so a combobox search field is pixel-identical to a plain search `Input`), carrying cmdk's combobox semantics.

`import { ComboboxInput } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `onDismiss` | `() => void` |  | A close button (×) at the field's end, e.g. to close the search palette the field is in. |
| `dismissLabel` | `string` | `"Schließen"` | The close button's accessible name and tooltip. |
| `defaultValue` | `string` |  | Initial text when uncontrolled. |
| `value` | `string` |  | Controlled text of the field. |
| `variant` | `"title" \| "default" \| "inline" \| "editable"` |  |  |
| `onValueChange` | `(value: string) => void` |  | Called with the new text on every edit. |
| `leadingIcon` | `React.ReactNode` |  | Decorative icon inside the field, leading edge (e.g. `<Search />`). |
| `shortcutHint` | `React.ReactNode` |  | Keyboard-shortcut hint inside the field, trailing edge (e.g. a `KbdGroup` with ⌘ K). |

Also takes the props of: `react`.

### ComboboxItem

One option (`role="option"`, `aria-selected` on the highlighted one — cmdk).

`import { ComboboxItem } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `description` | `React.ReactNode` |  | Muted secondary text next to the label (a command palette's description: "gestern", a path, a topic name). |
| `shortcutHint` | `React.ReactNode` |  | Keyboard-shortcut hint at the row's trailing edge — a `Kbd` or a `KbdGroup`. |

Also takes the props of: `cmdk`, `react`.

### ComboboxItemLabel

A two-line option label — name on top, a muted line under it — after the row's icon in a `ComboboxItem`.

`import { ComboboxItemLabel } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `title` (required) | `React.ReactNode` |  | The option's name, one truncated line. |
| `description` | `React.ReactNode` |  | One muted, smaller line under it (a topic, a snippet); omitted when empty. |

Also takes the props of: `react`.

### ComboboxList

The `role="listbox"` (cmdk).

`import { ComboboxList } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | `string` | `"Vorschläge"` | Accessible name of the listbox. |

Also takes the props of: `cmdk`, `react`.

### ComboboxLoading

Server mode's in-flight state (cmdk's `role="progressbar"`, with a spinner).

`import { ComboboxLoading } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | `string` | `"Wird geladen …"` | Accessible name of the progress indicator. |

Also takes the props of: `cmdk`, `react`.

### ComboboxSeparator

A rule between groups.

`import { ComboboxSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `cmdk`, `react`.

### ComboboxStatus

A message in the list's place that is not „nothing matches": the search failed, was rate-limited, or found nothing while an option is still shown (a „search everywhere" row) so `ComboboxEmpty` cannot say it.

`import { ComboboxStatus } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## Editable

Edit a short text in place (imported from the Dice UI registry).

`import { Editable } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-editable--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `id` | `string` |  |  |
| `defaultValue` | `string` |  |  |
| `value` | `string` |  |  |
| `onValueChange` | `(value: string) => void` |  |  |
| `defaultEditing` | `boolean` |  |  |
| `editing` | `boolean` |  |  |
| `onEditingChange` | `(editing: boolean) => void` |  |  |
| `onCancel` | `() => void` |  |  |
| `onEdit` | `() => void` |  |  |
| `onSubmit` | `(value: string) => void` |  |  |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` |  |  |
| `onEnterKeyDown` | `(event: KeyboardEvent) => void` |  |  |
| `dir` | `Direction`: `"ltr"`, `"rtl"` |  |  |
| `maxLength` | `number` |  |  |
| `name` | `string` |  |  |
| `placeholder` | `string` |  |  |
| `triggerMode` | `EditableContextValue["triggerMode"]`: `"click"`, `"dblclick"`, `"focus"` |  |  |
| `autosize` | `boolean` |  |  |
| `disabled` | `boolean` |  |  |
| `readOnly` | `boolean` |  |  |
| `required` | `boolean` |  |  |
| `invalid` | `boolean` |  |  |

Also takes the props of: `@base-ui/react`, `react`.

### EditableArea

`import { EditableArea } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### EditableCancel

`import { EditableCancel } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### EditableInput

`import { EditableInput } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `maxLength` | `number` |  |  |

Also takes the props of: `@base-ui/react`, `react`.

### EditableLabel

`import { EditableLabel } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### EditablePreview

`import { EditablePreview } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### EditableSubmit

`import { EditableSubmit } from "@ki4jlu/design-system";`

Also takes the props of: `@base-ui/react`, `react`.

### EditableToolbar

`import { EditableToolbar } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` |  |  |

Also takes the props of: `@base-ui/react`, `react`.

### EditableTrigger

`import { EditableTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `forceMount` | `boolean` |  |  |

Also takes the props of: `@base-ui/react`, `react`.

## FormItem

One field of a form: its label, the control, a description and the error message, tied together for assistive technology (`htmlFor`, `aria-invalid`, `aria-describedby`).

`import { FormItem } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-form--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `error` | `string` |  |  |

Also takes the props of: `react`.

### FormControl

Injects id + aria-* onto its single child control (e.g. <Input>).

`import { FormControl } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### FormDescription

`import { FormDescription } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### FormLabel

`import { FormLabel } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### FormMessage

`import { FormMessage } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## Input

The single-line text field.

`import { Input } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-input--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"title" \| "default" \| "inline" \| "editable"` |  |  |
| `leadingIcon` | `React.ReactNode` |  | Decorative icon inside the field, leading edge (e.g. `<Search />`). |
| `shortcutHint` | `React.ReactNode` |  | Keyboard-shortcut hint inside the field, trailing edge (e.g. a `KbdGroup` with ⌘ K). |

Also takes the props of: `react`.

## InputGroup

`size="sm"`: a small field in a dense editor (ki-chat's „Start: 02:20"), 28px high on the field surface without the card shadow, the control radius; its label (`InputGroupAddon`) small and semibold, the value small, bold and centred in the room the label leaves.

`import { InputGroup } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-inputgroup--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `size` | `"default" \| "sm"`: `"sm"`, `"default"` | `"default"` |  |

Also takes the props of: `react`.

### InputGroupAddon

`import { InputGroupAddon } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `align` | `"inline-start" \| "inline-end" \| "block-start" \| "block-end"` | `"inline-start"` |  |

Also takes the props of: `react`.

### InputGroupButton

`import { InputGroupButton } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `asChild` | `boolean` |  | Render the single child with the button's look. |
| `variant` | `VariantProps<typeof buttonVariants>["variant"]`: `"default"`, `"secondary"`, `"outline"`, `"tonal"`, `"ghost"`, `"ghost-primary"`, `"destructive"`, `"destructive-outline"`, `"success-outline"`, `"primary-outline"`, `"ghost-destructive"`, `"destructive-tonal"`, `"dashed"`, `"chip"`, `"bare"`, `"link"` | `"ghost"` | The look, and with it the weight: one `default` per area, and a delete is always red. |
| `size` | `"pill" \| "xs" \| "sm" \| "icon-sm" \| "icon-xs"` | `"xs"` |  |

Also takes the props of: `react`.

### InputGroupInput

`import { InputGroupInput } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### InputGroupText

`import { InputGroupText } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

### InputGroupTextarea

`import { InputGroupTextarea } from "@ki4jlu/design-system";`

Also takes the props of: `react`.

## Label

Shared form label.

`import { Label } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-label--docs)

Also takes the props of: `@radix-ui/react-primitive`, `react`.

## MarkdownField

A field you write markdown in and see formatted while you do: no frame, no toolbar, no count.

`import { MarkdownField } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-markdownfield--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `autoFocus` | `boolean` |  |  |
| `onChange` | `(markdown: string) => void` |  | The whole document as markdown, after every edit. |
| `onKeyDown` | `(event: KeyboardEvent) => boolean \| void` |  | Called for a key press in the field, before the editor handles it; `true` stops the editor. |
| `size` | `"default" \| "lg"` |  |  |
| `value` | `string` | `""` | Initial content, as markdown. |
| `placeholder` | `string` |  |  |
| `readOnly` | `boolean` | `false` |  |

Also takes the props of: `react`.

## NotchedInput

A one-line field whose label sits in a gap of its top border, in small capitals („STIMME 1“) — for a row of named values where a label above each field would double the row's height (the voices of a transcript).

`import { NotchedInput } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-notchedinput--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `className` | `string` |  | Classes for the outer box (width, margin); the rest of the props go to the `<input>`. |
| `label` (required) | `React.ReactNode` |  | The field's name, set in small capitals into a gap of its top border. |

Also takes the props of: `react`.

## OutputField

A read-only field for a computed result (a translation, a generated summary): an `<output>` framed like the `Textarea` it answers.

`import { OutputField } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-outputfield--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"title" \| "default" \| "inline" \| "editable"` |  |  |
| `pending` | `boolean` |  | A result is on its way: sets `aria-busy`. |

Also takes the props of: `react`.

## PanelSection

One titled block of a settings window: title row (+ `aside`), a muted hint, then the content.

`import { PanelSection } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-panelsection--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `title` (required) | `React.ReactNode` |  |  |
| `aside` | `React.ReactNode` |  | Right side of the title row: a counter, or an action button. |
| `hint` | `React.ReactNode` |  |  |
| `grow` | `boolean` |  | Take the remaining height (e.g. a growing editor). |
| `titleId` | `string` |  |  |

Also takes the props of: `react`.

## RichTextEditor

A document editor with a toolbar that reads and writes markdown.

`import { RichTextEditor } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-richtexteditor--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` | `string` |  | Initial content, as markdown. |
| `onChange` | `(markdown: string) => void` |  | The whole document as markdown, after every edit. |
| `placeholder` | `string` |  |  |
| `aria-label` | `string` |  | Accessible name of the editing area. |
| `aria-invalid` | `boolean` |  | Marks the content invalid: red frame (or, when `bare`, a red placeholder). |
| `aria-describedby` | `string` |  | Id(s) of the element(s) describing the field, e.g. its error message. |
| `autoFocus` | `boolean` |  |  |
| `labels` | `Partial<RichTextEditorLabels>` |  | Overrides for the German default labels. |
| `format` | `"markdown" \| "text"`: `"text"`, `"markdown"` |  | `markdown` (default) or `text`: plain text, shown literally, reported as text. |
| `readOnly` | `boolean` |  | View only: no formatting controls, the document is not editable. |
| `toolbarEnd` | `React.ReactNode` |  | Extra controls at the end of the toolbar, before fullscreen (like `PdfViewer`). |
| `toolbarStart` | `React.ReactNode` |  | Leads the toolbar, pinned before the formatting controls (e.g. a preview's `PreviewBackLink`). |
| `count` | `"toolbar" \| "none"` |  | Where the word / character count goes: `toolbar` (default) shows it in the toolbar; `none` leaves it to the caller (e.g. a dialog footer), who reads it through `onCountChange`. |
| `onCountChange` | `(count: { words: number; characters: number }) => void` |  | Called with the current word and character count whenever it changes. |
| `bare` | `boolean` |  | No border or radius of its own — the container frames it (a dialog). |
| `plain` | `boolean` |  | No grey canvas around the page: the document fills the editor edge to edge on the page colour (a preview window). |
| `className` | `string` |  |  |

## SegmentedControl

Single-select segment row (e.g. the Tag/Woche/Monat chart-range switch, or an icon-only card/list view toggle).

`import { SegmentedControl } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-segmentedcontrol--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `options` (required) | `SegmentedControlOption[]` |  |  |
| `value` (required) | `string` |  |  |
| `onValueChange` (required) | `(value: string) => void` |  |  |
| `variant` | `"default" \| "solid" \| "nav" \| "tile"`: `"default"`, `"nav"`, `"solid"`, `"tile"` | `"default"` | `default`: raised chip on a quiet track. |

Also takes the props of: `react`.

## Select

Accessible single-select built on Radix — replaces the hand-built dropdown internals (custom listboxes without Escape/arrow keys/typeahead).

`import { Select } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-select--docs)

Also takes the props of: `@radix-ui/react-select`.

### SelectContent

`import { SelectContent } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-popper`, `@radix-ui/react-primitive`, `@radix-ui/react-select`, `react`.

### SelectGroup

`import { SelectGroup } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### SelectItem

`import { SelectItem } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-select`, `react`.

### SelectLabel

`import { SelectLabel } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### SelectSeparator

`import { SelectSeparator } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### SelectTrigger

`import { SelectTrigger } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"field" \| "ghost" \| "editable"`: `"ghost"`, `"field"`, `"editable"` | `"field"` | `field` (default): the framed form field. |

Also takes the props of: `@radix-ui/react-primitive`, `react`.

### SelectValue

`import { SelectValue } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-select`, `react`.

## SelectableCard

A card the user picks.

`import { SelectableCard } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-selectablecard--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` | `string` |  | In a `SelectableCardGroup`: the value this card stands for. |
| `selected` | `boolean` |  | Standalone: whether the card is picked. |
| `onSelectedChange` | `(selected: boolean) => void` |  | Standalone: called with the new state when the card is clicked. |
| `accentColor` | `string` |  | The card's colour for a hairline card's band and rule, as on `Card`. |
| `action` | `React.ReactNode` |  | The card's own controls (e.g. an `ActionMenu`), top-right, outside the pick target. |
| `footerAction` | `React.ReactNode` |  | A control centred at the card's foot, outside the pick target. |
| `selectedLook` | `"fill" \| "outline"`: `"outline"`, `"fill"` | `"fill"` | How the selected card shows: tinted with a ring ("fill", default) or a dotted border only ("outline"). |
| `wrapperClassName` | `string` |  | Classes for the wrapper that holds the card and its controls (only rendered with `action` or `footerAction`). |

Also takes the props of: `react`.

### SelectableCardGroup

`import { SelectableCardGroup } from "@ki4jlu/design-system";`

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-radio-group`, `react`.

## SpeakerColorPicker

A speaker's colour, picked on the speaker's own dot: the `ColorSwatch` is a button ("Farbe ändern" as its tooltip) that grows and darkens under the pointer and opens a grid of the ten speaker colours (`SPEAKER_COLORS`, 5×2) under it.

`import { SpeakerColorPicker } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-speakercolorpicker--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `value` (required) | `SpeakerColor`: `"category-1"`, `"category-2"`, `"category-3"`, `"category-4"`, `"category-5"`, `"category-6"`, `"category-7"`, `"category-8"`, `"category-9"`, `"brand"` |  | The speaker's colour, a key of `SPEAKER_COLORS`. |
| `onChange` (required) | `(value: SpeakerColor) => void` |  | Called with the picked key; the grid closes. |
| `label` (required) | `string` |  | Names the dot, with the colour after it: "Farbe von Stimme 1" → "Farbe von Stimme 1: Blau". |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | Size of the dot: `sm` / `default` / `lg` (28 / 36 / 48px), as `ColorSwatch`. |
| `disabled` | `boolean` | `false` |  |
| `labels` | `Partial<Omit<SpeakerColorPickerLabels, "colors">> & { colors?: Partial<SpeakerColorPickerLabels["colors"]> }` |  |  |
| `className` | `string` |  |  |

Also takes the props of: `react`.

## Switch

An on/off switch for one setting.

`import { Switch } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-switch--docs)

Also takes the props of: `@radix-ui/react-primitive`, `@radix-ui/react-switch`, `react`.

## SwitchRow

An on/off setting in a side panel: icon and label on the start side, the switch on the end.

`import { SwitchRow } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-switchrow--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `icon` | `React.ReactNode` |  | A 16–18px icon before the label; decorative, hidden from screenreaders. |
| `label` (required) | `React.ReactNode` |  | The row's name; also the switch's accessible name. |
| `disabled` | `boolean` |  |  |
| `checked` (required) | `boolean` |  |  |
| `onCheckedChange` (required) | `(checked: boolean) => void` |  |  |
| `switchId` | `string` |  | The switch's id; generated when left out. |

Also takes the props of: `react`.

## Textarea

The multi-line text field.

`import { Textarea } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-textarea--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `variant` | `"title" \| "default" \| "inline" \| "editable"` |  |  |

Also takes the props of: `react`.

## TokenInput

Several values in one field: the values as removable chips, followed by a text input, wrapping onto new lines as it fills, with a list of suggestions joined under it.

`import { TokenInput } from "@ki4jlu/design-system";` · [Storybook](https://ki4jlu.github.io/Design-System/?path=/docs/components-forms-tokeninput--docs)

| Prop | Type | Default | What it is |
|---|---|---|---|
| `children` | `React.ReactNode` |  | The chips — `TokenInputChip` elements, in display order. |
| `suggestions` | `React.ReactNode` |  | The suggestion panel's content: a `ComboboxList` of `ComboboxItem`s, plus `ComboboxEmpty` / `ComboboxLoading` next to it as in any `Combobox`. |
| `value` | `string` |  | Controlled text being typed (not the chips). |
| `defaultValue` | `string` |  | Initial text when uncontrolled. |
| `onValueChange` | `(value: string) => void` |  | Called with the new text on every edit — and with `""` after a commit. |
| `onCommit` | `(values: string[]) => void` |  | Typed text was committed: Enter or Tab (with no highlighted suggestion), a comma, or a paste containing commas / line breaks. |
| `onRemoveLast` | `() => void` |  | Backspace in the empty text field while chips are shown. |
| `chipsLabel` | `string` |  | Accessible name of the chip list. |
| `open` | `boolean` |  | Controlled open state of the list. |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` |  | Called whenever the combobox asks to open or close the list. |

Also takes the props of: `cmdk`, `react`.

### TokenInputChip

One value in a `TokenInput` (a `listitem`; it must be rendered as one of its children).

`import { TokenInputChip } from "@ki4jlu/design-system";`

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` (required) | `string` |  | The visible text, also used in the remove button's name. |
| `leading` | `React.ReactNode` |  | Leading slot — an `Avatar` with `size="xs"` (28px, the chip's height). |
| `tone` | `TokenInputChipTone`: `"warning"`, `"error"`, `"default"` | `"default"` | `warning` (e.g. a person without an account yet, to be invited) and `error` (e.g. a value that cannot be resolved) tint the chip with the status container tokens and add a status icon plus a screen-reader status (`labels.warning` / `labels.error`), so colour is never the only signal. |
| `onRemove` | `() => void` |  | Shows the × button. |
| `labels` | `Partial<TokenInputChipLabels>` |  |  |

Also takes the props of: `react`.
