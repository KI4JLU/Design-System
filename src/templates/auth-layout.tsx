import * as React from "react";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { headingTag, type HeadingLevel } from "../lib/heading-level";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "../components/card";
import { Stack } from "../components/stack";
import { authLayoutVariants } from "./auth-layout-variants";

/**
 * Template „Login/Auth": a single centered card on the page surface —
 * optional logo above, title/description in the card header, the form as
 * `children`, muted links (password reset, registration) in `footer`.
 * Fills the viewport height and keeps token page margins on small screens.
 * The form logic itself stays with the consumer.
 *
 * **Who owns the page heading here.** `title` is required, but by default it
 * lands in `CardTitle`'s `div` and contributes **no** heading to the outline —
 * so the page's `<h1>` is the call site's until it says otherwise. That
 * default is not a preference: one shipping consumer already passes its own
 * `<h1>` element *into* the `title` slot (JustRAG's `Login.tsx`, precisely
 * because the slot was not a heading), and a heading added here by default
 * would nest an `<h1>` inside an `<h1>`. Set `headingLevel` to hand the
 * heading to the template — that call site can then pass plain text and drop
 * its wrapper. The rule and the per-template defaults are in
 * `docs/COMPONENT_GUIDELINES.md` → „Page headings: who owns them".
 *
 * `width` sizes the centered column: `default` (448px) for a login form,
 * `prose` (672px) for long-form page copy such as terms of use or an
 * accessibility statement. It is a prop and not a `className` because the
 * constraint sits on the inner column, which `className` — merging into the
 * root element — cannot reach; see `auth-layout-variants.ts` for why those two
 * steps and no others.
 */
export interface AuthLayoutProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof authLayoutVariants> {
  /** The sign-in content: one single sign-on button, or the fields of a local account. */
  children?: React.ReactNode;
  /** Width of the column: `default` (448px) for a form, `prose` (672px) for long text. */
  width?: VariantProps<typeof authLayoutVariants>["width"];
  /** Brand block centered above the card. */
  logo?: React.ReactNode;
  /**
   * Card heading (e.g. „Anmelden"). Without `headingLevel` this is **styled
   * text, not a heading** — see the component doc above.
   */
  title: React.ReactNode;
  /**
   * Level of `title` in the document outline, `1`–`6`. **Omitted by default**,
   * and then the title stays inside `CardTitle`'s `div` exactly as before — a
   * consumer passing no new prop sees no change at all.
   *
   * Set it (normally `1` — an auth page owns its viewport, so nothing above it
   * carries an `<h1>`) to let the template render the heading, and pass plain
   * text as `title` rather than your own element.
   */
  headingLevel?: HeadingLevel;
  /** Muted line under the title. */
  description?: React.ReactNode;
  /** Muted centered area below the card (links: „Passwort vergessen?" …). */
  footer?: React.ReactNode;
  /**
   * The page's fixed links at the very bottom (Impressum, Datenschutz, …):
   * small muted links spaced apart, wrapping onto further lines on a narrow
   * screen rather than running out of it. No „·" separators: on a wrapped
   * line one would start the row. Each is a real link (`href`), so it opens
   * in a new tab on a modified click and offers „Copy link"; `onClick` hands a
   * plain click to the app's router. Rendered as a `nav` named `linksLabel`.
   *
   * @slot
   */
  links?: AuthLayoutLink[];
  /** Accessible name of the links' `nav`. Default „Rechtliches". */
  linksLabel?: string;
}

/** One of `AuthLayout`'s bottom links. */
export interface AuthLayoutLink {
  label: React.ReactNode;
  href: string;
  /** Open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). */
  newTab?: boolean;
  /** For client-side routing: call `preventDefault()` on a plain click and navigate. */
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

const linkClass =
  "inline-flex min-h-11 items-center rounded-[var(--ui-radius-control)] px-2 text-xs text-on-surface-variant no-underline underline-offset-4 hover:text-on-surface hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring";

function AuthLayoutLinks({ links, label }: { links: AuthLayoutLink[]; label: string }) {
  return (
    <nav aria-label={label} data-slot="auth-layout-links">
      <ul className="m-0 flex list-none flex-wrap items-center justify-center gap-x-3 p-0">
        {links.map((link, i) => (
          <li key={i} className="flex">
            <a
              className={linkClass}
              href={link.href}
              onClick={link.onClick}
              {...(link.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Login/auth pages: a centered card on the page surface — the logo above it,
 * title/description in the card header, the sign-in content as `children`, and
 * muted links below. The auth logic (OIDC redirect, submit, validation) stays
 * in the app.
 */
const AuthLayout = React.forwardRef<HTMLDivElement, AuthLayoutProps>(
  (
    {
      className,
      logo,
      title,
      headingLevel,
      description,
      footer,
      links,
      linksLabel = "Rechtliches",
      width,
      children,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      className={cn(
        "flex min-h-dvh flex-col items-center justify-center bg-surface px-gutter py-margin-page",
        className,
      )}
      {...props}
    >
      <Stack gap="lg" className={authLayoutVariants({ width })}>
        {logo && <div className="flex justify-center">{logo}</div>}
        <Card>
          <CardHeader className="text-center">
            <AuthLayoutTitle headingLevel={headingLevel}>{title}</AuthLayoutTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>
        {footer && (
          <div className="text-center text-sm text-on-surface-variant">{footer}</div>
        )}
        {links && links.length > 0 && <AuthLayoutLinks links={links} label={linksLabel} />}
      </Stack>
    </div>
  ),
);
AuthLayout.displayName = "AuthLayout";

/**
 * The two shapes of the card title, split out so the branch is readable and
 * so the „no `headingLevel`" path is visibly the untouched original: a plain
 * `CardTitle`, no heading, no extra class. With a level it is the same
 * `CardTitle` handed a heading element through `asChild`, so the typography
 * comes from the one place that owns it.
 */
function AuthLayoutTitle({
  headingLevel,
  children,
}: {
  headingLevel?: HeadingLevel;
  children: React.ReactNode;
}) {
  if (headingLevel === undefined) {
    return <CardTitle>{children}</CardTitle>;
  }
  // `createElement` and not `<Heading>`: assigning the tag name to a
  // capitalised variable inside a component body trips
  // `react-hooks/static-components`, whose concern — a component identity that
  // changes every render resets its state — cannot apply to an intrinsic tag
  // name, which has no state. This is the rewrite rather than a suppression.
  return (
    <CardTitle asChild>
      {React.createElement(headingTag(headingLevel), null, children)}
    </CardTitle>
  );
}

export { AuthLayout };
