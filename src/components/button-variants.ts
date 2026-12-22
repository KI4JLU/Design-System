import { cva } from "class-variance-authority";

/**
 * Button style variants (cva). Kept in its own module so files can share it
 * (e.g. to style a Link like a button via `buttonVariants({ variant })`)
 * without tripping the react-refresh "only export components" rule.
 * All colors reference semantic tokens — see docs/DESIGN_SYSTEM.md.
 *
 * Toggle/active-trigger state: `outline` and `ghost` style themselves when
 * the call site sets `aria-pressed` (toggle buttons, e.g. filter chips) or
 * when a Radix trigger carries `data-state="open"` (dropdown/popover
 * triggers) — no extra prop, the ARIA attribute IS the API.
 */
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-action font-label-sm text-label-sm whitespace-nowrap no-underline transition disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // The primary action of an area (save, create) — one per area.
        default: "bg-primary text-on-primary shadow-sm hover:brightness-110",
        // A secondary action on a filled background.
        secondary:
          "bg-secondary-container text-on-secondary-container hover:brightness-105",
        // A neutral secondary action (cancel, back, filter): a tonal fill, no
        // border — an outline beside a filled primary reads smaller than it,
        // and on a dark surface its hairline does not show. Hover mixes the
        // fill toward the text colour: darker in light mode, lighter in dark
        // (a brightness filter fades it into a light surface). `outline`
        // keeps its name for the call sites; `tonal` is the same look.
        outline: [
          "bg-surface-container-high text-on-surface hover:bg-[color-mix(in_oklab,var(--color-surface-container-high),var(--color-on-surface)_8%)]",
          "aria-[pressed=true]:bg-primary/10 aria-[pressed=true]:text-primary",
          "data-[state=open]:bg-primary/10 data-[state=open]:text-primary",
        ].join(" "),
        tonal: [
          "bg-surface-container-high text-on-surface hover:bg-[color-mix(in_oklab,var(--color-surface-container-high),var(--color-on-surface)_8%)]",
          "aria-[pressed=true]:bg-primary/10 aria-[pressed=true]:text-primary",
          "data-[state=open]:bg-primary/10 data-[state=open]:text-primary",
        ].join(" "),
        // A quiet neutral action (icon buttons, menu triggers, close).
        ghost: [
          // The redesign's quiet hover, the same fill as a hovered row.
          "text-on-surface hover:bg-hover",
          "aria-[pressed=true]:bg-primary/10 aria-[pressed=true]:text-primary",
          "data-[state=open]:bg-primary/10 data-[state=open]:text-primary",
          // The current page's own control (the bell on its page): the nav row's active tint.
          "aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary",
        ].join(" "),
        // A quiet action in the primary colour: a „show all" link-button in a popover's footer.
        "ghost-primary": "text-primary hover:bg-hover",
        // The confirmation step of a deletion („Endgültig löschen").
        destructive: "bg-error text-on-error shadow-sm hover:brightness-110",
        // A secondary danger beside other actions („Deaktivieren", „Zugriff widerrufen").
        "destructive-outline":
          "border border-error bg-transparent text-error hover:bg-error hover:text-on-error",
        // A toggle whose work is done and kept (ki-chat's speaker button once the names are saved): the
        // success container with its own text colour (AA; `text-success` on it is 4.1:1), a light frame of
        // the success colour, a stronger fill on hover.
        "success-outline":
          "border border-success/30 bg-success-container text-on-success-container hover:bg-success/15",
        // A semantic „activate" toggle.
        "primary-outline":
          "border border-primary bg-transparent text-primary hover:bg-primary hover:text-on-primary",
        // Delete or remove in dialog footers, toolbars and rows, icon buttons too.
        "ghost-destructive":
          "text-error hover:bg-error-container hover:text-on-error-container",
        // A danger beside tonal actions, where a ghost would float without a fill („Stop now" next to
        // „Stop after card"): `tonal` in the error container, its text the container's own (AA);
        // hover mixes the fill toward the text, as `tonal` does (0.147.0).
        "destructive-tonal":
          "bg-error-container text-on-error-container hover:bg-[color-mix(in_oklab,var(--color-error-container),var(--color-on-error-container)_10%)]",
        // An empty slot to fill: „+ Stimme hinzufügen“. A dashed frame on a quiet fill, its label bold and
        // muted; the frame and the label take the accent colour on hover. Give it the width and the height it needs.
        dashed: [
          "rounded-[var(--ui-radius-box,var(--radius-xl))] border-2 border-dashed border-surface-dim bg-surface-container-low font-semibold text-on-surface-variant",
          "hover:border-primary hover:bg-primary/5 hover:text-primary",
        ].join(" "),
        // One of a few picks in a row of equal chips („Beispiel 1“ … „Beispiel 5“): a quiet fill and a thin frame
        // that darkens on hover, its label left-aligned, bold and muted. `aria-pressed` tints it with the accent
        // (the one being played). Give it its width (`flex-1`) and, for a control over its end, room (`pr-10`).
        chip: [
          "justify-start border border-outline-variant bg-surface-container-lowest font-semibold text-on-surface-variant",
          "hover:border-outline/60 hover:bg-surface-container-low",
          "aria-[pressed=true]:border-primary aria-[pressed=true]:bg-primary/10 aria-[pressed=true]:text-primary",
        ].join(" "),
        // An icon alone with no fill in any state, for a control that sits over another one (the pencil over a
        // chip): muted, full strength on hover, the accent colour while `aria-pressed`.
        bare: [
          "text-on-surface-variant hover:text-on-surface",
          "aria-[pressed=true]:text-primary",
        ].join(" "),
        // An action that sits like a link in running text.
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "px-6 py-3",
        sm: "px-4 py-2 text-xs",
        lg: "px-8 py-4",
        // Lines up with a framed Input / Select in one form row: their height
        // (py-3 + 24px line + 1px border top and bottom = 50px) and body text.
        // A fixed height, so a bordered variant (outline) does not grow.
        field: "h-12.5 px-5 text-base font-medium leading-6",
        // A row of controls with no field beside it (a recording's start button
        // and its microphone picker): one fixed height, so a bordered variant
        // (outline) is as tall as a filled one, at the 44px touch target, with
        // 14px text.
        control: "h-11 px-5 text-sm font-medium",
        // A toolbar row's height (filter chips, a page header's actions): 32px,
        // with the label size of the chips beside it.
        toolbar: "h-8 px-4",
        // A rounded square on the control radius, like the rows and fields
        // around it — not a circle (the composer's circles are its own).
        icon: "p-2 rounded-[var(--ui-radius-control)]",
        // shadcn's `icon-sm`: a 32px square with a 16px glyph, for dense
        // headers (a popover's actions) where `icon` is too heavy.
        "icon-sm": "size-8 p-0 rounded-[var(--ui-radius-control)] [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
