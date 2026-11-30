import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { CountBadge } from "./count-badge";

/**
 * Oracle: the component's documented contract (header comment) — nothing for
 * 0 without `dot`, the number for 1..max, "{max}+" above, a dot for 0 with
 * `dot`, and the badge hidden from assistive technology.
 */
function badge(count: number, extra: { max?: number; dot?: boolean } = {}) {
  const { container } = render(
    <CountBadge count={count} {...extra}>
      <svg data-testid="icon" />
    </CountBadge>,
  );
  return {
    count: container.querySelector('[data-slot="count-badge-count"]'),
    dot: container.querySelector('[data-slot="count-badge-dot"]'),
  };
}

describe("CountBadge", () => {
  it("shows nothing at 0", () => {
    const { count, dot } = badge(0);
    expect(count).toBeNull();
    expect(dot).toBeNull();
  });

  it("shows the number from 1 to 99, hidden from screen readers", () => {
    expect(badge(1).count).toHaveTextContent("1");
    const { count } = badge(99);
    expect(count).toHaveTextContent("99");
    expect(count).toHaveAttribute("aria-hidden", "true");
  });

  it('caps at "99+" and at a custom max', () => {
    expect(badge(100).count).toHaveTextContent("99+");
    expect(badge(10, { max: 9 }).count).toHaveTextContent("9+");
  });

  it("shows the dot only with nothing to count", () => {
    expect(badge(0, { dot: true }).dot).not.toBeNull();
    const withCount = badge(3, { dot: true });
    expect(withCount.dot).toBeNull();
    expect(withCount.count).toHaveTextContent("3");
  });

  it("stands in the line without an icon: no corner position, no ring", () => {
    const { container } = render(<CountBadge count={0} dot />);
    const dot = container.querySelector('[data-slot="count-badge-dot"]');
    expect(dot).not.toBeNull();
    expect(dot).toHaveAttribute("aria-hidden", "true");
    expect(dot?.className).not.toMatch(/\babsolute\b/);
    expect(dot?.className).not.toMatch(/\bring-2\b/);
    expect(badge(0, { dot: true }).dot?.className).toMatch(/\babsolute\b/);
  });

  it("treats a conditional icon that is off as no icon", () => {
    const showIcon = false as boolean;
    const { container } = render(<CountBadge count={0} dot>{showIcon && <svg />}</CountBadge>);
    const dot = container.querySelector('[data-slot="count-badge-dot"]');
    expect(dot?.className).not.toMatch(/\babsolute\b/);
  });
});
