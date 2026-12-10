import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  CATEGORY_COLOR_COUNT,
  CATEGORY_PALETTE,
  categoryColor,
  categoryTone,
  isSpeakerColor,
  SPEAKER_COLORS,
  speakerColorVar,
} from "./category-color";
import { legibleColor } from "./legible-color";

describe("categoryColor", () => {
  it("is stable per key", () => {
    expect(categoryColor("lehre")).toBe(categoryColor("lehre"));
  });

  it("always names a palette token", () => {
    for (const key of ["", "a", "Lehre", "3f1c2e8a-uuid", "Forschung & Transfer"]) {
      const m = categoryColor(key).match(/^var\(--color-category-(\d+)\)$/);
      expect(m).not.toBeNull();
      const n = Number(m![1]);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(CATEGORY_COLOR_COUNT);
    }
  });

  it("spreads keys over several hues", () => {
    const hues = new Set(Array.from({ length: 40 }, (_, i) => categoryColor(`cat-${i}`)));
    expect(hues.size).toBeGreaterThan(5);
  });
});

// Oracle: tokens.css — a free colour dims exactly like the palette, through
// --category-strength toward the card surface.
describe("categoryTone", () => {
  it("mixes the legible colour toward the card surface at the category strength", () => {
    expect(categoryTone("#d4380d")).toBe(
      `color-mix(in oklab, ${legibleColor("#d4380d")} var(--category-strength, 100%), var(--color-surface-container-lowest))`,
    );
  });
});

// Oracle: tokens.css itself — the exported palette is the --p-category-N values.
describe("CATEGORY_PALETTE", () => {
  it("matches the --p-category tokens", () => {
    // Read from disk: the unit project compiles no CSS, so a `?raw` import is empty.
    const css = readFileSync(resolve(process.cwd(), "src/tokens.css"), "utf8");
    const tokens = [...css.matchAll(/--p-category-(\d+): (#[0-9a-f]{6});/g)].map((m) => m[2]);
    expect(tokens).toEqual([...CATEGORY_PALETTE]);
    expect(CATEGORY_COLOR_COUNT).toBe(tokens.length);
  });
});

// Oracle: the agreed plan (9.12.2026) — ten speaker colours as in ki-chat's
// 5×2 picker: the nine category hues and the brand blue, kept apart from the
// category palette so categoryColor's hash is untouched.
describe("SPEAKER_COLORS", () => {
  it("are the nine category hues and the brand blue, ten in all", () => {
    expect(SPEAKER_COLORS).toHaveLength(10);
    expect(SPEAKER_COLORS.slice(0, 9)).toEqual(CATEGORY_PALETTE.map((_, i) => `category-${i + 1}`));
    expect(SPEAKER_COLORS[9]).toBe("brand");
  });

  it("leave the category palette at nine, so no category changes colour", () => {
    expect(CATEGORY_COLOR_COUNT).toBe(9);
    expect(categoryColor("lehre")).toMatch(/^var\(--color-category-[1-9]\)$/);
  });

  it("name their tokens", () => {
    expect(speakerColorVar("category-3")).toBe("var(--color-category-3)");
    // Not the accent (--color-primary follows the user's choice): the JLU blue for everyone.
    expect(speakerColorVar("brand")).toBe("var(--color-speaker-brand)");
  });

  it("tell a stored key from anything else", () => {
    expect(isSpeakerColor("category-9")).toBe(true);
    expect(isSpeakerColor("brand")).toBe(true);
    for (const v of ["primary", "category-10", "#3897e8", "", 3, null, undefined]) expect(isSpeakerColor(v)).toBe(false);
  });
});

// Oracle: tokens.css — the brand speaker colour is the JLU blue in every accent,
// light and dark, and dims in dark mode like the category hues.
describe("--color-speaker-brand", () => {
  const css = readFileSync(resolve(__dirname, "../tokens.css"), "utf8");
  it("is the JLU blue, and its lighter step dimmed in dark mode", () => {
    expect(css).toMatch(/--color-speaker-brand: var\(--p-blue-700\);/);
    expect(css).toMatch(/--color-speaker-brand: color-mix\(in oklab, var\(--p-blue-300\) var\(--category-strength\)/);
  });
  it("is set by no accent", () => {
    const accents = css.split(/\[data-accent=/).slice(1).map((block) => block.slice(0, block.indexOf("}")));
    expect(accents.length).toBeGreaterThan(0);
    for (const block of accents) expect(block).not.toContain("--color-speaker-brand");
  });
});
