import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSkeleton, ItemTitle } from "./item";

describe("Item", () => {
  it("renders its parts with data-slot and the variant as data attributes", () => {
    const { container } = render(
      <Item variant="muted">
        <ItemMedia variant="icon">i</ItemMedia>
        <ItemContent>
          <ItemTitle>Titel</ItemTitle>
          <ItemDescription>Text</ItemDescription>
        </ItemContent>
      </Item>,
    );
    const item = container.querySelector('[data-slot="item"]')!;
    expect(item).toHaveAttribute("data-variant", "muted");
    expect(item).toHaveClass("bg-surface-container/50");
    expect(screen.getByText("Text")).toHaveAttribute("data-slot", "item-description");
    expect(screen.getByText("Text")).toHaveClass("text-on-surface-variant");
  });

  it("renders onto a link with asChild", () => {
    render(<Item asChild><a href="#x">Link</a></Item>);
    expect(screen.getByRole("link", { name: "Link" })).toHaveAttribute("data-slot", "item");
  });

  it("fills a description's lines instead of balancing them", () => {
    const { container } = render(<ItemDescription>Zwei Zeilen Text</ItemDescription>);
    const p = container.querySelector("[data-slot='item-description']")!;
    expect(p.className).toMatch(/\btext-pretty\b/);
    expect(p.className).not.toMatch(/\btext-balance\b/);
  });

  it("highlights a row and frames a group as one card", () => {
    const { container } = render(
      <ItemGroup variant="card"><Item variant="highlight">Neu</Item></ItemGroup>,
    );
    expect(container.querySelector("[data-slot='item-group']")).toHaveAttribute("data-variant", "card");
    expect(screen.getByText("Neu")).toHaveAttribute("data-variant", "highlight");
  });

  it('variant="selected" is the chosen row: a primary border and wash, which an outline row has not', () => {
    render(
      <>
        <Item variant="selected">Gewählt</Item>
        <Item variant="outline">Andere</Item>
      </>,
    );
    expect(screen.getByText("Gewählt")).toHaveAttribute("data-variant", "selected");
    expect(screen.getByText("Gewählt")).toHaveClass("border-primary", "bg-primary/10");
    expect(screen.getByText("Andere")).not.toHaveClass("border-primary");
  });

  it("draws a loading row with its tile and one bar per line, hidden from assistive technology", () => {
    const { container } = render(<ItemSkeleton size="sm" lines={3} />);
    const row = container.querySelector("[data-slot='item-skeleton']")!;
    expect(row).toHaveAttribute("aria-hidden", "true");
    expect(row).toHaveAttribute("data-size", "sm");
    expect(row.querySelectorAll("[data-slot='skeleton']")).toHaveLength(4);
    const bare = render(<ItemSkeleton media={false} lines={1} />).container;
    expect(bare.querySelectorAll("[data-slot='skeleton']")).toHaveLength(1);
  });

  it("lets a content's own gap win over a small row's closer lines", () => {
    render(<Item size="sm"><ItemContent className="gap-3">Inhalt</ItemContent></Item>);
    const content = screen.getByText("Inhalt");
    expect(content).toHaveClass("gap-3");
    expect(content.className).not.toMatch(/item-content-gap/);
  });
});
