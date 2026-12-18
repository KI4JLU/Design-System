import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus, Search } from "lucide-react";
import { expect, fn, userEvent } from "storybook/test";
import { PageHeader } from "./page-header";
import { Logo } from "./logo";
import { Button } from "./button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./input-group";
import { PageToolbar } from "./page-toolbar";

const meta = {
  title: "Primitives/PageHeader",
  component: PageHeader,
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    title: "Elemente",
    description: "Alle Elemente dieser Organisation.",
  },
  // The page's actions go into the PageToolbar under the header (PAG-01).
  render: (args) => (
    <div className="flex flex-col gap-stack-lg">
      <PageHeader {...args} />
      <PageToolbar
        actions={
          <>
            <Button variant="outline">Importieren</Button>
            <Button>
              <Plus width="1em" height="1em" aria-hidden />
              Element anlegen
            </Button>
          </>
        }
      />
    </div>
  ),
};

/** The page's toolbar, with search and action, comes right after the header, never inside it (PAG-01). */
export const WithToolbarRow: Story = {
  args: { title: "Team" },
  render: (args) => (
    <>
      <PageHeader {...args} />
      <PageToolbar
        search={
          <InputGroup>
            <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
            <InputGroupInput type="search" aria-label="Suchen" placeholder="Suchen…" />
          </InputGroup>
        }
        actions={<Button>Neu</Button>}
      />
    </>
  ),
};

/**
 * `headingLevel` sets the title's level in the document outline. The default
 * is `1`; here `2`, as a page needs that already carries its own `<h1>`. The
 * typography tokens do **not** depend on the level — the heading looks the
 * same at every level, it just sits at a different place in the outline.
 */
export const AtHeadingLevelTwo: Story = {
  args: {
    title: "Elemente",
    description: "Dieselbe Optik, eine Stufe tiefer im Outline.",
    headingLevel: 2,
  },
  play: async ({ canvasElement }) => {
    const heading = canvasElement.querySelector("h2");
    // Oracle: the element level itself, plus the resolved font size from
    // tokens.css (`--text-headline-md: 24px`) — the level must not change the
    // typography, and no `<h1>` may be produced any more.
    await expect(heading).not.toBeNull();
    await expect(canvasElement.querySelector("h1")).toBeNull();
    await expect(getComputedStyle(heading!).fontSize).toBe("24px");
    await expect(getComputedStyle(heading!).marginTop).toBe("0px");
  },
};

/**
 * `home`: a page outside the app shell (a legal page, reached signed in or
 * out) gets the app's logo above its title as a link home (`href`, here `/`)
 * — the same link however the page was reached, never a back button.
 *
 * `play` oracles [the accessible name and destination; the boxes; the
 * handler]: the link is named „Zu JLU RAG" and points at `/`, sits above the
 * heading, starts at its left edge, is at least 44px tall, and a click calls
 * `onClick` once.
 */
export const WithHome: Story = {
  args: {
    title: "Datenschutzerklärung",
    home: { logo: <Logo product="RAG" />, label: "Zu JLU RAG", href: "/", onClick: fn((e) => e.preventDefault()) },
  },
  play: async ({ args, canvas, canvasElement }) => {
    const link = canvas.getByRole("link", { name: "Zu JLU RAG" });
    await expect(link).toHaveAttribute("href", "/");
    const heading = canvasElement.querySelector("h1")!.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    await expect(box.bottom).toBeLessThanOrEqual(heading.top);
    await expect(box.left).toBeCloseTo(heading.left, 0);
    await expect(box.height).toBeGreaterThanOrEqual(44);
    await userEvent.click(link);
    await expect(args.home!.onClick).toHaveBeenCalledTimes(1);
  },
};
