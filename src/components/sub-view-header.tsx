import * as React from "react";
import { cn } from "../lib/utils";
import { headingTag, type HeadingLevel } from "../lib/heading-level";
import { BreadcrumbBack, type BreadcrumbBackProps } from "./breadcrumb";

/**
 * The way back to the parent level, as for `BreadcrumbBack`: its `trail` (and `labels` for another
 * language) and exactly one of `onClick` (a button) or `href` (a link).
 */
export type SubViewHeaderBack = Pick<BreadcrumbBackProps, "trail" | "labels"> &
  (
    | { onClick: NonNullable<BreadcrumbBackProps["onClick"]>; href?: never }
    | { href: string; onClick?: never }
  );

export interface SubViewHeaderProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "children"> {
  /** The sub-view's title. Rendered as a real heading — `headingLevel` picks which. */
  title: React.ReactNode;
  /** Muted line under the title: what the view is for, what happens on save. */
  description?: React.ReactNode;
  /** The way back to the parent level: its trail and either `onClick` or `href`. */
  back: SubViewHeaderBack;
  /**
   * Level of the title in the document outline. Default `3`: a sub-view sits inside a section
   * whose own title is an `<h2>` (a `SettingsDialog` section, a page's section). Only the element
   * changes; the look stays.
   */
  headingLevel?: HeadingLevel;
}

/**
 * The head of a sub-view — a form or detail view that replaces a list inside a settings section
 * or a page: `BreadcrumbBack` to the parent level, then the view's title and an optional
 * description. In a dialog the view's actions go to its footer, not here (see „Back navigation" in
 * `docs/COMPONENT_GUIDELINES.md`). In a `DialogHeader` use `BreadcrumbBack` with the
 * `DialogTitle` instead.
 */
const SubViewHeader = React.forwardRef<HTMLElement, SubViewHeaderProps>(
  ({ title, description, back, headingLevel = 3, className, ...props }, ref) => {
    const Heading = headingTag(headingLevel);
    return (
      <header
        ref={ref}
        data-slot="sub-view-header"
        className={cn("flex min-w-0 flex-col gap-1.5", className)}
        {...props}
      >
        <BreadcrumbBack {...back} />
        <Heading className="m-0 text-lg font-semibold text-on-surface">{title}</Heading>
        {description != null && description !== false && <p className="m-0 text-sm text-on-surface-variant">{description}</p>}
      </header>
    );
  },
);
SubViewHeader.displayName = "SubViewHeader";

export { SubViewHeader };
