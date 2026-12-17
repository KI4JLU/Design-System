import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleAlert, Eye, Mic, Pencil, Shield, Star } from "lucide-react";
import { expect } from "storybook/test";
import { IconTile } from "./icon-tile";

const TONES = ["primary", "neutral", "solid", "accent", "tint", "success", "warning", "caution", "error", "info"] as const;

const meta = {
  title: "Components/Data Display/IconTile",
  component: IconTile,
  argTypes: {
    tone: { control: "select", options: TONES },
    size: { control: "select", options: ["sm", "md", "lg", "xl", "2xl", "3xl"] },
    shape: { control: "inline-radio", options: ["square", "circle"] },
    halo: { control: "boolean" },
  },
  args: { tone: "primary", size: "md", children: <Eye /> },
} satisfies Meta<typeof IconTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Every tone on its container pair. */
export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      {TONES.map((tone, i) => (
        <IconTile key={tone} tone={tone}>
          {[<Eye key="e" />, <Pencil key="p" />, <Shield key="s" />, <Star key="st" />, <CircleAlert key="c" />][i % 5]}
        </IconTile>
      ))}
    </div>
  ),
};

/** Four sizes: 28, 36, 40 (round like a card corner, the media of an Item) and 48 px. */
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <IconTile size="sm"><Eye /></IconTile>
      <IconTile size="md"><Eye /></IconTile>
      <IconTile size="lg"><Eye /></IconTile>
      <IconTile size="xl"><Eye /></IconTile>
    </div>
  ),
};

/**
 * `size="2xl"` (56px, a 24px glyph) as a circle in the `tint` tone: an empty state's emblem
 * („Noch keine Zusammenfassung", the Atlas proposal).
 */
export const EmptyEmblem: Story = {
  render: () => (
    <IconTile size="2xl" shape="circle" tone="tint"><Mic /></IconTile>
  ),
  play: async ({ canvasElement }) => {
    const tile = canvasElement.querySelector<HTMLElement>('[data-slot="icon-tile"]')!;
    await expect(Math.round(tile.getBoundingClientRect().width)).toBe(56);
    await expect(Math.round(tile.querySelector("svg")!.getBoundingClientRect().width)).toBe(24);
    await expect(getComputedStyle(tile).borderTopLeftRadius).toBe("9999px");
  },
};

/**
 * A state's emblem in the middle of a card — a running recording: `size="3xl"`
 * (88px), `shape="circle"` and `halo` (an 8px ring: the fill at 15 % on a
 * solid tile, the glyph at 10 % on a light one), on a card's white surface.
 * The ring takes no room, so the tile has 8px of space around it.
 */
/**
 * How far a shadow colour, painted over a surface, moves it (largest channel
 * difference, 0–255). The browser composites it on a canvas, so any colour
 * syntax and both themes work.
 */
function ringContrast(colour: string, surface: string): number {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.fillStyle = surface;
  ctx.fillRect(0, 0, 1, 1);
  const before = ctx.getImageData(0, 0, 1, 1).data;
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, 1, 1);
  const after = ctx.getImageData(0, 0, 1, 1).data;
  return Math.max(...[0, 1, 2].map((c) => Math.abs(after[c] - before[c])));
}

export const Emblem: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-8 bg-surface-container-lowest p-4">
      <IconTile size="3xl" shape="circle" halo><Mic /></IconTile>
      <IconTile size="3xl" shape="circle" halo tone="solid"><Mic /></IconTile>
      <IconTile size="3xl" shape="circle" halo tone="neutral"><Mic /></IconTile>
      <IconTile size="3xl" shape="circle" halo tone="error"><Mic /></IconTile>
    </div>
  ),
  // ORACLE: the browser's layout — an 88px circle with a 36px glyph, the halo
  // drawn as a shadow outside it, visible on the card it sits on.
  play: async ({ canvasElement }) => {
    for (const tile of canvasElement.querySelectorAll<HTMLElement>('[data-slot="icon-tile"]')) {
      const box = tile.getBoundingClientRect();
      await expect(Math.round(box.width)).toBe(88);
      await expect(Math.round(box.height)).toBe(88);
      await expect(getComputedStyle(tile).borderTopLeftRadius).not.toBe("0px");
      await expect(Math.round(tile.querySelector("svg")!.getBoundingClientRect().width)).toBe(36);
      // The halo is the shadow layer with the 8px spread (Tailwind puts empty,
      // transparent layers before it).
      const layers = getComputedStyle(tile).boxShadow.split(/,(?![^(]*\))/).map((l) => l.trim());
      const halo = layers.find((l) => / 8px$/.test(l));
      await expect(halo).toBeDefined();
      const colour = halo!.replace(/(\s+-?[\d.]+px){4}$/, "");
      // Drawn on the card the tile sits on, it must show (a white ring on white moves nothing).
      const surface = getComputedStyle(tile.parentElement!).backgroundColor;
      await expect(ringContrast(colour, surface)).toBeGreaterThanOrEqual(8);
    }
  },
};
