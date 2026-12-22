import * as React from "react";
import { Loader2 } from "lucide-react";
import { useRovingRows } from "../lib/use-roving-rows";
import { cn } from "../lib/utils";
import { ActionMenu, type ActionMenuItem } from "./action-menu";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { sidebarCardVariants, sidebarIconTileVariants } from "./sidebar-card-variants";
import { SidebarStatusGlyph } from "./sidebar-status";
import { sidebarStatusLabel, type SidebarItemStatus } from "./sidebar-status-label";

export type SidebarCardAction = ActionMenuItem;
export type SidebarSelectionTone = "default" | "destructive";

export interface SidebarCardProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "title"> {
  /** Leading glyph (an svg, or an emoji string), shown small and grey. */
  icon?: React.ReactNode;
  /** A short type label instead of a glyph ("PDF", "DOCX"), shown as a grey badge. Wins over `icon`. */
  iconText?: string;
  title: string;
  /**
   * Opens the item: the title button and a click anywhere on the card.
   * Without it the card is not openable (e.g. a source the user may see but
   * not download): the title is plain text — no button, not focusable — and
   * the card has no pointer cursor or hover fill. Checkbox, extras and the
   * actions menu stay as they are; in `selectionMode` a click on the card
   * still toggles the selection. The checkbox is the keyboard path there —
   * without `selectable` the title stays a button that toggles, so a
   * toggling card is never pointer-only.
   */
  onOpen?: () => void;
  /** Secondary lines under the title (status, errors, progress). */
  meta?: React.ReactNode;
  /** Inline controls before the checkbox (e.g. retry). */
  extra?: React.ReactNode;
  /**
   * A quiet mark in the trailing column that says something about the row at
   * rest (which area a chat belongs to): an icon, not a control. The ⋯ menu
   * takes its place while the row is hovered, holds focus or has its menu
   * open, so the two never stand side by side. Give it an accessible name
   * (`role="img"` + `aria-label`) if it carries meaning. Not shown beside an
   * `extra` or a checkbox, which hold the trailing column themselves.
   */
  indicator?: React.ReactNode;
  actions?: SidebarCardAction[];
  /** Accessible name prefix of the actions trigger: `${actionsLabel} ${title}`. */
  actionsLabel?: string;
  active?: boolean;
  /**
   * How the open row (`active`) shows. `primary` (default): the primary tint and a medium primary
   * title, as an active NavItem. `neutral`: a grey fill and the title as it is — a plain list of
   * documents whose open one should not shout (Claude's chat list).
   */
  activeTone?: "primary" | "neutral";
  /** Show the selection checkbox. */
  selectable?: boolean;
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  /** Accessible name prefix of the checkbox: `${selectLabel} ${title}`. */
  selectLabel?: string;
  /** Batch mode: a click toggles the selection instead of opening; menu and extras hide. */
  selectionMode?: boolean;
  /**
   * Greyed out: the item is there and fully usable, but currently left out of
   * something (a source excluded from the chat). Dims the tile, title and
   * meta; the checkbox, extras and actions menu keep full strength, since they
   * still work. Not a disabled state — clicks, focus and the menu behave as
   * without it.
   */
  muted?: boolean;
  /**
   * A failure on this row (an ingest that failed): the row is tinted in the
   * error colour and the message is its tooltip and accessible description —
   * no extra line, so the row stays one line. A selection tint wins.
   */
  error?: string;
  /**
   * Work in progress on this row (an ingest running or queued): the leading
   * tile becomes a spinner, and the text is its tooltip and accessible
   * description — no status line. An `error` wins.
   */
  busy?: string;
  /**
   * The state of the row's own work (a chat answer): its glyph takes the
   * leading slot in place of the icon, which only shows while there is
   * nothing to report (see SidebarItemStatus). Quieter than `busy`/`error`:
   * no tooltip and no row tint, so a hover preview on the row stays its only
   * popup. Name it with `statusLabel`. `busy` and `error` win.
   */
  status?: SidebarItemStatus;
  /**
   * What `status` says ("Antwort wird erstellt"): the accessible description
   * of the row's controls (the glyph is decorative). Without it the status's
   * German default ("Wird bearbeitet", "Wartet auf deine Antwort",
   * "Fehlgeschlagen", "Neu") is used.
   */
  statusLabel?: string;
  /**
   * Where the `status` glyph stands. `icon` (default): in the leading slot, in
   * place of the icon. `indicator`: in the trailing column as the row's
   * `indicator` (an explicit `indicator` wins), and the icon stays: for rows
   * whose icon says what they are, not what they do (an agent run).
   */
  statusSlot?: "icon" | "indicator";
  /**
   * What the selection is for. `destructive` = a delete selection: a ticked
   * card and its checkbox take the error colour instead of primary, so the
   * user sees what is about to go. Only matters in `selectionMode`.
   */
  selectionTone?: SidebarSelectionTone;
  titleTestId?: string;
}

const titleClass = "block w-full min-w-0 text-left text-sm text-on-surface";
// The title's text, inside the title: a long one fades out at the row's end
// instead of an ellipsis. The hover and current-row fades
// (`titleFadesUnderMenu`) replace this mask. On the text, not the title, so
// the title's focus ring is not masked with it.
const titleTextClass = "block overflow-hidden whitespace-nowrap [mask-image:linear-gradient(to_right,#000_calc(100%_-_1.5rem),transparent)]";
/** The current row's title: primary text, medium weight — as an active NavItem. */
const activeTextClass = "font-medium text-primary";
/**
 * The same colour as a muted SidebarRailItem, so card and rail agree: every
 * text in it `outline`, which still reads at 4.5:1. Not an opacity: half
 * strength would fall below that.
 */
const mutedClass = "text-outline **:text-outline";
/**
 * Muted on the current row's raised fill (`activeTone="neutral"`), where
 * `outline` falls short of 4.5:1 in dark: secondary text, still lighter than
 * the row's normal text.
 */
const mutedCurrentClass = "text-on-surface-variant **:text-on-surface-variant";

/**
 * The row's trailing column: every trailing control — the ⋯ trigger, an
 * `extra` button, the checkbox in its 32px box — and the selection bar's
 * buttons are 32px wide, on the row's 4px end inset, so they share one centre
 * line 20px from the edge.
 */
const trailingBox = "flex size-8 shrink-0 items-center justify-center";

/**
 * The row's ⋯ trigger: quiet, shown on hover / keyboard focus / open, always
 * without hover. Keyboard focus is `:focus-visible`, not focus-within: a row
 * that was pressed or dragged keeps focus, and its ⋯ must not stay behind.
 */
const revealOnHover = cn(
  // No fill of its own on hover: the row is already tinted, the glyph darkens.
  // 28px on the row's 4px end inset, centred in its 36px: 4px around, so its
  // corners are the row's less that inset (concentric).
  "size-7 rounded-[calc(var(--ui-radius-row)-0.25rem)] text-on-surface-variant hover:bg-transparent hover:text-on-surface",
  "opacity-0 group-hover/sidebar-card:opacity-100 group-focus-visible/sidebar-card:opacity-100 group-has-[:focus-visible]/sidebar-card:opacity-100",
  "data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100",
  // Open: no tinted box on the trigger — the ROW shows that its menu is open.
  "data-[state=open]:bg-transparent data-[state=open]:text-on-surface",
);

/**
 * The ⋯ trigger of a row with nothing else trailing: out of the flow, over
 * the end of the title, so a hidden control reserves no room and the title
 * runs to the row's edge. It has no fill of its own — the title fades out
 * under it instead (`titleFadesUnderMenu`) — and takes one only while the
 * pointer is on it or its menu is open. Same place as in the flow: 28px wide
 * on the row's 4px end inset. Without hover (touch) the trigger is always
 * visible, so it stays in the flow there and the title ends before it.
 */
const overTitle = cn(
  "absolute top-1/2 right-1 -translate-y-1/2",
  // On a hovered row, which has the hover tone itself: the raised hover.
  "hover:bg-hover-raised data-[state=open]:bg-hover-raised",
  "[@media(hover:none)]:static [@media(hover:none)]:translate-y-0",
);

/**
 * The title of such a row, while its ⋯ trigger shows (row hovered, focus
 * inside it, menu open): it fades to nothing over the stretch the trigger
 * stands on, so the glyph never sits on text. A mask, so it works on any row
 * colour. Only where there is hover — on touch the trigger is in the flow.
 */
// Written out in full three times: Tailwind finds class names by scanning the
// source text, so a name assembled from parts would compile to nothing.
const titleFadesUnderMenu = cn(
  "[@media(hover:hover)]:group-hover/sidebar-card:[mask-image:linear-gradient(to_right,#000_calc(100%_-_3.75rem),transparent_calc(100%_-_2rem))]",
  "[@media(hover:hover)]:group-focus-visible/sidebar-card:[mask-image:linear-gradient(to_right,#000_calc(100%_-_3.75rem),transparent_calc(100%_-_2rem))]",
  "[@media(hover:hover)]:group-has-[:focus-visible]/sidebar-card:[mask-image:linear-gradient(to_right,#000_calc(100%_-_3.75rem),transparent_calc(100%_-_2rem))]",
  "[@media(hover:hover)]:group-has-[>button[data-state=open]]/sidebar-card:[mask-image:linear-gradient(to_right,#000_calc(100%_-_3.75rem),transparent_calc(100%_-_2rem))]",
);

/**
 * The current row (`active`) keeps its ⋯ showing without hover: the trigger,
 * the title's fade under it and the indicator giving way to it, at rest.
 */
const activeShowsMenu = {
  trigger: "opacity-100",
  title: "[@media(hover:hover)]:[mask-image:linear-gradient(to_right,#000_calc(100%_-_3.75rem),transparent_calc(100%_-_2rem))]",
  indicator: "[@media(hover:hover)]:opacity-0",
};

/**
 * The `indicator` of a row with a ⋯ menu: gone while the trigger shows (row
 * hovered, focus inside it, menu open), which stands exactly on it. Only
 * where there is hover — on touch the trigger is in the flow, beside it.
 * It is a mark, not a target: it has no hover of its own to hang a tooltip on.
 */
// Written out in full three times, as above: Tailwind scans the source text.
const indicatorYieldsToMenu = cn(
  // Under the trigger it must not take the trigger's clicks: an element with
  // an opacity paints above the positioned trigger before it in the row.
  "[@media(hover:hover)]:pointer-events-none",
  "[@media(hover:hover)]:group-hover/sidebar-card:opacity-0",
  "[@media(hover:hover)]:group-focus-visible/sidebar-card:opacity-0",
  "[@media(hover:hover)]:group-has-[:focus-visible]/sidebar-card:opacity-0",
  "[@media(hover:hover)]:group-has-[>button[data-state=open]]/sidebar-card:opacity-0",
);

/** A click that landed on one of the card's own controls — or on its portaled
 *  menu, whose React events still bubble through the card. */
const isControlClick = (e: React.MouseEvent) =>
  (e.target as HTMLElement).closest(
    'button, a, input, [role="checkbox"], [role="menu"], [role="menuitem"]',
  ) !== null;

/**
 * The row of a side panel — a chat in a history list, a source in a sources
 * list. Icon · title (+ meta) · extra · checkbox · actions menu, or an
 * `indicator` the menu stands over. A flat row:
 * no border or shadow, a quiet fill on hover, a primary tint while active.
 * The ⋯ menu stays out of sight until the row is hovered, holds keyboard
 * focus or has the menu open — and is always shown where there is no hover
 * (touch).
 *
 * The whole card is the pointer target; the title button is the keyboard
 * path, and clicks on the card's own controls are left to them. Without
 * `onOpen` the card is display-only (see the prop). Forwards ref
 * and props to the `<li>`, so it can be a Radix `asChild` trigger (a hover
 * preview). Render it inside a `<ul>`.
 */
const SidebarCard = React.forwardRef<HTMLLIElement, SidebarCardProps>(
  (
    {
      icon, iconText, title, onOpen, meta, extra, indicator, actions, actionsLabel,
      active, activeTone = "primary", selectable, selected = false, onSelectedChange, selectLabel,
      selectionMode, muted, error, busy, status: workStatus, statusLabel, statusSlot = "icon", selectionTone = "default", titleTestId, className, onClick, ...rest
    },
    ref,
  ) => {
    const toggles = !!selectionMode && !!onSelectedChange;
    const activate = () => (toggles ? onSelectedChange?.(!selected) : onOpen?.());
    // Display-only: nothing happens on a click, so nothing may look clickable.
    const interactive = toggles || !!onOpen;
    // The title is the keyboard path unless the checkbox already is one.
    const titleIsButton = !!onOpen || (toggles && !selectable);
    // The error message describes the row's focusable controls (title, checkbox).
    const errorId = React.useId();
    const status = error ?? busy;
    const spinning = !error && !!busy;
    const shownStatus = error || busy ? undefined : workStatus;
    const quiet = shownStatus ? statusLabel || sidebarStatusLabel[shownStatus] : undefined;
    const description = [status, quiet].filter(Boolean).join(" · ");
    const describedBy = description ? errorId : undefined;
    const glyph = spinning
      ? <Loader2 className="animate-spin motion-reduce:animate-none" />
      : shownStatus && statusSlot === "icon" ? <SidebarStatusGlyph status={shownStatus} /> : (iconText ?? icon);
    const mutedTone = muted && (active && activeTone === "neutral" ? mutedCurrentClass : mutedClass);
    const leadingStatus = statusSlot === "icon" ? shownStatus : undefined;
    const trailingStatus = shownStatus && statusSlot === "indicator" ? <SidebarStatusGlyph status={shownStatus} /> : undefined;
    // A conditional indicator (`done && <Check />`) that is off leaves the column to the glyph.
    const indicatorShown = indicator != null && indicator !== false ? indicator : trailingStatus;
    const planeClick = (e: React.MouseEvent<HTMLLIElement>) => {
      onClick?.(e);
      if (!interactive || e.defaultPrevented || isControlClick(e)) return;
      activate();
    };

    // The ⋯ alone at the row's end lies over the title (see `overTitle`);
    // beside a checkbox or an `extra` it keeps its place in the trailing column.
    const hasMenu = !selectionMode && !!actions?.length;
    // The indicator holds the trailing column unless an extra or a checkbox does.
    const showIndicator = indicatorShown != null && !extra && !selectable && !selectionMode;
    const menuOverIndicator = hasMenu && showIndicator;
    const menuOverTitle = hasMenu && !extra && !selectable && !showIndicator;
    const row = (
      // Whole-plane click is a pointer convenience; the title button is the keyboard path.
      <li
        ref={ref}
        data-slot="sidebar-card"
        data-menu={menuOverTitle ? "over-title" : undefined}
        data-static={onOpen ? undefined : ""}
        data-muted={muted ? "" : undefined}
        data-error={error ? "" : undefined}
        aria-busy={spinning || shownStatus === "running" || undefined}
        className={cn(
          sidebarCardVariants({
            state: selectionMode && selected
              ? (selectionTone === "destructive" ? "marked" : "active")
              : active ? (activeTone === "neutral" ? "current" : "active") : error ? "marked" : "idle",
            interactive,
          }),
          (menuOverTitle || menuOverIndicator) && "relative",
          className,
        )}
        onClick={planeClick}
        {...rest}
      >
        {/* No glyph, no slot: a row without an icon starts its title at the row's inset. */}
        {glyph != null && glyph !== false && (
          <span
            aria-hidden="true"
            data-slot="sidebar-card-icon"
            data-status={leadingStatus ?? (spinning ? "running" : undefined)}
            className={cn(sidebarIconTileVariants({ kind: iconText && !spinning && !leadingStatus ? "text" : "icon" }), active && activeTone === "primary" && "text-primary", interactive && "group-hover/sidebar-card:text-primary", mutedTone)}
          >
            {glyph}
          </span>
        )}
        <div className={cn("min-w-0 flex-1", mutedTone)}>
          {titleIsButton ? (
            <button
              type="button"
              data-testid={titleTestId}
              onClick={activate}
              aria-current={active ? "true" : undefined}
              aria-describedby={describedBy}
              className={cn(titleClass, active && activeTone === "primary" && activeTextClass, "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring")}
            >
              <span data-slot="sidebar-card-title-text" className={cn(titleTextClass, menuOverTitle && titleFadesUnderMenu, menuOverTitle && active && activeShowsMenu.title)}>{title}</span>
            </button>
          ) : (
            <span
              data-testid={titleTestId}
              aria-current={active ? "true" : undefined}
              className={cn(titleClass, active && activeTone === "primary" && activeTextClass)}
            >
              <span data-slot="sidebar-card-title-text" className={cn(titleTextClass, menuOverTitle && titleFadesUnderMenu, menuOverTitle && active && activeShowsMenu.title)}>{title}</span>
            </span>
          )}
          {description && <span id={errorId} className="sr-only">{description}</span>}
          <div data-slot="sidebar-card-meta">{meta}</div>
        </div>
        {selectable && (
          <span className={trailingBox}>
            <Checkbox
              className="size-4 rounded-[4px]"
              tone={selectionMode ? selectionTone : "default"}
              checked={selected}
              onCheckedChange={(c) => onSelectedChange?.(c === true)}
              aria-label={selectLabel ? `${selectLabel} ${title}` : title}
              aria-describedby={describedBy}
            />
          </span>
        )}
        {!selectionMode && actions && actions.length > 0 && (
          <ActionMenu
            actions={actions}
            label={actionsLabel ? `${actionsLabel} ${title}` : title}
            triggerClassName={cn(revealOnHover, active && activeShowsMenu.trigger, (menuOverTitle || menuOverIndicator) && overTitle)}
          />
        )}
        {/* Last: a visible extra (retry) holds the trailing column the
            checkbox takes in selection mode, the hover-only ⋯ to its left. */}
        {!selectionMode && extra}
        {/* In the trailing column, where the ⋯ trigger stands over it. */}
        {showIndicator && (
          <span
            data-slot="sidebar-card-indicator"
            className={cn(trailingBox, "text-outline transition-opacity [&>svg]:size-4 [[data-density=compact]_&]:justify-end", menuOverIndicator && indicatorYieldsToMenu, menuOverIndicator && active && activeShowsMenu.indicator)}
          >
            {indicatorShown}
          </span>
        )}
      </li>
    );
    // An error or a running job: the DS Tooltip on the row (the sr-only text
    // above carries it for assistive tech; the tooltip is for the pointer).
    // Always wrapped, closed while there is no status, so a job starting or
    // finishing never remounts the row (focus, an open menu would be lost).
    return (
      <Tooltip open={status ? undefined : false}>
        <TooltipTrigger asChild>{row}</TooltipTrigger>
        {status && <TooltipContent side="bottom" align="start">{status}</TooltipContent>}
      </Tooltip>
    );
  },
);
SidebarCard.displayName = "SidebarCard";

export interface SidebarSelectionBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** e.g. "3 ausgewählt" */
  countLabel: string;
  /** The list's `iconSlot`, so the ✕ sits on the cards' leading column and the count on their titles. */
  iconSlot?: "icon" | "badge";
  onCancel: () => void;
  cancelLabel?: string;
  /** Batch actions, right-aligned (icon buttons). */
  children?: React.ReactNode;
}

/** The bar a side panel shows while its cards are in selection mode. */
const SidebarSelectionBar = React.forwardRef<HTMLDivElement, SidebarSelectionBarProps>(
  ({ countLabel, onCancel, cancelLabel = "Abbrechen", iconSlot = "icon", children, className, ...props }, ref) => {
    // The cards' geometry (sidebarCardVariants): 10px start inset, the icon
    // slot, a 10px gap, the title; trailing 32px controls on the 4px end
    // inset — so ✕, count and batch buttons line up with tile, title and
    // checkbox of the rows below.
    return (
      <div
        ref={ref}
        role="toolbar"
        data-icon-slot={iconSlot}
        className={cn(
          "flex min-h-9 items-center gap-2.5 rounded-[var(--ui-radius-row)] bg-surface-container-low py-0.5 pr-1 pl-2.5",
          className,
        )}
        {...props}
      >
        <Button
          variant="ghost"
          size="icon"
          data-slot="sidebar-selection-cancel"
          onClick={onCancel}
          aria-label={cancelLabel}
          title={cancelLabel}
          className="-my-1 h-7 w-4 shrink-0 p-0 in-data-[icon-slot=badge]:w-[30px]"
        >
          <span aria-hidden="true" className="text-base leading-none">×</span>
        </Button>
        <span className="min-w-0 flex-1 truncate text-sm text-on-surface-variant" aria-live="polite">{countLabel}</span>
        <span className="flex shrink-0 items-center gap-0.5 [&>button]:size-8 [&>button]:p-0">{children}</span>
      </div>
    );
  },
);
SidebarSelectionBar.displayName = "SidebarSelectionBar";

export interface SidebarCardListProps extends React.HTMLAttributes<HTMLUListElement> {
  /**
   * `badge`: every card's leading slot is as wide as a type badge (30px), so a
   * list that mixes badges ("PDF") and glyphs (a feed icon) keeps its titles
   * on one line. Default `icon`: the slot fits a 16px glyph.
   */
  iconSlot?: "icon" | "badge";
}

/**
 * The `<ul>` for SidebarCards: flat rows, 1px apart.
 *
 * **One Tab stop, arrow keys inside** (`useRovingRows`): `↑`/`↓` move between
 * the rows, `←`/`→` between a row's own controls, `Home`/`End` to the ends,
 * `Tab` leaves the list. Several lists that read as one (a history grouped by
 * day) sit inside an element marked `data-sidebar-card-groups`: the whole is
 * then one Tab stop and `↑`/`↓` run across all of them.
 */
const SidebarCardList = React.forwardRef<HTMLUListElement, SidebarCardListProps>(
  ({ iconSlot = "icon", className, onFocus, onKeyDown, ...props }, ref) => {
    const roving = useRovingRows<HTMLUListElement>();
    React.useImperativeHandle(ref, () => roving.ref.current as HTMLUListElement, [roving.ref]);
    return (
      <ul
        ref={roving.ref}
        data-slot="sidebar-card-list"
        data-icon-slot={iconSlot}
        className={cn("m-0 flex list-none flex-col gap-px p-0", className)}
        onFocus={(e) => {
          onFocus?.(e);
          roving.onFocus(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          roving.onKeyDown(e);
        }}
        {...props}
      />
    );
  },
);
SidebarCardList.displayName = "SidebarCardList";


export { SidebarCard, SidebarCardList, SidebarSelectionBar };
