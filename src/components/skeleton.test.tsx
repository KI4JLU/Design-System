import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Skeleton, SkeletonCover, SkeletonText } from "./skeleton";

describe("Skeleton", () => {
  it("is decoration: hidden from assistive technology", () => {
    const { container } = render(<Skeleton className="h-4 w-10" />);
    const el = container.querySelector('[data-slot="skeleton"]')!;
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el).toHaveClass("h-4", "w-10", "animate-skeleton-pulse");
  });

  it("shimmers instead of pulsing with `shimmer`", () => {
    const { container } = render(<Skeleton shimmer />);
    const el = container.querySelector('[data-slot="skeleton"]')!;
    expect(el).toHaveClass("animate-skeleton-shimmer");
    expect(el).not.toHaveClass("animate-skeleton-pulse");
  });

  it("hands `delay` to the animation and keeps the caller's style", () => {
    const { container } = render(<Skeleton delay={300} style={{ width: 40 }} />);
    const el = container.querySelector<HTMLElement>('[data-slot="skeleton"]')!;
    expect(el.style.animationDelay).toBe("300ms, 0s");
    expect(el.style.width).toBe("40px");
  });

  it("sets no delay when none is asked for", () => {
    const { container } = render(<Skeleton />);
    expect(container.querySelector<HTMLElement>('[data-slot="skeleton"]')!.style.animationDelay).toBe("");
  });
});

describe("SkeletonText", () => {
  it("keeps the text in place but out of reach", () => {
    render(<SkeletonText shimmer align="center" delay={200}><h2>Titel</h2></SkeletonText>);
    expect(screen.queryByRole("heading")).toBeNull();
    const wrapper = screen.getByText("Titel").closest<HTMLElement>('[data-slot="skeleton-text"]')!;
    expect(wrapper).toHaveAttribute("aria-hidden", "true");
    expect(wrapper).toHaveAttribute("inert");
    expect(wrapper).toHaveAttribute("data-shimmer");
    expect(wrapper).toHaveAttribute("data-align", "center");
    expect(wrapper.style.animationDelay).toBe("200ms, 0s");
  });

  it("pulses and aligns to the start by default", () => {
    render(<SkeletonText><p>Text</p></SkeletonText>);
    const wrapper = screen.getByText("Text").closest('[data-slot="skeleton-text"]')!;
    expect(wrapper).not.toHaveAttribute("data-shimmer");
    expect(wrapper).toHaveAttribute("data-align", "start");
  });
});

// ORACLE: the developer's choice (10.12.2026) for „Analyse wiederholen“: every element of the form becomes a
// skeleton in its own place and measures, the window keeps its size, and the form changes once.
describe("SkeletonCover", () => {
  it("shows the child as it is while off, with no skeleton", () => {
    render(
      <SkeletonCover active={false}>
        <button type="button">Beispiel 1</button>
      </SkeletonCover>,
    );
    const button = screen.getByRole("button", { name: "Beispiel 1" });
    expect(button.closest('[data-slot="skeleton-cover"]')!.querySelector('[data-slot="skeleton"]')).toBeNull();
    expect(button.parentElement).not.toHaveClass("invisible");
    expect(button.parentElement).not.toHaveAttribute("inert");
  });

  it("covers the child while active: it keeps its place, unseen and out of reach, a skeleton over its box", () => {
    render(
      <SkeletonCover active className="min-w-0 flex-1">
        <button type="button">Beispiel 1</button>
      </SkeletonCover>,
    );
    // Hidden from assistive technology: not found by its role.
    expect(screen.queryByRole("button", { name: "Beispiel 1" })).toBeNull();
    const button = screen.getByText("Beispiel 1");
    const inner = button.parentElement!;
    expect(inner).toHaveClass("contents", "invisible", "[&_*]:!transition-none");
    // Oracle: the Codex review (10.12.2026) — a descendant that sets `visibility: visible` itself is hidden too.
    expect(inner).toHaveClass("[&_*]:!invisible");
    expect(inner).toHaveAttribute("inert");
    const cover = inner.parentElement!;
    expect(cover).toHaveClass("relative", "grid", "h-fit", "w-fit", "min-w-0", "flex-1");
    expect(cover).toHaveAttribute("data-active");
    const skeleton = cover.querySelector('[data-slot="skeleton"]')!;
    expect(skeleton).toHaveClass("absolute", "inset-0", "rounded-[var(--ui-radius-control)]");
  });

  it("draws a dot as a circle, and keeps the child (and its state) when it turns off again", () => {
    const { rerender } = render(
      <SkeletonCover active shape="circle">
        <input aria-label="Name" defaultValue="Frau Becker" />
      </SkeletonCover>,
    );
    expect(document.querySelector('[data-slot="skeleton"]')).toHaveClass("rounded-full");
    const input = document.querySelector("input")!;
    rerender(
      <SkeletonCover active={false} shape="circle">
        <input aria-label="Name" defaultValue="Frau Becker" />
      </SkeletonCover>,
    );
    // The same element: nothing was mounted anew.
    expect(screen.getByRole("textbox", { name: "Name" })).toBe(input);
  });
});
