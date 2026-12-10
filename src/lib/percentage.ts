/** A percentage safe for SVG geometry, CSS and ARIA, including missing numeric data. */
export function clampPercentage(value: number) {
  return Number.isNaN(value) ? 0 : Math.min(100, Math.max(0, value));
}
