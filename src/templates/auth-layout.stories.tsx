import type { Meta, StoryObj } from "@storybook/react-vite";
import { KeyRound } from "lucide-react";
import { expect, within } from "storybook/test";
import { AuthLayout } from "./auth-layout";
import { Logo } from "../components/logo";
import { Button } from "../components/button";
import { Stack } from "../components/stack";
import { FormControl, FormItem, FormLabel } from "../components/form";
import { Input } from "../components/input";
import { Slot, TemplateAnatomy } from "../docs/template-anatomy";
import { showsEverySlot } from "../test/fixtures/anatomy";

const meta = {
  title: "Templates/AuthLayout",
  component: AuthLayout,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AuthLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

const brand = <Logo product="App" size="lg" />;

// Elements, not strings: the „Slots" toggle marks elements inside a structure.
const legalLinks = ["Legal notice", "Terms of use", "Privacy", "Accessibility"].map((label) => ({
  label: <>{label}</>,
  href: `#${label.toLowerCase().replace(" ", "-")}`,
}));

/** Every slot with its name on it. */
export const Anatomy: Story = {
  args: { title: "Anatomy" },
  render: () => (
    <TemplateAnatomy
      template={AuthLayout}
      views={[{ props: { linksLabel: "Legal", links: [1, 2].map((n) => ({ label: <Slot name="links.label" />, href: `#${n}` })) } }]}
    />
  ),
  play: showsEverySlot(AuthLayout),
};

/**
 * The standard case: single sign-on via OIDC/Keycloak — a single primary
 * button that redirects to the identity provider. No local fields; the
 * redirect (`window.location`/router) belongs in the app.
 */
export const Example: Story = {
  args: {
    logo: brand,
    title: "Sign in",
    description: "With your JLU account, through single sign-on.",
    children: (
      <Button className="w-full">
        <KeyRound width="1em" height="1em" aria-hidden />
        Sign in with your JLU account
      </Button>
    ),
    footer: (
      <span>
        Trouble signing in?{" "}
        <a href="#help" className="underline underline-offset-4 hover:text-on-surface">
          Get help
        </a>
      </span>
    ),
    links: legalLinks,
    linksLabel: "Legal",
  },
};

/** Error state: the field says what is wrong. */
export const WithFieldError: Story = {
  args: {
    title: "Sign in",
    children: (
      <Stack gap="md">
        <FormItem error="This password is not correct.">
          <FormLabel>Password</FormLabel>
          <FormControl>
            <Input type="password" autoComplete="current-password" />
          </FormControl>
        </FormItem>
        <Button className="w-full">Try again</Button>
      </Stack>
    ),
  },
};

/**
 * Legal text for the `width="prose"` stories — deliberately long, because
 * length is exactly the case where `max-w-md` failed. A number in the test
 * proves the width; whether the text in it is *readable* is for the eye to
 * judge.
 */
const legalProse = (
  <Stack gap="md">
    <p className="text-on-surface">
      These terms govern how members of Justus Liebig University Giessen use this app. By signing in with a JLU
      account you accept them. They apply to every service you can reach from here, whether you use the website, a
      programming interface or an embedded widget.
    </p>
    <p className="text-on-surface">
      You may use the app for research, teaching and administration only. Do not pass your account on to anyone else,
      not even within your own department. You remain responsible for what you put into the app. Process personal data
      only as far as the purpose at hand requires it.
    </p>
    <p className="text-on-surface">
      The services are offered without a guarantee of availability. Maintenance is announced beforehand where it can be
      planned. There is no claim to permanent storage of what you put in; keep your own copy of your results.
    </p>
    <p className="text-on-surface">
      Access can be suspended without notice if these terms are violated. Changes are published on this page, and using
      the app after a change counts as agreement. German law applies.
    </p>
  </Stack>
);

/**
 * The width limit sits on `AuthLayout`'s **inner** column — the root element,
 * which a caller's `className` flows into, has none. That is exactly why the
 * `width` prop exists. The measurement therefore has to reach this one
 * element: the root's only child. Coupling to the inner structure is
 * intentional here — it is the reason for the prop and wouldn't be measurable
 * from outside.
 */
function readColumn(canvasElement: HTMLElement): Element {
  const root = canvasElement.querySelector("[data-testid='auth-root']");
  const column = root?.firstElementChild;
  if (!column) throw new Error("AuthLayout column not found");
  return column;
}

/**
 * The case that made this prop necessary: a legal page (terms of use,
 * accessibility statement, privacy policy) in the auth template.
 * `width="prose"` gives the column 672px instead of a sign-in form's 448px.
 */
export const LegalPage: Story = {
  args: {
    width: "prose",
    title: "Terms of use",
    description: "As of 1 September 2026",
    children: legalProse,
    footer: (
      <a href="#legal-notice" className="underline underline-offset-4 hover:text-on-surface">
        Legal notice
      </a>
    ),
  },
  render: (args) => <AuthLayout {...args} data-testid="auth-root" />,
  play: async ({ canvasElement }) => {
    // Oracle: Tailwind's published scale, not this component.
    // `max-w-2xl` is 42rem, so 672px at a 16px root size — Chromium's CSS
    // engine resolves it; only the result is queried here.
    await expect(getComputedStyle(readColumn(canvasElement)).maxWidth).toBe("672px");
  },
};

/**
 * The same legal text at the default width — **the rejected state**, kept as
 * a story on purpose so the two widths can be judged side by side. At the
 * same time it pins the default width to 448px, so existing sign-in pages
 * don't shift.
 */
export const LegalPageAtDefaultWidth: Story = {
  args: {
    title: "Terms of use",
    description: "For comparison: the same page without width=\"prose\"",
    children: legalProse,
  },
  render: (args) => <AuthLayout {...args} data-testid="auth-root" />,
  play: async ({ canvasElement }) => {
    // `max-w-md` = 28rem = 448px, again from Tailwind's scale.
    await expect(getComputedStyle(readColumn(canvasElement)).maxWidth).toBe("448px");
  },
};

/**
 * **`headingLevel` — the title as a real heading.** Without the prop, `title`
 * lands in `CardTitle` and is therefore *not* a heading: the page has no
 * `<h1>` unless the caller brings one. That is the default and stays so,
 * because a consumer puts its own `<h1>` element **into** the slot for exactly
 * that reason — an `<h1>` generated automatically here would nest one inside
 * the other.
 *
 * With `headingLevel={1}` the template takes over the heading (via
 * `CardTitle asChild`, so the typography stays the same), and the caller only
 * passes text.
 *
 * This is `Example` with one more arg, so it reuses that story's body. It stays
 * a separate story because `Example` has to keep showing the default (no
 * heading), and this `play` function pins the `headingLevel` case.
 */
export const TitleAsHeading: Story = {
  ...Example,
  args: { ...Example.args, headingLevel: 1 },
  play: async ({ canvasElement }) => {
    const heading = canvasElement.querySelector("h1");
    await expect(heading).not.toBeNull();
    await expect(heading!.textContent).toBe("Sign in");
    // Oracle: the font size from tokens.css (`--text-headline-md: 24px`) —
    // it still comes from `CardTitle`, not from a copy at the call site.
    await expect(getComputedStyle(heading!).fontSize).toBe("24px");
    await expect(getComputedStyle(heading!).marginTop).toBe("0px");
    // And the heading is the element `CardTitle` styled — not a bare `<h1>`
    // in an extra `<div>`. A size measurement alone can't tell the two apart
    // (the size would be inherited), so as an exception the class is checked
    // here: only `asChild` puts it on the heading element itself.
    await expect(heading!.className).toContain("font-headline-md");
  },
};

/**
 * **The bottom links on a phone** (320px): they wrap onto a second line
 * instead of running out of the screen.
 *
 * `play` oracles [the boxes; scroll vs. client width]: every link lies inside
 * the viewport frame, they take more than one line, and the frame does not
 * scroll sideways.
 */
export const LinksOnAPhone: Story = {
  args: {
    title: "Welcome",
    headingLevel: 1,
    logo: brand,
    links: legalLinks,
    linksLabel: "Legal",
    children: <Button className="w-full">Sign in</Button>,
  },
  render: (args) => (
    <div data-slot="phone" className="w-[320px] overflow-hidden">
      <AuthLayout {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>("[data-slot='phone']")!;
    const box = frame.getBoundingClientRect();
    const nav = canvas.getByRole("navigation", { name: "Legal" });
    const links = within(nav).getAllByRole("link");
    await expect(links).toHaveLength(4);
    for (const link of links) {
      const r = link.getBoundingClientRect();
      await expect(r.left).toBeGreaterThanOrEqual(box.left);
      await expect(r.right).toBeLessThanOrEqual(box.right);
    }
    const tops = new Set(links.map((l) => Math.round(l.getBoundingClientRect().top)));
    await expect(tops.size).toBeGreaterThan(1);
    await expect(frame.scrollWidth).toBeLessThanOrEqual(frame.clientWidth);
  },
};
