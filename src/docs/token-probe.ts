import type { Token } from "./tokens";

export type Theme = "light" | "dark";

/** The CSS property a token's value is read through, so that `var()` and `color-mix()` come out computed. */
function property(name: string): string {
  if (name.startsWith("--color-")) return "background-color";
  if (name.startsWith("--shadow-")) return "box-shadow";
  if (name.startsWith("--font-")) return "font-family";
  return "width";
}

function hex(canvas: CanvasRenderingContext2D, color: string): string {
  canvas.clearRect(0, 0, 1, 1);
  canvas.fillStyle = color;
  canvas.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b, ...(a < 255 ? [a] : [])].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Resolves every token in one theme. It loads the stylesheet into a hidden
 * frame of its own with `data-theme` on that frame's `<html>`: many tokens point
 * at other tokens and are resolved there, so a `data-theme` on an element of
 * this page would leave them in the page's theme. The frame has neither an
 * accent nor a contrast setting — these are the values as designed.
 */
export function resolveTokens(css: string, tokens: Token[], theme: Theme): Map<string, string> {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden";
  document.body.append(frame);
  try {
    const doc = frame.contentDocument!;
    doc.documentElement.dataset.theme = theme;
    const style = doc.createElement("style");
    // `@theme` (`@theme static`, …) is Tailwind's; what it declares ends up on `:root`.
    style.textContent = css.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/@theme\b[^{;]*\{/g, ":root {");
    doc.head.append(style);
    const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const resolved = new Map<string, string>();
    for (const { name } of tokens) {
      const probe = doc.createElement("div");
      // Windows contrast themes would answer with the system's colours.
      probe.style.setProperty("forced-color-adjust", "none");
      probe.style.setProperty(property(name), `var(${name})`);
      doc.body.append(probe);
      const value = frame.contentWindow!.getComputedStyle(probe).getPropertyValue(property(name));
      resolved.set(name, name.startsWith("--color-") ? hex(canvas, value) : value);
    }
    return resolved;
  } finally {
    frame.remove();
  }
}

/** WCAG 2.x contrast ratio of two opaque `#rrggbb` colours. */
export function contrast(a: string, b: string): number {
  const luminance = (color: string) => {
    const [r, g, bl] = [1, 3, 5].map((at) => {
      const s = parseInt(color.slice(at, at + 2), 16) / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}
