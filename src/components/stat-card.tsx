import * as React from "react";
import { cn } from "../lib/utils";
import { Card, CardContent } from "./card";
import { cardFillHoverClassName, cardSurfaceClassName } from "./card-variants";
import { IconTile } from "./icon-tile";

export type StatCardTone =
  "neutral" | "success" | "warning" | "caution" | "error";

export interface StatCardProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "children"
> {
  /** What the figure counts ("Runs today"), small, over it. */
  label: React.ReactNode;
  /** The figure itself, large (`text-stat-lg`). Any content: a `Skeleton` while it loads. */
  value: React.ReactNode;
  /** A line under the figure: a trend `Badge`, a short note. */
  sub?: React.ReactNode;
  /** An icon at the end, in a tile (`IconTile size="xl"`). Decorative: the label says it. */
  icon?: React.ReactNode;
  /**
   * The status, in the icon's tile only — the card keeps its own surface (no fill in the tone).
   * Default `neutral`.
   */
  tone?: StatCardTone;
  /** A clickable card that can't be pressed now (also passed on by a disabled Radix trigger). */
  disabled?: boolean;
}

/**
 * A figure of a dashboard's stats row (`DashboardLayout stats`, 0.149.0): a label over a large
 * value, an optional line under it, an icon tile at the end in a status tone. Requested by the
 * factory board, so a page need not put classes on `Card` (CMP-02).
 *
 * Clickable when it gets `onClick` — also as a Radix trigger (`<PopoverTrigger asChild>`, which
 * passes it): the card is then a native `button` (the keyboard, `disabled` and a held Space work
 * as on any button) with the card's surface and the flat hover of a nav row
 * (`cardFillHoverClassName`), kept while its popover is open. Without `onClick` it is a `Card`.
 */
const StatCard = React.forwardRef<HTMLElement, StatCardProps>(
  (
    {
      label,
      value,
      sub,
      icon,
      tone = "neutral",
      onClick,
      disabled,
      className,
      ...props
    },
    ref,
  ) => {
    const body = (
      <CardContent className="flex items-center justify-between gap-4">
        {/* `div`s, not `p`s: a value can be block content (a `Skeleton` while it loads). */}
        <div className="flex min-w-0 flex-col gap-1">
          <div
            data-slot="stat-card-label"
            className="text-sm text-on-surface-variant"
          >
            {label}
          </div>
          <div
            data-slot="stat-card-value"
            className="font-stat-lg text-stat-lg text-on-surface"
          >
            {value}
          </div>
          {sub != null && <div data-slot="stat-card-sub">{sub}</div>}
        </div>
        {icon != null && (
          <IconTile tone={tone} size="xl">
            {icon}
          </IconTile>
        )}
      </CardContent>
    );

    if (onClick == null) {
      return (
        <Card
          ref={ref as React.Ref<HTMLDivElement>}
          data-slot="stat-card"
          data-tone={tone}
          className={className}
          {...(props as React.HTMLAttributes<HTMLDivElement>)}
        >
          {body}
        </Card>
      );
    }
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        data-slot="stat-card"
        data-tone={tone}
        data-size="default"
        disabled={disabled}
        onClick={onClick}
        className={cn(
          cardSurfaceClassName,
          cardFillHoverClassName,
          "block w-full cursor-pointer text-start outline-none focus-visible:ring-2 focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent",
          className,
        )}
        {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {body}
      </button>
    );
  },
);
StatCard.displayName = "StatCard";

export { StatCard };
