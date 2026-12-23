import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { measureScrollingText, measureScrollingTextIn, scrollingTextAttribute, scrollingTextClassName } from "../lib/scrolling-text";
import { cn } from "../lib/utils";
import { type VariantProps } from "class-variance-authority";
import { cardAccentStyle, cardFillHoverClassName, cardStripVariants, cardSurfaceClassName } from "./card-variants";

export interface CardProps extends React.ComponentProps<"div"> {
  /**
   * Hover highlight for clickable cards, no movement, so nothing around it shifts. `true` /
   * `"border"`: recolors the border. `"fill"` (0.149.0): the flat hover of a nav row or a ghost
   * button — the card takes the hover fill (`bg-hover`), and keeps it while a popover it opens is
   * open (`data-state="open"`, as a Radix trigger sets it). The hover is for the pointer only:
   * put a real link or button in the card (the title is the usual place) and let a click on the
   * card do the same, or make the whole card the control (`StatCard` with `onClick`).
   */
  interactive?: boolean | "border" | "fill";
  /** Left accent border (steps, callouts, list rows) in `accentColor`, else primary. */
  accent?: boolean;
  /**
   * The card's colour (any CSS colour, usually a category's) for the band glow,
   * the hairline and `accent`/`tint`. Decoration: a category is also written
   * (the badge on the rule), never only shown as a colour.
   */
  accentColor?: string;
  /** The accent colour faded in from the left edge. Needs `accentColor`. */
  tint?: boolean;
  /**
   * The parts' side inset (`CardHeader`, `CardStrip`, `CardContent`, `CardFooter`): `default`
   * 24px, `sm` 12px — a card in a narrow column (a board's column, a side rail), where 24px on
   * each side leaves too little for the rows inside. `xs`: a column of tiles (a board's column of
   * `Item`s): the content 8px from the edge, the head 24px at the sides and 8px above and below,
   * so its title lines up with the tiles' text. The top and bottom inset of a strip is its own
   * `size`. Not for the hairline card: `CardBand` keeps its 20px.
   */
  size?: "default" | "sm" | "xs";
}

/**
 * A surface that holds one item: a topic in a grid, a step in a guide, a row in
 * a list. `Card` is the frame — the rounded box, the border, the shadow; its
 * parts give the inside its shape. It has no padding of its own: the parts
 * bring theirs (a call site sets none, rule CMP-02).
 *
 * The hairline card (developer mockup „Hairline", 30.10.2026; glow
 * 05.11.2026), the card of an overview page: a `CardBand` on top — title and
 * the card's own controls on the card's own surface, lit by a soft glow of the
 * accent colour rising from the rule — closed by a `CardHairline`, a 2px rule
 * in the accent colour that can carry one item (a category badge, an icon
 * tile) centred on it; then `CardContent` and a `CardFooter` pinned to the
 * bottom, so every card of a row has its footer on the same line. Never a grey
 * band. The parts carry their own sizes, so a call site writes none.
 */
const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive = false, accent = false, accentColor, tint = false, size = "default", style, onPointerEnter, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card"
      data-size={size}
      // A scrolling line in the card (a band's title) moves while the pointer
      // is anywhere on the card, so the card measures it on the way in.
      onPointerEnter={(e) => {
        measureScrollingTextIn(e.currentTarget);
        onPointerEnter?.(e);
      }}
      style={cardAccentStyle(accentColor, style)}
      className={cn(
        cardSurfaceClassName,
        (interactive === true || interactive === "border") && "transition-colors hover:border-primary",
        // The flat hover replaces a `tint`'s gradient while it shows, so it is seen on a tinted card too.
        interactive === "fill" && cardFillHoverClassName,
        accent && "border-l-4 border-l-[var(--card-accent,var(--color-primary))]",
        // An unset --card-accent makes the whole gradient invalid: no tint.
        tint &&
          "bg-[linear-gradient(90deg,color-mix(in_oklab,var(--card-accent)_9%,var(--color-surface-container-lowest)),var(--color-surface-container-lowest)_45%)]",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

/**
 * The top of a hairline card: the title (`CardTitle`) and the card's own
 * controls (a favorite star, an `ActionMenu`) in one row. The band is the
 * card's own surface, never a grey bar; the colour comes as light from the
 * rule below — a radial glow from the lower left that fades into transparency,
 * over a faint wash from the left edge — in `--card-glow` (the accent colour
 * lifted, `cardGlowColor`), at `--card-glow-strength` (tokens.css, stronger in
 * dark mode). Without an accent colour: the primary colour at 44 % of that, no
 * wash. A solid tint at raised contrast (`data-contrast` `medium` or `more`),
 * none with reduced colours (`data-colors="reduced"`). Flush with the card's
 * top corners. A `CardTitle` in it takes the band's size (18px) and the free
 * width and stays on one line, cut with an ellipsis — so every band in a grid
 * is as high as the next — and scrolls to its end while the pointer rests on
 * the card (`ScrollingText`). An element in the title (a button, a link) is
 * that line itself: `<ScrollingText asChild>`. The controls sit at the end.
 */
const CardBandContext = React.createContext(false);

const CardBand = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <CardBandContext.Provider value>
    <div
      ref={ref}
      data-slot="card-band"
      className={cn(
        "flex min-h-16 shrink-0 items-center gap-1 rounded-t-[inherit] px-5 py-3.5",
        // The glow colour: the card's, or the primary colour, fainter. Mixed
        // in OKLCH into transparency, so it never turns grey on the way out.
        "[--band-glow:var(--card-glow,color-mix(in_oklch,var(--color-primary)_44%,transparent))]",
        "bg-[radial-gradient(75%_110%_at_18%_100%,color-mix(in_oklch,var(--band-glow)_var(--card-glow-strength),transparent),transparent_72%),linear-gradient(90deg,color-mix(in_oklch,var(--card-glow,transparent)_var(--card-glow-wash),transparent),transparent_80%)]",
        // Raised contrast (`medium`, and `more`, which includes it): the same
        // tint, solid instead of fading out.
        "in-data-[contrast=medium]:bg-none in-data-[contrast=more]:bg-none",
        "in-data-[contrast=medium]:bg-[color:color-mix(in_oklab,var(--card-accent,var(--color-outline))_16%,transparent)] in-data-[contrast=more]:bg-[color:color-mix(in_oklab,var(--card-accent,var(--color-outline))_16%,transparent)]",
        // Reduced colours (`data-colors`): no tint at all, at any contrast.
        "in-data-[colors=reduced]:bg-none! in-data-[colors=reduced]:bg-transparent!",
        "*:data-[slot=card-title]:min-w-0 *:data-[slot=card-title]:flex-1 *:data-[slot=card-title]:font-sans *:data-[slot=card-title]:text-lg *:data-[slot=card-title]:leading-snug",
        className,
      )}
      {...props}
    />
    </CardBandContext.Provider>
  ),
);
CardBand.displayName = "CardBand";

/**
 * The rule under a `CardBand`: 2px, solid, in the card's accent colour, with a
 * soft halo of its glow rising into the band (none with reduced colours);
 * without an accent colour a 1px line in the card's border colour, no halo.
 * Full width. Its children — one item: a category badge, an
 * icon tile — sit centred on it at the content's left inset; give them an
 * opaque background so the rule does not run through them. The item's lower
 * half takes room in the flow, so the content below starts clear of it; an
 * empty rule keeps the room of a badge, so a grid of cards with and without
 * one lines up.
 */
const CardHairline = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-hairline"
      className={cn(
        // Room for a badge-sized item even without one, so the content of
        // cards with and without an item starts at the same height in a grid.
        "relative flex min-h-6.5 shrink-0 px-5 pb-1",
        // A 2px box across the top edge (offset, not translated, so it stays
        // on whole pixels): its top border and its fill in the accent colour,
        // or only the border — 1px — in the card's border colour without one.
        "before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:border-t before:border-solid",
        "before:border-t-[color:var(--card-accent,var(--color-outline-variant))] before:bg-[var(--card-accent,transparent)]",
        // The halo, clipped to the rule's width and to above it: light rising
        // into the band, not spilling past the card's edges or into the content.
        "before:[box-shadow:0_0_var(--card-rule-glow-blur)_0_color-mix(in_oklch,var(--card-glow,transparent)_var(--card-rule-glow-strength),transparent)] before:[clip-path:inset(-16px_0_0_0)]",
        "in-data-[colors=reduced]:before:[box-shadow:none]",
        className,
      )}
      {...props}
    >
      {children != null && children !== false && (
        <div className="relative flex -translate-y-1/2 items-center gap-2">{children}</div>
      )}
    </div>
  ),
);
CardHairline.displayName = "CardHairline";

export interface CardStripProps extends React.ComponentProps<"div">, VariantProps<typeof cardStripVariants> {}

/**
 * A row across the whole card, flush with its edges and divided from the rest by a hairline: the
 * strip at the head of a card that names its content („VORSCHAU", with an `Eyebrow`), a band that
 * holds a control (a player, `tone="raised"`), a group's row in a list (`tone="muted"`), or the
 * foot with the actions (`divider="top"`, usually `tone="muted"`). Put the card's content between
 * the strips, in a `CardContent`: after a strip it keeps the card's inset on top too. The first
 * and the last strip take the card's rounded corners. The strip sets only its inset, hairline and
 * fill: the layout inside it (a row with an action at the end, a column) is the call site's.
 */
const CardStrip = React.forwardRef<HTMLDivElement, CardStripProps>(
  ({ className, divider, tone, size, ...props }, ref) => (
    <div ref={ref} data-slot="card-strip" className={cn(cardStripVariants({ divider, tone, size }), className)} {...props} />
  ),
);
CardStrip.displayName = "CardStrip";

const CardHeader = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-1.5 ps-[var(--card-head-inset,--spacing(6))] pe-[var(--card-head-end,var(--card-head-inset,--spacing(6)))] py-[var(--card-inset,--spacing(6))]", className)} {...props} />
  ),
);
CardHeader.displayName = "CardHeader";

/**
 * A card title is **not** a page heading, which is why this renders a `div`
 * and keeps doing so by default: cards appear in grids, and a grid of `<h2>`s
 * that name nothing in the outline is worse than a grid of styled text (see
 * rule PAG-02, `rules/PAG-02.md`).
 *
 * `asChild` is the way out for the cases where the card genuinely *is* a
 * titled section of the page — the one in this library is `AuthLayout`, whose
 * card holds the whole page's title. It renders the single child element
 * instead of the `div` and hands it the type tokens, so the level is the call
 * site's choice and the look does not change.
 *
 * The `m-0` exists for exactly that path: as a `div` the element has no
 * user-agent margin, but as an `<h1>`–`<h6>` it does, and a consuming app that
 * reverts element margins in `@layer base` would otherwise push the title
 * apart from its description.
 *
 * `size="sm"` (0.136.0) is the band's size (18px, `text-lg`, a snug line)
 * for a card in a `CardHeader` that names one section of a page under the
 * page's own title (24px, 20px on a phone) — so the section reads below the
 * page, also on a phone. The title still wraps. Opt-in: `default` keeps 24px.
 *
 * In a `CardBand` the title takes the band's size and is one scrolling line (see there).
 */
export interface CardTitleProps extends React.ComponentProps<"div"> {
  /** Render the single child element instead of a `div` (e.g. an `<h1>`). */
  asChild?: boolean;
  /** `default`: 24px (`headline-md`). `sm`: 18px, a section's card under a page title. */
  size?: "default" | "sm";
}

const CardTitle = React.forwardRef<HTMLDivElement, CardTitleProps>(
  ({ className, asChild = false, size = "default", onFocus, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";
    // In a band the title is one line that scrolls to its end under the
    // pointer; the card measures it, the title itself only for the focus.
    const inBand = React.useContext(CardBandContext);
    return (
      <Comp
        ref={ref}
        data-slot="card-title"
        data-size={size}
        {...(inBand ? { [scrollingTextAttribute]: "" } : null)}
        onFocus={(e) => {
          if (inBand) measureScrollingText(e.currentTarget);
          onFocus?.(e);
        }}
        className={cn(
          "m-0 font-semibold text-on-surface",
          // One size class each, never two for tailwind-merge to settle.
          size === "sm" ? "font-sans text-lg leading-snug" : "font-headline-md text-headline-md",
          inBand && scrollingTextClassName,
          className,
        )}
        {...props}
      />
    );
  },
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("text-sm text-on-surface-variant", className)} {...props} />
  ),
);
CardDescription.displayName = "CardDescription";

/**
 * One line of facts — a count, a date, a category — wrapping when it does not
 * fit (e.g. a catalog card's footer). Separators are the caller's.
 */
const CardMeta = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-meta"
      className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-on-surface-variant", className)}
      {...props}
    />
  ),
);
CardMeta.displayName = "CardMeta";

/**
 * The card's facts stacked one per line — „Genutzt vor 2 Stunden", „von Test
 * User" — each a `CardMetaItem`. A `CardMeta` holds the same items side by
 * side instead.
 */
const CardMetaList = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="card-meta-list" className={cn("flex min-w-0 flex-col gap-1", className)} {...props} />
  ),
);
CardMetaList.displayName = "CardMetaList";

/**
 * One fact: an icon, a muted label and the value in the text colour —
 * `<CardMetaItem><Clock aria-hidden="true" /><CardMetaLabel>Genutzt</CardMetaLabel>
 * <CardMetaValue>vor 2 Stunden</CardMetaValue></CardMetaItem>`. The icon (a
 * direct `svg` child) takes 16px; the line ends in an ellipsis when the card
 * is too narrow, so the label at its start stays whole. Composed like
 * shadcn's `Item` (media, title, description as parts), sized for a card's
 * meta block.
 *
 * The line is text, not a flex row: label and value are inline and each part
 * brings a real space before it (the browser drops the one at the line's
 * start), so copying the line or reading it aloud gives „Genutzt vor 2
 * Stunden" — in either order, wrapped in fragments or other components alike.
 *
 * `tone="primary"` sets the fact apart — icon and value in the primary
 * colour, the label stays muted (the caller's role on a topic card).
 */
export interface CardMetaItemProps extends React.ComponentProps<"div"> {
  /** `primary`: icon and value in the primary colour. Default `neutral`. */
  tone?: "neutral" | "primary";
}

const CardMetaItem = React.forwardRef<HTMLDivElement, CardMetaItemProps>(
  ({ className, tone = "neutral", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-meta-item"
      data-tone={tone}
      className={cn(
        // One 16px text line, the icon's height; truncate cuts the whole line.
        "group/card-meta-item block min-w-0 truncate font-label-sm text-label-sm leading-4 text-on-surface-variant",
        // The icon floats, so the first part's space starts the text line.
        "[&>svg]:float-start [&>svg]:me-2 [&>svg]:size-4",
        "data-[tone=primary]:[&>svg]:text-primary",
        className,
      )}
      {...props}
    />
  ),
);
CardMetaItem.displayName = "CardMetaItem";

/** The fact's name, muted: „Genutzt", „von". */
const CardMetaLabel = React.forwardRef<HTMLSpanElement, React.ComponentProps<"span">>(
  ({ className, ...props }, ref) => (
    <>
      {" "}
      <span ref={ref} data-slot="card-meta-label" className={className} {...props} />
    </>
  ),
);
CardMetaLabel.displayName = "CardMetaLabel";

/**
 * The fact itself, in the text colour and semibold — the primary colour in a
 * `tone="primary"` item.
 */
const CardMetaValue = React.forwardRef<HTMLSpanElement, React.ComponentProps<"span">>(
  ({ className, ...props }, ref) => (
    <>
      {" "}
      <span
        ref={ref}
        data-slot="card-meta-value"
        className={cn("font-semibold text-on-surface group-data-[tone=primary]/card-meta-item:text-primary", className)}
        {...props}
      />
    </>
  ),
);
CardMetaValue.displayName = "CardMetaValue";

/**
 * The card's body, at the card's inset (24px, 12px in a `size="sm"` card) on the sides and the
 * bottom. On top it has none under a `CardHeader`, which brings its own, and the card's inset
 * after a `CardStrip`, whose hairline would otherwise touch the content (0.146.0). In a hairline
 * card (one with a `CardBand`) it takes the band's side inset (20px) and grows, so the
 * `CardFooter` sits at the bottom.
 */
const CardContent = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-content"
      className={cn(
        // The top inset comes through a variable the strip's next sibling sets, so a caller's
        // `p-0` (the flush pattern) or `pt-0` still replaces it; each content resets it for its own.
        // Content that opens the card (no header above it) is inset at the top like at its sides.
        "p-[var(--card-inset,--spacing(6))] pt-[var(--card-content-top)] [--card-content-top:0px] first:[--card-content-top:var(--card-inset,--spacing(6))] [[data-slot=card-strip]+&]:[--card-content-top:var(--card-inset,--spacing(6))]",
        "group-has-[>[data-slot=card-band]]/card:flex-1 group-has-[>[data-slot=card-band]]/card:px-5 group-has-[>[data-slot=card-band]]/card:pb-4",
        className,
      )}
      {...props}
    />
  ),
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card-footer"
      className={cn(
        "flex items-center p-[var(--card-inset,--spacing(6))] pt-0",
        "group-has-[>[data-slot=card-band]]/card:mt-auto group-has-[>[data-slot=card-band]]/card:gap-2 group-has-[>[data-slot=card-band]]/card:px-5 group-has-[>[data-slot=card-band]]/card:pb-4",
        className,
      )}
      {...props}
    />
  ),
);
CardFooter.displayName = "CardFooter";

export {
  Card,
  CardBand,
  CardHairline,
  CardStrip,
  CardHeader,
  CardMeta,
  CardMetaList,
  CardMetaItem,
  CardMetaLabel,
  CardMetaValue,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
};
