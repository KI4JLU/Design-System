import * as React from "react";
import { cn } from "../lib/utils";
import { headingTag, nextHeadingLevel, type HeadingLevel } from "../lib/heading-level";
import { Container, type ContainerProps } from "../components/container";
import { PageHeader } from "../components/page-header";
import { PageToolbar } from "../components/page-toolbar";

export interface PageLayoutProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /**
   * Accessible name of the template's `region` landmark. Required: the
   * template is page content inside `AppShellLayout`'s `<main>`, and an
   * unnamed `<section>` is no landmark. Usually the page title's text.
   */
  label: string;
  /** The page's content, one block under the other; `PageSection` for runs under a heading. */
  children?: React.ReactNode;
  /** The page title (`PageHeader`). Omit it when the title lives elsewhere. */
  title?: React.ReactNode;
  /** Where the page title sits in the document outline, default `1`. */
  headingLevel?: HeadingLevel;
  /** Muted line under the title. */
  description?: React.ReactNode;
  /** `PageToolbar`'s start side: what narrows the page (`FilterChips`). */
  filters?: React.ReactNode;
  /** `PageToolbar`'s end side: toggles first, the primary action last. */
  toolbarActions?: React.ReactNode;
  /** The page column's width (`Container` size), default `page`. */
  size?: ContainerProps["size"];
}

/**
 * A page that is neither a grid nor a table — a feed, a list of sections, a
 * form: the page column (`Container`, the page margins above and below),
 * `PageHeader`, `PageToolbar`, then `children` one under the other at the
 * page rhythm (`stack-lg`). The same frame as `GridLayout`, with the content
 * left to the page. Page **content**: hang it into `AppShellLayout` as
 * `children`.
 *
 * Runs of content under a small heading („Heute", „Gestern") are
 * `PageSection`s — they take the heading level under the page title.
 */
const PageLayout = React.forwardRef<HTMLElement, PageLayoutProps>(
  (
    { className, label, title, headingLevel = 1, description, filters, toolbarActions, size, children, ...props },
    ref,
  ) => (
    <section
      ref={ref}
      aria-label={label}
      data-slot="page-layout"
      className={cn("flex flex-col", className)}
      {...props}
    >
      <PageLevelContext.Provider value={headingLevel}>
        <Container size={size} className="flex flex-col gap-stack-lg py-gutter md:py-margin-page">
          {title !== undefined && (
            <PageHeader title={title} headingLevel={headingLevel} description={description} />
          )}
          <PageToolbar filters={filters} actions={toolbarActions} />
          {children}
        </Container>
      </PageLevelContext.Provider>
    </section>
  ),
);
PageLayout.displayName = "PageLayout";

/** The page title's level, so a `PageSection` heading takes the next one. */
const PageLevelContext = React.createContext<HeadingLevel>(1);

export interface PageSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The section's small heading („Heute"). */
  heading: React.ReactNode;
  /** Its level; default the one under the page title. */
  headingLevel?: HeadingLevel;
}

/**
 * One run of a page's content under a small heading — the same heading as a
 * `GridLayout` group („Favoriten"): muted, semibold, body-small. A `<section>`
 * named by its heading. In a `PageLayout` the heading takes the level under
 * the page title.
 */
const PageSection = React.forwardRef<HTMLElement, PageSectionProps>(
  ({ className, heading, headingLevel, children, ...props }, ref) => {
    const pageLevel = React.useContext(PageLevelContext);
    const Heading = headingTag(headingLevel ?? nextHeadingLevel(pageLevel));
    const id = React.useId();
    return (
      <section
        ref={ref}
        aria-labelledby={id}
        data-slot="page-section"
        className={cn("flex flex-col gap-stack-sm", className)}
        {...props}
      >
        <Heading id={id} className="m-0 text-sm font-semibold text-on-surface-variant">
          {heading}
        </Heading>
        {children}
      </section>
    );
  },
);
PageSection.displayName = "PageSection";

export { PageLayout, PageSection };
