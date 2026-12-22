<!-- Generated from src/tokens.css by `node scripts/tokens-doc.mjs`. Do not edit. -->

# Tokens

Every token a component or an app may use, and what it is for. Storybook's
[Tokens](https://ki4jlu.github.io/Design-System/?path=/docs/tokens--docs) page shows the same list with
light and dark samples. If none fits, do not invent a value: propose a token
([DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) §6).

## Colours

### Primary

The user's accent colour replaces this family. It turns over in the dark theme: a light accent with dark text.

| Use | For |
|---|---|
| `bg-primary` `text-primary` `border-primary` | The main action, a link, anything selected. |
| `text-on-primary` | Text and icons on `primary`. |
| `bg-primary-container` | A filled surface in the primary colour that is not a button: an avatar, an icon tile. |
| `text-on-primary-container` | Text and icons on `primary-container`. |
| `bg-primary-fixed` | A pale primary tint that stays pale in the dark theme: a citation chip, the active tab. |
| `text-on-primary-fixed` | Text and icons on `primary-fixed`. |
| `bg-primary-fixed-dim` | One step deeper than `primary-fixed`. |
| `text-on-primary-fixed-variant` | Quieter text on `primary-fixed`. |

### Secondary

| Use | For |
|---|---|
| `bg-secondary` `text-secondary` | A quiet accent beside the primary one. |
| `text-on-secondary` | Text and icons on `secondary`. |
| `bg-secondary-container` | The secondary action and a calm, filled chip. |
| `text-on-secondary-container` | Text and icons on `secondary-container`. |
| `bg-secondary-fixed` | A pale secondary tint, the same in both themes. |
| `text-on-secondary-fixed` | Text and icons on `secondary-fixed`. |
| `bg-secondary-fixed-dim` | One step deeper than `secondary-fixed`. |
| `text-on-secondary-fixed-variant` | Quieter text on `secondary-fixed`. |

### Tertiary

| Use | For |
|---|---|
| `bg-tertiary` `text-tertiary` | A third, contrasting accent. |
| `text-on-tertiary` | Text and icons on `tertiary`. |
| `bg-tertiary-container` | A filled surface in the third accent. |
| `text-on-tertiary-container` | Text and icons on `tertiary-container`. |
| `bg-tertiary-fixed` | A pale tertiary tint, the same in both themes. |
| `text-on-tertiary-fixed` | Text and icons on `tertiary-fixed`. |
| `bg-tertiary-fixed-dim` | One step deeper than `tertiary-fixed`. |
| `text-on-tertiary-fixed-variant` | Quieter text on `tertiary-fixed`. |

### Error

| Use | For |
|---|---|
| `bg-error` `text-error` `border-error` | An error, and an action that deletes. |
| `text-on-error` | Text and icons on `error`. |
| `bg-error-container` | The soft fill of an error message or badge. |
| `text-on-error-container` | Text and icons on `error-container`. |

### Surface and text

The higher the `container` step, the more it stands out from the page.

| Use | For |
|---|---|
| `bg-background` | Material's name for the page background; same colour as `surface`. Use `surface`. |
| `text-on-background` | Text and icons on `background`. |
| `bg-surface` | The page background. |
| `bg-surface-dim` | A surface that steps back behind the page. |
| `bg-surface-bright` | A surface that comes forward; in the light theme it is the page's own colour. |
| `text-on-surface` | Text and icons on `surface`. |
| `text-on-surface-variant` | Secondary text: descriptions, captions, quiet icons. |
| `placeholder:text-placeholder` | The placeholder in a field. The fields set it themselves. |
| `bg-surface-variant` | A neutral fill that stands apart from the page. |
| `bg-surface-container-lowest` | Cards, menus, dialogs and fields: what lies on the page. |
| `bg-surface-container-low` | One step above a card: a header row, a tab strip. |
| `bg-canvas` | The main content area. The app shell paints it; a page in it stays transparent. |
| `bg-sidebar` | The side panels. The app shell paints them. |
| `bg-window` | What the app shell paints behind its columns: the canvas, or nothing in a native window. |
| `hover:bg-hover` | Hover on a plain surface: a ghost button, a nav row, a list row, a chip. |
| `hover:bg-hover-raised` | Hover on something that already has the hover tone: a control in a hovered row. |
| `bg-surface-floating` | What floats over the page — popover, menu, select, hover preview, a floating panel: the card surface; dark mode lifts it one step, so it stands off a sidebar or card of the same grey underneath. |
| `bg-field` | The fill of a text field and of an empty checkbox or radio mark: the card surface; dark mode sinks it below the card (#161616 on #252525). |
| `bg-track` | The sunken track a raised chip sits on (a segmented control) and the fill of an empty checkbox or radio mark: a shade over whatever is under it — page, card, hovered row — so it sinks the same step everywhere, in both themes. |
| `bg-selected` | The fill of the selected row in a list or the navigation (the open chat): the primary tint; dark mode tints the hover fill. |
| `bg-surface-container` | A neutral fill on a card: a grouped area, a muted block. |
| `bg-surface-container-high` | A stronger neutral fill: a neutral badge, a skeleton bar. |
| `bg-surface-container-highest` | The strongest neutral fill: the track of a switch. |
| `bg-inverse-surface` | A surface in the opposite tone of the theme: a tooltip, a selection bar. |
| `text-inverse-on-surface` | Text and icons on `inverse-surface`. |
| `text-inverse-primary` | The primary accent on `inverse-surface`, in both themes. |
| `border-outline` `text-outline` | A border that has to be seen (a checkbox, an outlined control), and muted text: section labels, empty states, a muted row. At least 4.5:1 on every surface of its theme. |
| `border-outline-variant` | The standard border and divider. |
| `border-surface-edge` | The edge of a raised surface — card, popover, menu, dialog, sheet, side bubble, composer: the standard hairline; dark mode at normal contrast draws none, the change of surface is the edge. |
| `border-hairline-raised` | A divider inside a raised surface (popover, floating card): the standard hairline, one step lighter in dark mode, where `outline-variant` is the floating surface's own grey. |
| `bg-fill` | A small quiet fill on any surface — a key hint (`Kbd`), a neutral badge. In dark mode a light step above every surface it sits on: the hover row, the selected row and the floating menu are the container greys it would otherwise share and vanish into. Text on it: `on-fill` (12px, 4.5:1). |
| `text-on-fill` | Text on `fill` (a key hint, a neutral badge): the muted text colour, full strength in dark mode, where the lighter fill needs it for 4.5:1. |
| `bg-surface-tint` | Material's tint for raised surfaces. The elevation here is a shadow, not a tint. |
| `bg-scrim/50` | The dark layer under a dialog. Always with an opacity. |

### Status

A strong colour for text, icons and dots, and a soft `container` for a message or a badge.

| Use | For |
|---|---|
| `bg-success` `text-success` | Something worked, or is online. |
| `text-on-success` | Text and icons on `success`. |
| `bg-success-container` | The soft fill of a success message or badge. |
| `text-on-success-container` | Text and icons on `success-container`. |
| `bg-warning` `text-warning` | Something needs attention. |
| `text-on-warning` | Text and icons on `warning`. |
| `bg-warning-container` | The soft fill of a warning message or badge. |
| `text-on-warning-container` | Text and icons on `warning-container`. |
| `bg-highlight` | A text marker over a page that stays white in both themes: a PDF. |
| `bg-caution` `text-caution` | Something ended or no longer applies: a revoked link. A status, not a risk. |
| `text-on-caution` | Text and icons on `caution`. |
| `bg-caution-container` | The soft fill of a badge for something that ended. |
| `text-on-caution-container` | Text and icons on `caution-container`. |
| `bg-info` `text-info` | A neutral notice, or something pending. |
| `text-on-info` | Text and icons on `info`. |
| `bg-info-container` | The soft fill of a notice or a pending badge. |
| `text-on-info-container` | Text and icons on `info-container`. |

### Pipeline

The colours of a pipeline card's time at work and of the lane round a pipeline.

| Use | For |
|---|---|
| `var(--color-elapsed-warning)` | The time a pipeline card has been at work, its yellow step (15–30 min): set further apart from orange than `warning` is from `caution`, which sit close together in light. |
| `var(--color-elapsed-caution)` | Its orange step (30–60 min): between the yellow and `error`'s red. |
| `bg-surface-lane` | The lane card round a pipeline: the card's own white in light, a step darker in dark. |

### Brand

The platform wordmark; use `Logo`. It follows `primary`, so also the user's accent and the dark theme.

| Use | For |
|---|---|
| `bg-brand` | The badge of the wordmark. |
| `text-on-brand` | Text and icons on `brand`. |
| `text-brand-wordmark` | The prefix of the wordmark. |

### Code box

Dark in both themes, like an editor window.

| Use | For |
|---|---|
| `bg-code-surface` | The background of a code box. |
| `text-on-code-surface` | Text and icons on `code-surface`. |
| `text-code-accent` | An accent in a code box. |

### Dark tooltip

Dark in both themes, so it has no override in the dark block.

| Use | For |
|---|---|
| `bg-tooltip-dark` | The background of a tooltip with `tone="dark"`. |
| `text-on-tooltip-dark` | Text in a tooltip with `tone="dark"`. |

### Interaction states

In the dark theme hover and active get lighter, not darker.

| Use | For |
|---|---|
| `hover:bg-primary-hover` | A primary surface under the pointer. |
| `active:bg-primary-active` | A primary surface while it is pressed. |
| `ring-focus-ring` | The keyboard focus ring. The components draw it themselves. |
| `bg-disabled` | A control that cannot be used. |
| `text-on-disabled` | Text and icons on `disabled`. |

### Charts

For SVG charts (`fill-*`, `stroke-*`) and the dots of their legend (`bg-*`).

| Use | For |
|---|---|
| `fill-chart-1` `bg-chart-1` | A data series, in this order. |
| `fill-chart-2` `bg-chart-2` | A data series, in this order. |
| `fill-chart-3` `bg-chart-3` | A data series, in this order. |
| `fill-chart-4` `bg-chart-4` | A data series, in this order. |
| `fill-chart-track` `bg-chart-track` | The empty part of a bar or a ring. |

### Categories

Swatches and tints beside text, never a text colour. The dark theme dims them.

| Use | For |
|---|---|
| `var(--color-category-1)` | A colour for a category. `categoryColor(key)` picks one that stays the same for its key. |
| `var(--color-category-2)` | A colour for a category. `categoryColor(key)` picks one that stays the same for its key. |
| `var(--color-category-3)` | A colour for a category. `categoryColor(key)` picks one that stays the same for its key. |
| `var(--color-category-4)` | A colour for a category. `categoryColor(key)` picks one that stays the same for its key. |
| `var(--color-category-5)` | A colour for a category. `categoryColor(key)` picks one that stays the same for its key. |
| `var(--color-category-6)` | A colour for a category. `categoryColor(key)` picks one that stays the same for its key. |
| `var(--color-category-7)` | A colour for a category. `categoryColor(key)` picks one that stays the same for its key. |
| `var(--color-category-8)` | A colour for a category. `categoryColor(key)` picks one that stays the same for its key. |
| `var(--color-category-9)` | A colour for a category. `categoryColor(key)` picks one that stays the same for its key. |
| `var(--color-speaker-brand)` | The JLU blue among the speaker colours, whatever accent the user chose. |

## Typography

### Typefaces

| Use | For | Value |
|---|---|---|
| `font-sans` | The body typeface under Tailwind's own name. | `var(--font-body-base)` |
| `font-mono` | The content of a code box. Never on a button. | `ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace` |

### Text styles

A text style sets size, line height and weight. Its typeface is the `font-*` utility of the same name.

| Use | For | Value |
|---|---|---|
| `text-display-lg` `font-display-lg` | The largest title: a wordmark, a start page. | `32px / 1.2 / 700 / "Manrope", sans-serif` |
| `text-headline-md` `font-headline-md` | The title of a page or a dialog. | `24px / 1.3 / 600 / "Manrope", sans-serif` |
| `text-headline-md-mobile` `font-headline-md-mobile` | The same title below `md`. | `20px / 1.3 / 600 / "Manrope", sans-serif` |
| `text-label-sm` `font-label-sm` | Labels, buttons, tabs and chips. | `12px / 1 / 500 / "Inter", sans-serif` |
| `text-stat-lg` `font-stat-lg` | One large figure: a KPI. | `36px / 1 / 600 / "Inter", sans-serif` |
| `text-body-base` `font-body-base` | Running text. | `16px / 1.5 / 400 / "Inter", sans-serif` |

## Spacing

| Use | For | Value |
|---|---|---|
| `gap-gutter` `px-gutter` | Between columns and cards, and the page margin on a phone. | `24px` |
| `gap-stack-sm` | Between things that belong together: a label and its field. | `8px` |
| `gap-stack-md` | Between the parts of one block. | `16px` |
| `gap-stack-lg` | Between the blocks of a page. | `32px` |
| `px-margin-page` `py-margin-page` | The page margin from `md` up. | `40px` |

### Desktop window

For an app in its own window; Storybook „Native shell" has the setup.

| Use | For | Value |
|---|---|---|
| `var(--titlebar-inset-start)` | The room the window controls take at the start of the top row. `data-titlebar="inset"` sets it for macOS; a host with other controls sets its own value on `<html>`. | `0px` |

## Widths

Write them as `max-w-(--…)` and `w-(--…)`: only then can a call site's own width win.

| Use | For | Value |
|---|---|---|
| `max-w-(--max-width-container-max)` | A page that uses the whole canvas: a dashboard, a table. `Container size="page"`. | `1440px` |
| `max-w-(--max-width-container-content)` | An ordinary page of cards or sections. `Container size="content"`. | `1000px` |
| `max-w-(--max-width-container-reading)` | One column of text or form fields; grows with the font size. `Container size="reading"`. | `42rem` |
| `w-(--width-sidebar)` | The navigation column, expanded. | `16rem` |
| `w-(--width-sidebar-collapsed)` | The navigation column, collapsed to icons. | `5rem` |

## Radius

| Use | For | Value |
|---|---|---|
| `rounded-DEFAULT` | Small details inside a component. | `0.25rem` |
| `rounded-lg` | A block inside a card. | `0.5rem` |
| `rounded-xl` | A card. | `0.75rem` |
| `rounded-2xl` | A pill-shaped frame that grows past one row: the chat composer. | `1.5rem` |
| `rounded-full` | Pills and circles. | `9999px` |
| `rounded-action` | Buttons and navigation rows, one value for both. | `var(--ui-radius-control)` |
| `rounded-field` | Form fields. | `var(--ui-radius-control)` |

### Shape

One value per kind of surface, shared by the components and an app's own CSS.

| Use | For | Value |
|---|---|---|
| `rounded-[var(--ui-radius-row)]` | A row in a list or a menu. | `10px` |
| `rounded-[var(--ui-radius-card)]` | A card of one line. | `var(--ui-radius-row)` |
| `rounded-[var(--ui-radius-box)]` | A surface of several lines: a menu, a notice, a card. | `1rem` |
| `rounded-[var(--ui-radius-control)]` | A form control: a field, a select, tabs. | `var(--ui-radius-row)` |
| `rounded-[var(--ui-radius-tile)]` | A small icon tile or type badge. | `5px` |

## Elevation

Four levels. The dark theme raises the opacity, or the shadow would not show.

| Use | For |
|---|---|
| `shadow-card` | A resting card. |
| `hover:shadow-card-hover` | A card under the pointer. |
| `shadow-overlay` | What floats over the page: a menu, a popover, a select. |
| `shadow-modal` | What blocks the page: a dialog, a drawer. |
| `shadow-seam` | A surface over the edge of one it overlaps: the composer over its drawer. |
