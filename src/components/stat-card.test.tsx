import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Card } from "./card";
import { IconTile } from "./icon-tile";
import { StatCard } from "./stat-card";

describe("StatCard", () => {
  it("shows a label over a large value, a line under it and an icon tile in its tone", () => {
    const { container } = render(
      <StatCard
        label="Done"
        value="42"
        sub="since 9:00"
        tone="success"
        icon={<svg />}
      />,
    );
    expect(
      container.querySelector("[data-slot=stat-card-label]"),
    ).toHaveTextContent("Done");
    expect(container.querySelector("[data-slot=stat-card-value]")).toHaveClass(
      "font-stat-lg",
      "text-stat-lg",
    );
    expect(
      container.querySelector("[data-slot=stat-card-sub]"),
    ).toHaveTextContent("since 9:00");
    const tile = container.querySelector("[data-slot=icon-tile]")!;
    expect(tile).toHaveAttribute("data-tone", "success");
    expect(tile).toHaveAttribute("data-size", "xl");
    // The status is the tile's only: the card keeps its own surface.
    expect(
      container.querySelector("[data-slot=stat-card]")!.className,
    ).not.toMatch(/bg-success/);
  });

  it("is a plain card without onClick", () => {
    render(<StatCard label="Done" value="42" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("is a native button with onClick, with the card's surface and the flat hover", async () => {
    const onClick = vi.fn();
    render(<StatCard label="Done" value="42" onClick={onClick} />);
    const card = screen.getByRole("button", { name: /Done/ });
    expect(card.tagName).toBe("BUTTON");
    expect(card).toHaveAttribute("type", "button");
    expect(card).toHaveClass("hover:bg-hover", "data-[state=open]:bg-hover");
    // A held Space presses a button once, on release: the browser's own behaviour.
    card.focus();
    await userEvent.keyboard("[Space>3/]");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("can't be pressed when disabled (as a disabled Radix trigger passes it)", async () => {
    const onClick = vi.fn();
    render(<StatCard label="Done" value="42" onClick={onClick} disabled />);
    const card = screen.getByRole("button", { name: /Done/ });
    expect(card).toBeDisabled();
    await userEvent.click(card);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("takes block content in its value (a Skeleton while it loads)", () => {
    const { container } = render(
      <StatCard label="Done" value={<div data-testid="skeleton" />} />,
    );
    expect(
      container.querySelector("[data-slot=stat-card-value]")!.tagName,
    ).toBe("DIV");
    expect(screen.getByTestId("skeleton")).toBeInTheDocument();
  });
});

describe("Card interactive", () => {
  it("recolors the border by default, and takes the hover fill with fill", () => {
    const { rerender } = render(<Card data-testid="c" interactive />);
    expect(screen.getByTestId("c")).toHaveClass("hover:border-primary");
    rerender(<Card data-testid="c" interactive="fill" />);
    expect(screen.getByTestId("c")).toHaveClass(
      "hover:bg-hover",
      "data-[state=open]:bg-hover",
    );
    expect(screen.getByTestId("c")).not.toHaveClass("hover:border-primary");
  });
});

describe("IconTile neutral", () => {
  // In dark mode `surface-container-high` is the hover tone: a neutral tile on a hovered card vanished.
  it("is filled with `fill`, a step off the hover tone", () => {
    render(<IconTile data-testid="t" tone="neutral" />);
    expect(screen.getByTestId("t")).toHaveClass("bg-fill");
    expect(screen.getByTestId("t")).not.toHaveClass(
      "bg-surface-container-high",
    );
  });
});
