import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleCheck, LoaderCircle, Lock, TrendingUp, TriangleAlert } from "lucide-react";
import { expect } from "storybook/test";
import { Badge } from "./badge";
import { Spinner } from "./spinner";

const meta = {
  title: "Components/Feedback/Badge",
  component: Badge,
  args: { children: "Status" },
  argTypes: {
    appearance: { control: "select", options: ["filled", "text"] },
    tone: {
      control: "select",
      options: ["neutral", "primary", "secondary", "success", "warning", "caution", "error", "info"],
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Filled pills: status labels, KPI deltas. */
export const Filled: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="neutral">Entwurf</Badge>
      <Badge tone="primary">Offen</Badge>
      <Badge tone="secondary">Neu</Badge>
      <Badge tone="success">
        <TrendingUp className="text-[14px]" width="1em" height="1em" aria-hidden />
        +14 %
      </Badge>
      <Badge tone="warning">Wartung</Badge>
      <Badge tone="caution">Zurückgezogen</Badge>
      <Badge tone="error">Fehler</Badge>
      <Badge tone="info">Beta</Badge>
    </div>
  ),
};

/**
 * Status dot (`dot`): live/online pills (connection status, channel chips).
 * The dot follows the tone's text color — decorative; the text carries the
 * meaning.
 */
export const WithDot: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge dot tone="success">
        Online
      </Badge>
      <Badge dot tone="neutral">
        Offline
      </Badge>
      <Badge dot tone="info">
        Verbunden
      </Badge>
      <Badge dot appearance="text" tone="success">
        Aktiv
      </Badge>
    </div>
  ),
};

/** Text chips: health checks and meta lines (icon + text in the tone color). */
export const TextAppearance: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <Badge appearance="text" tone="success">
        <CircleCheck className="text-[16px]" width="1em" height="1em" aria-hidden />
        Knowledge-Base verbunden
      </Badge>
      <Badge appearance="text" tone="warning">
        <TriangleAlert className="text-[16px]" width="1em" height="1em" aria-hidden />
        KB nicht gefunden
      </Badge>
      <Badge appearance="text" tone="neutral">
        <LoaderCircle className="animate-spin text-[16px]" width="1em" height="1em" aria-hidden />
        Wird geprüft…
      </Badge>
    </div>
  ),
};

/**
 * An icon as it comes from the icon library (lucide draws 24px): the badge sizes it to its
 * text, a filled pill to 12px, the text appearance to 14px. An icon with a `size-*` class
 * keeps its own size.
 */
export const IconSizedToText: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="secondary" data-testid="filled">
        <Lock aria-hidden />
        Superadmin
      </Badge>
      <Badge appearance="text" data-testid="text">
        <Lock aria-hidden />
        Gesperrt
      </Badge>
      <Badge tone="info" data-testid="sized">
        <Lock className="size-4" aria-hidden />
        Eigene Größe
      </Badge>
      <Lock className="size-4" aria-hidden data-testid="reference" />
      <Badge tone="neutral" data-testid="spinner">
        <Spinner size="sm" label="Lädt" />
        Lädt
      </Badge>
      <span data-testid="spinner-reference">
        <Spinner size="sm" label="Lädt" />
      </span>
    </div>
  ),
  // ORACLES: the badge's own computed font size (a bare icon must match it) and the same
  // size-4 icon outside any badge (an icon with its own size class must keep it).
  play: async ({ canvas }) => {
    for (const id of ["filled", "text"]) {
      const badge = canvas.getByTestId(id);
      const icon = badge.querySelector("svg")!;
      const fontSize = parseFloat(getComputedStyle(badge).fontSize);
      await expect(icon.getBoundingClientRect().width).toBeCloseTo(fontSize, 1);
      await expect(icon.getBoundingClientRect().height).toBeCloseTo(fontSize, 1);
    }
    const sized = canvas.getByTestId("sized").querySelector("svg")!.getBoundingClientRect();
    const reference = canvas.getByTestId("reference").getBoundingClientRect();
    await expect(sized.width).toBeCloseTo(reference.width, 1);
    await expect(sized.height).toBeCloseTo(reference.height, 1);
    // A Spinner in a badge keeps its own size (its svg is not a direct child).
    const spin = canvas.getByTestId("spinner").querySelector("svg")!.getBoundingClientRect();
    const spinRef = canvas.getByTestId("spinner-reference").querySelector("svg")!.getBoundingClientRect();
    await expect(spin.width).toBeCloseTo(spinRef.width, 1);
  },
};

/**
 * Clickable badges (`asChild` on a `<button>` or `<a>`): a keyword that starts a search, a
 * category that opens its list. Same pill, plus the pointer, a hover layer and a focus ring.
 */
export const Clickable: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge asChild tone="primary">
        <button type="button">Dateiformate</button>
      </Badge>
      <Badge asChild tone="primary">
        <button type="button">Upload</button>
      </Badge>
      <Badge asChild color="var(--color-category-8)">
        <button type="button">Dateien &amp; Wissensgrundlage</button>
      </Badge>
      <Badge asChild tone="info">
        <a href="#beta">Beta</a>
      </Badge>
      <Badge asChild tone="primary">
        <button type="button" disabled>
          Gesperrt
        </button>
      </Badge>
      <Badge asChild appearance="text" tone="primary">
        <button type="button">Mehr zum Thema</button>
      </Badge>
    </div>
  ),
  // ORACLE: the element the user clicks is the button itself (no wrapping span), it is
  // reachable with Tab, and it carries the badge's pill.
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Dateiformate" });
    await expect(button.parentElement?.tagName).toBe("DIV");
    await expect(button).toHaveClass("rounded-full", "bg-primary/10");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).cursor).toBe("pointer");
  },
};

/**
 * A colour outside the status tones (`color`): a category from the category palette. The
 * fill is the colour at 18 %, the text the colour pulled towards on-surface.
 */
export const CategoryColor: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      {[1, 2, 4, 6, 8, 9].map((n) => (
        <Badge key={n} color={`var(--color-category-${n})`}>
          Kategorie {n}
        </Badge>
      ))}
    </div>
  ),
};
