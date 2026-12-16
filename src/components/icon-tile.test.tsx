import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Star } from "lucide-react";
import { IconTile } from "./icon-tile";

describe("IconTile", () => {
  it("is decorative and carries its tone and size as data attributes", () => {
    const { container } = render(<IconTile tone="warning" size="xl"><Star /></IconTile>);
    const tile = container.querySelector('[data-slot="icon-tile"]')!;
    expect(tile).toHaveAttribute("aria-hidden", "true");
    expect(tile).toHaveAttribute("data-tone", "warning");
    expect(tile).toHaveAttribute("data-size", "xl");
    expect(tile).toHaveClass("bg-warning-container", "size-12");
  });

  it("takes Badge's filled tone for status tones", () => {
    const { container } = render(<IconTile tone="caution"><Star /></IconTile>);
    expect(container.firstChild).toHaveClass("bg-caution-container", "text-on-caution-container");
  });

  it("defaults to the primary tone at md", () => {
    const { container } = render(<IconTile><Star /></IconTile>);
    expect(container.firstChild).toHaveClass("bg-primary-container", "size-9");
  });

  it("is a round 88px emblem with a halo for a state", () => {
    const { container } = render(<IconTile size="3xl" shape="circle" halo><Star /></IconTile>);
    const tile = container.firstChild as HTMLElement;
    expect(tile).toHaveAttribute("data-shape", "circle");
    expect(tile).toHaveClass("size-22", "rounded-full", "ring-8");
    // `circle` replaces the size's radius instead of fighting it.
    expect(tile).not.toHaveClass("rounded-2xl");
  });

  it("is a 56px circle with a 24px glyph as 2xl, an empty state's emblem", () => {
    const { container } = render(<IconTile size="2xl" shape="circle" tone="tint"><Star /></IconTile>);
    expect(container.firstChild).toHaveClass("size-14", "[&_svg]:size-6", "rounded-full", "bg-primary/10", "text-primary");
  });

  it("rings a solid tile in its fill and a light one in its glyph, one ring colour each", async () => {
    const { iconTileVariants } = await import("./icon-tile-variants");
    type Tone = NonNullable<Parameters<typeof iconTileVariants>[0]>["tone"];
    const classes = (tone: Tone) => iconTileVariants({ tone, halo: true }).split(" ");
    const glyph = "[--icon-tile-halo:color-mix(in_oklab,currentColor_10%,transparent)]";
    for (const tone of ["primary", "solid", "accent", "neutral", "tint", "success", "error", null] as const) {
      // One ring colour, whatever the tone, and the glyph mix set on this very tile —
      // also with no tone — so a nested tile never takes a parent's halo colour.
      const rings = classes(tone).filter((c) => c.startsWith("ring-") && c !== "ring-8");
      expect(rings).toEqual(["ring-[color:var(--icon-tile-halo)]"]);
      expect(classes(tone)).toContain(glyph);
    }
    // A white glyph would ring white on a white card: a solid tone overrides with its fill.
    expect(classes("primary")).toContain("[&&]:[--icon-tile-halo:color-mix(in_oklab,var(--color-primary-container)_15%,transparent)]");
    expect(classes("solid")).toContain("[&&]:[--icon-tile-halo:color-mix(in_oklab,var(--color-primary)_15%,transparent)]");
    expect(classes("accent").join(" ")).toContain("[&&]:[--icon-tile-halo:color-mix(in_oklab,var(--card-accent");
    expect(classes("neutral").join(" ")).not.toContain("[&&]:");
    expect(iconTileVariants({ tone: "primary" })).not.toMatch(/(^|\s)ring-/);
  });

  it("gives the bare helper one radius per size and shape", async () => {
    const { iconTileVariants } = await import("./icon-tile-variants");
    for (const size of ["sm", "md", "lg", "xl", "2xl", "3xl"] as const) {
      const circle = iconTileVariants({ size, shape: "circle" }).split(" ").filter((c) => c.startsWith("rounded-"));
      expect(circle).toEqual(["rounded-full"]);
      const square = iconTileVariants({ size }).split(" ").filter((c) => c.startsWith("rounded-"));
      expect(square).toHaveLength(1);
    }
  });

  it("stays square without a halo by default", () => {
    const { container } = render(<IconTile size="xl"><Star /></IconTile>);
    const tile = container.firstChild as HTMLElement;
    expect(tile).toHaveAttribute("data-shape", "square");
    expect(tile).toHaveClass("rounded-xl");
    expect(tile).not.toHaveClass("ring-8");
  });

  it("is a named image when it stands alone", () => {
    const { getByRole } = render(<IconTile aria-hidden={false} aria-label="Favorit"><Star /></IconTile>);
    expect(getByRole("img", { name: "Favorit" })).toHaveAttribute("data-slot", "icon-tile");
  });

  it("renders onto its child with asChild", () => {
    const { container } = render(<IconTile asChild><div data-testid="own"><Star /></div></IconTile>);
    const el = container.firstChild as HTMLElement;
    expect(el.tagName).toBe("DIV");
    expect(el).toHaveAttribute("data-slot", "icon-tile");
  });
});
