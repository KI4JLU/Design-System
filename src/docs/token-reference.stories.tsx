import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ACCENT_COLORS } from "../components/appearance-context";
import { contrastRatio } from "../test/fixtures/real-pointer";
import tokensCss from "../tokens.css?raw";
import { TokenReference } from "./token-reference";

const meta = {
  title: "Internals/TokenReference",
  component: TokenReference,
  parameters: { layout: "padded" },
  // The `Tokens` page in the form a test can open: checked, but not in the sidebar.
  tags: ["!dev", "!autodocs"],
  args: { css: tokensCss },
} satisfies Meta<typeof TokenReference>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Both columns show their own theme's colours, whatever theme and accent the page itself is in. */
export const InADarkPage: Story = {
  globals: { theme: "dark", accent: "teal" },
  play: async ({ canvasElement }) => {
    const row = (token: string) => {
      const cells = canvasElement.querySelector(`[data-token="--color-${token}"]`)!.querySelectorAll("td");
      return [cells[0].textContent, cells[1].textContent];
    };
    // The values written in tokens.css: `--p-blue-700` / `--p-blue-200`.
    await expect(row("primary")).toEqual(["#0056b3", "#adc6ff"]);
    // Tokens that point at another token follow it into each theme.
    await expect(row("hover")).toEqual(row("surface-container-low"));
    await expect(row("hover")).toEqual(["#f1f4f6", "#272727"]);
    await expect(row("brand")).toEqual(row("primary"));
    // Text on a colour: the pair and its contrast. White on black is 21:1.
    const onPrimary = canvasElement.querySelector('[data-token="--color-on-primary"] span')!;
    await expect(getComputedStyle(onPrimary).backgroundColor).toBe("rgb(0, 86, 179)");
    await expect(getComputedStyle(onPrimary).color).toBe("rgb(255, 255, 255)");
    await expect(row("on-primary")[0]).toBe("Aa#ffffff7.0:1");
    // Sizes come out resolved, not as the variable they point at.
    const radius = canvasElement.querySelector<HTMLElement>('[data-token="--radius-action"]')!;
    await expect(within(radius).getByText("10px")).toBeVisible();
    // The probe frames are gone again.
    await expect(document.querySelectorAll("iframe")).toHaveLength(0);
  },
};

/** Every `@theme` block counts, not only the first, also with a modifier. */
export const SeveralThemeBlocks: Story = {
  args: {
    css: `
      @theme { /** @group One */ /** First. */ --color-one: #010203; }
      @theme static { /** @group Two */ /** Second. */ --color-two: #040506; }
    `,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("#010203")).toHaveLength(2);
    await expect(canvas.getAllByText("#040506")).toHaveLength(2);
  },
};

/**
 * `inverse-primary` is readable on `inverse-surface` in both themes and with
 * every accent. AA for text: 4.5:1.
 */
export const InversePrimaryIsReadable: Story = {
  args: { css: "" },
  play: async ({ canvasElement }) => {
    const root = document.documentElement;
    const before = { theme: root.dataset.theme, accent: root.dataset.accent };
    const probe = document.createElement("div");
    probe.style.cssText = "color:var(--color-inverse-primary);background-color:var(--color-inverse-surface)";
    canvasElement.append(probe);
    const ratios: Record<string, number> = {};
    try {
      for (const theme of ["light", "dark"]) {
        for (const accent of ACCENT_COLORS) {
          root.dataset.theme = theme;
          root.dataset.accent = accent;
          const { color, backgroundColor } = getComputedStyle(probe);
          ratios[`${theme} ${accent}`] = contrastRatio(color, backgroundColor);
        }
      }
    } finally {
      for (const key of ["theme", "accent"] as const) {
        if (before[key] === undefined) delete root.dataset[key];
        else root.dataset[key] = before[key];
      }
      probe.remove();
    }
    await expect(Object.keys(ratios)).toHaveLength(12);
    await expect(Object.entries(ratios).filter(([, ratio]) => ratio < 4.5)).toEqual([]);
    // The accents really differ, or the loop measured one colour twelve times.
    await expect(new Set(Object.values(ratios)).size).toBeGreaterThan(8);
  },
};
