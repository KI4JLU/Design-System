import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders a filled pill with the tone's container colors", () => {
    render(<Badge tone="success">+14 %</Badge>);
    const badge = screen.getByText("+14 %");
    expect(badge).toHaveClass("bg-success-container", "rounded-full");
  });

  it("renders the text appearance without a background", () => {
    render(
      <Badge appearance="text" tone="warning">
        KB nicht gefunden
      </Badge>,
    );
    const badge = screen.getByText("KB nicht gefunden");
    expect(badge).toHaveClass("text-warning");
    expect(badge.className).not.toMatch(/bg-/);
  });

  it("defaults to the neutral filled variant", () => {
    render(<Badge>Entwurf</Badge>);
    expect(screen.getByText("Entwurf")).toHaveClass("bg-fill");
  });

  it("renders a decorative status dot when dot is set", () => {
    render(
      <Badge dot tone="success">
        Online
      </Badge>,
    );
    const dot = screen.getByText("Online").querySelector("[aria-hidden='true']");
    expect(dot).toHaveClass("bg-current", "rounded-full");
  });

  it("renders no dot by default", () => {
    render(<Badge>Entwurf</Badge>);
    expect(screen.getByText("Entwurf").querySelector("[aria-hidden='true']")).toBeNull();
  });

  it("renders on its child with asChild, keeping the dot and the click", () => {
    let clicks = 0;
    render(
      <Badge asChild dot tone="primary">
        <button type="button" onClick={() => clicks++}>
          RAG
        </button>
      </Badge>,
    );
    const button = screen.getByRole("button", { name: "RAG" });
    expect(button).toHaveAttribute("data-slot", "badge");
    expect(button).toHaveClass("bg-primary/10", "rounded-full");
    expect(button.querySelector("[aria-hidden='true']")).toHaveClass("bg-current");
    expect(button.parentElement?.tagName).not.toBe("SPAN");
    fireEvent.click(button);
    expect(clicks).toBe(1);
  });

  it("forwards the ref to the child with asChild", () => {
    const ref = { current: null as HTMLElement | null };
    render(
      <Badge asChild ref={ref}>
        <a href="#x">Link</a>
      </Badge>,
    );
    expect(ref.current?.tagName).toBe("A");
  });

  it("tints a filled badge in a given colour instead of its tone", () => {
    render(
      <Badge tone="primary" color="var(--color-category-8)">
        Kategorie
      </Badge>,
    );
    const badge = screen.getByText("Kategorie");
    expect(badge).not.toHaveClass("bg-primary/10");
    expect(badge.style.backgroundColor).toContain("var(--color-category-8) 18%");
    expect(badge.style.color).toContain("var(--color-category-8) 45%");
  });

  it("tints a coloured badge and rings it in the colour only at raised contrast", () => {
    render(<Badge data-testid="b" color="var(--color-category-3)">Feature</Badge>);
    const badge = screen.getByTestId("b");
    expect(badge.style.getPropertyValue("--badge-accent")).toBe("var(--color-category-3)");
    expect(badge).toHaveClass("in-data-[contrast=medium]:inset-ring-1", "in-data-[contrast=more]:inset-ring-(--badge-accent)");
    expect(badge.className).not.toMatch(/(^|\s)(border|ring-1)(\s|$)/);
  });

  it("has no contrast ring without a colour", () => {
    render(<Badge data-testid="plain">Beta</Badge>);
    expect(screen.getByTestId("plain").className).not.toContain("--badge-accent");
  });
});
