import * as React from "react";
import { cn } from "../lib/utils";
import { headingTag, type HeadingLevel } from "../lib/heading-level";

/**
 * The way home from a page that stands outside the app shell (a legal page,
 * reached signed in or signed out): the app's logo as a link above the title.
 * The same link however the page was reached, so it names the app, not the
 * page the user came from.
 */
export interface PageHeaderHome {
  /** The app's wordmark, usually the DS `Logo`. */
  logo: React.ReactNode;
  /** Accessible name of the link, e.g. „Zu JLU RAG" — replaces the logo text. */
  label: string;
  /** Where home is. Always set, so the link opens in a new tab like any other. */
  href: string;
  /** For client-side routing: call `preventDefault()` and navigate. */
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

export interface PageHeaderProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Page title. Rendered as a real heading — `headingLevel` picks which. */
  title: React.ReactNode;
  /** Muted line under the title. */
  description?: React.ReactNode;
  /**
   * A page outside the app shell (no sidebar, no logo of its own): the app's
   * logo as a link home, above the title. Never a back button beside the title.
   */
  home?: PageHeaderHome;
  /**
   * Right-aligned action area next to the title.
   *
   * Still rendered for existing call sites, so that every page puts its
   * controls in the same place — see `docs/COMPONENT_GUIDELINES.md` → „Page
   * header and toolbar". `DashboardLayout`, `TableLayout` and
   * `SectionedGridLayout` still pass their `actions` here and move first.
   *
   * @deprecated 0.107.0 — Put a page's actions into the `PageToolbar` under the
   * header: filters at the start, actions at the end. Removed in 0.145.0.
   */
  actions?: React.ReactNode;
  /**
   * Level of the title in the document outline, `1`–`6`. Default `1`: an
   * `<h1>`, which is what this component has always rendered, so no existing
   * call site moves.
   *
   * Pass `2` (or deeper) when the page around the header already has its own
   * `<h1>` — a template inside an admin frame or a CMS page is the normal
   * case, not an edge case, and two `<h1>`s on one page is a WCAG 1.3.1
   * defect. Only the element changes; the type tokens stay the same, so the
   * heading looks identical at every level.
   */
  headingLevel?: HeadingLevel;
}

/**
 * The top of a page: its title and an optional description. The page's
 * filters and actions go into a `PageToolbar` under it; the `actions` prop
 * (right of the title from md up, under it on mobile) is deprecated and stays
 * for existing call sites. The heading uses the headline
 * type tokens (mobile size below md). Optional `children` render as a
 * full-width row below title/actions — meant for tabs or filter toolbars.
 *
 * The title is always a **real heading element**; `headingLevel` says which
 * level it occupies (default `1`). See `docs/COMPONENT_GUIDELINES.md` →
 * „Page headings: who owns them" for the rule this follows and why the level
 * is the call site's decision rather than this component's.
 *
 * The `m-0` on the heading and the description is not cosmetic and must not be
 * removed: both elements have a non-zero **user-agent** margin (measured in
 * Chromium: `h1` 0.67em, `p` 1em), and a consuming app that reverts element
 * margins in `@layer base` — which any app keeping its own prose styling next
 * to Tailwind Preflight does — otherwise leaks that margin into this
 * component. One consumer measured 16.08 px on the heading and patched it from
 * the outside with `[&>header_h1]:m-0`. The utility sits in Tailwind's
 * `utilities` layer, so it changes nothing where Preflight is intact and it
 * wins against that revert as long as the revert is **layered**. Being layered
 * is the condition, not the `base` name: an unlayered declaration outranks
 * every layered one of equal importance, so a reset outside any `@layer`
 * defeats `m-0`. Long form in `docs/COMPONENT_GUIDELINES.md` → „Margins: a DS
 * component never leans on the consumer's reset".
 */
const PageHeader = React.forwardRef<HTMLElement, PageHeaderProps>(
  (
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- still rendered until removal
    { className, title, description, home, actions, headingLevel = 1, children, ...props },
    ref,
  ) => {
    const Heading = headingTag(headingLevel);
    return (
      <header
        ref={ref}
        className={cn("flex flex-col gap-stack-md", className)}
        {...props}
      >
        <div className="flex flex-col gap-stack-sm md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            {home && (
              <a
                href={home.href}
                onClick={home.onClick}
                aria-label={home.label}
                data-slot="page-header-home"
                className="mb-stack-lg inline-flex min-h-11 items-center self-start no-underline rounded-[var(--ui-radius-control)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                {home.logo}
              </a>
            )}
            <Heading className="m-0 font-headline-md text-headline-md-mobile text-on-surface md:text-headline-md">
              {title}
            </Heading>
            {description && (
              <p className="m-0 text-body-base text-on-surface-variant">{description}</p>
            )}
          </div>
          {actions && (
            <div className="flex shrink-0 flex-wrap items-center gap-stack-sm">{actions}</div>
          )}
        </div>
        {children}
      </header>
    );
  },
);
PageHeader.displayName = "PageHeader";

export { PageHeader };
