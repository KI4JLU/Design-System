import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSkeleton, ItemTitle, ItemTrigger } from "./item";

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

  it("sets a compact row's title at 14px and its description at 12px, with sm's spacing", () => {
    render(
      <Item size="compact" data-testid="row">
        <ItemContent>
          <ItemTitle>Zusammenfassung</ItemTitle>
          <ItemDescription>Kernaussagen & Ergebnisse</ItemDescription>
        </ItemContent>
      </Item>,
    );
    expect(screen.getByTestId("row")).toHaveAttribute("data-size", "compact");
    expect(screen.getByTestId("row")).toHaveClass("px-4", "py-3", "gap-2.5");
    expect(screen.getByTestId("row")).toHaveClass("[--item-title-size:var(--text-sm)]", "[--item-description-size:var(--text-xs)]");
    expect(screen.getByText("Zusammenfassung")).toHaveClass("text-[length:var(--item-title-size,var(--text-base))]");
    expect(screen.getByText("Kernaussagen & Ergebnisse")).toHaveClass("text-[length:var(--item-description-size,var(--text-sm))]");
  });

  it("gives a row nested in a compact one its own type sizes", () => {
    render(
      <Item size="compact">
        <Item data-testid="inner">
          <ItemTitle>Innen</ItemTitle>
        </Item>
      </Item>,
    );
    expect(screen.getByTestId("inner")).toHaveClass("[--item-title-size:var(--text-base)]");
  });

  it("lets a content's own gap win over a small row's closer lines", () => {
    render(<Item size="sm"><ItemContent className="gap-3">Inhalt</ItemContent></Item>);
    const content = screen.getByText("Inhalt");
    expect(content).toHaveClass("gap-3");
    expect(content.className).not.toMatch(/item-content-gap/);
  });
});

describe("ItemTrigger", () => {
  it("is the row's main action, stretched over the row, with media and actions above it", () => {
    const onClick = vi.fn();
    const { container } = render(
      <Item>
        <ItemMedia>i</ItemMedia>
        <ItemContent>
          <ItemTitle><ItemTrigger onClick={onClick}>Öffnen</ItemTrigger></ItemTitle>
        </ItemContent>
        <ItemActions>m</ItemActions>
      </Item>,
    );
    const trigger = screen.getByRole("button", { name: "Öffnen" });
    expect(trigger).toHaveAttribute("type", "button");
    expect(trigger).toHaveClass("after:absolute", "after:inset-0");
    fireEvent.click(trigger);
    expect(onClick).toHaveBeenCalledOnce();
    expect(container.querySelector('[data-slot="item"]')).toHaveClass(
      "has-[[data-slot=item-trigger]]:relative",
      "has-[[data-slot=item-trigger]]:hover:bg-hover",
    );
    // Media and actions let the click through, except on their controls.
    expect(screen.getByText("i")).toHaveClass("group-has-[[data-slot=item-trigger]]/item:pointer-events-none");
    expect(screen.getByText("m")).toHaveClass("group-has-[[data-slot=item-trigger]]/item:pointer-events-none");
    // The focus ring is an outline, which forced colours keep.
    expect(trigger).toHaveClass("focus-visible:after:outline-2");
  });

  it("renders onto a link with asChild", () => {
    render(<Item><ItemTitle><ItemTrigger asChild><a href="#x">Link</a></ItemTrigger></ItemTitle></Item>);
    const link = screen.getByRole("link", { name: "Link" });
    expect(link).toHaveAttribute("data-slot", "item-trigger");
    expect(link).not.toHaveAttribute("type");
  });

  it("outlines a muted tile only at raised contrast", () => {
    render(<Item data-testid="tile" variant="muted" />);
    const tile = screen.getByTestId("tile");
    expect(tile).toHaveClass("border-transparent", "in-data-[contrast=medium]:border-outline-variant", "in-data-[contrast=more]:border-outline-variant");
  });
});
