import { cva } from "class-variance-authority";

/**
 * The `filled` appearance's tone colours: each status tone on its container
 * token pair. Exported for other status-tinted pills (`TokenInputChip`'s
 * `warning` / `error` tones) so the mapping exists once.
 */
export const badgeFilledTones = {
  neutral: "bg-surface-container-high text-on-surface-variant",
  // The accent's light tint (as a nav row's active state), not the solid
  // accent: a badge is a status, and a solid pill reads as a button.
  primary: "bg-primary/10 text-primary",
  secondary: "bg-secondary-container text-on-secondary-container",
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  caution: "bg-caution-container text-on-caution-container",
  error: "bg-error-container text-on-error-container",
  info: "bg-info-container text-on-info-container",
} as const;

/**
 * Badge style variants (cva). Two appearances of the same status vocabulary:
 * `filled` — pill with the tone's *-container background (status labels,
 * KPI deltas); `text` — inline icon+text in the tone color, no background
 * (health checks, meta lines). Tones map 1:1 onto the semantic status tokens.
 */
// An icon placed directly in the badge without a `size-*` class is 1em: the badge's text size
// (12px filled, 14px text) unless the icon sets its own font size. shadcn's badge does the same
// for its direct svg children with a fixed size-3. Direct children only, so a nested Spinner
// keeps its `size`; an icon library's default 24px would otherwise tower over the label.
//
// A badge rendered as a button or link (`asChild`) is clickable: the pointer, a focus ring as a
// button's, and on hover a state layer — the text colour at 10 % over the fill — so every tone
// darkens (light) or lightens (dark) by the same step without a hover colour per tone.
const interactive = [
  "[:is(a,button)&]:cursor-pointer [:is(a,button)&]:transition-shadow",
  // A clickable badge is an action, and its label may be long (a whole category): it wraps inside
  // the pill instead of pushing its container wider. A plain status badge never wraps.
  "[:is(a,button)&]:max-w-full [:is(a,button)&]:whitespace-normal [:is(a,button)&]:text-start [:is(a,button)&]:break-words",
  "[:is(a,button)&]:focus-visible:outline-hidden [:is(a,button)&]:focus-visible:ring-2 [:is(a,button)&]:focus-visible:ring-focus-ring [:is(a,button)&]:focus-visible:ring-offset-2 [:is(a,button)&]:focus-visible:ring-offset-surface",
  "[:is(a,button)&]:disabled:cursor-default [:is(a,button)&]:disabled:opacity-60",
].join(" ");

export const badgeVariants = cva(`inline-flex items-center whitespace-nowrap [&_svg]:shrink-0 [&>svg:not([class*='size-'])]:size-[1em] ${interactive}`, {
  variants: {
    appearance: {
      filled:
        "gap-1 rounded-full px-2 py-0.5 text-xs font-semibold [button&]:enabled:hover:shadow-[inset_0_0_0_100vmax_color-mix(in_oklab,currentColor_10%,transparent)] [a&]:hover:shadow-[inset_0_0_0_100vmax_color-mix(in_oklab,currentColor_10%,transparent)]",
      // A clickable text badge has no fill to tint: it underlines on hover, as a link.
      text: "gap-1 text-sm [:is(a,button)&]:rounded-sm [:is(a,button)&]:underline-offset-2 [a&]:hover:underline [button&]:enabled:hover:underline",
    },
    tone: {
      neutral: "",
      primary: "",
      secondary: "",
      success: "",
      warning: "",
      caution: "",
      error: "",
      info: "",
    },
  },
  compoundVariants: [
    { appearance: "filled", tone: "neutral", className: badgeFilledTones.neutral },
    { appearance: "filled", tone: "primary", className: badgeFilledTones.primary },
    { appearance: "filled", tone: "secondary", className: badgeFilledTones.secondary },
    { appearance: "filled", tone: "success", className: badgeFilledTones.success },
    { appearance: "filled", tone: "warning", className: badgeFilledTones.warning },
    { appearance: "filled", tone: "caution", className: badgeFilledTones.caution },
    { appearance: "filled", tone: "error", className: badgeFilledTones.error },
    { appearance: "filled", tone: "info", className: badgeFilledTones.info },
    { appearance: "text", tone: "neutral", className: "text-on-surface-variant" },
    { appearance: "text", tone: "primary", className: "text-primary" },
    { appearance: "text", tone: "secondary", className: "text-secondary" },
    { appearance: "text", tone: "success", className: "text-success" },
    { appearance: "text", tone: "warning", className: "text-warning" },
    { appearance: "text", tone: "caution", className: "text-caution" },
    { appearance: "text", tone: "error", className: "text-error" },
    { appearance: "text", tone: "info", className: "text-info" },
  ],
  defaultVariants: {
    appearance: "filled",
    tone: "neutral",
  },
});
