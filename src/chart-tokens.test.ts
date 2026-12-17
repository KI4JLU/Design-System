import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/tokens.css", "utf8");
/** Each declared value of a token (light, then dark), resolved to its hex primitive. */
const values = (token: string) =>
  [...css.matchAll(new RegExp(`${token}: var\\((--p-[\\w-]+)\\);`, "g"))].map(
    ([, primitive]) => css.match(new RegExp(`${primitive}: (#[0-9a-f]{6});`))![1],
  );
const luminance = (hex: string) =>
  [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);

describe("chart tokens", () => {
  // A near-track gray made a full SegmentedMeter look mostly empty.
  it.each([["light", 0], ["dark", 1]] as const)("the fourth series stands off the track in the %s theme", (_, theme) => {
    const [a, b] = [values("--color-chart-4")[theme], values("--color-chart-track")[theme]].map(luminance);
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(3);
  });
});
