import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Grid } from "./grid";
import { gridVariants } from "./grid-variants";

describe("Grid cols=\"aside\"", () => {
  it("is one column below lg and a main column plus the aside width from lg", () => {
    render(<Grid cols="aside" data-testid="grid" />);
    const grid = screen.getByTestId("grid");
    expect(grid).toHaveClass("grid-cols-1");
    expect(grid).toHaveClass("lg:grid-cols-[minmax(0,1fr)_var(--grid-aside-width,18rem)]");
  });

  it("lets the cells keep their own height", () => {
    expect(gridVariants({ cols: "aside" })).toContain("items-start");
    expect(gridVariants({ cols: 2 })).not.toContain("items-start");
  });

  it("takes its gap from the tokens, and the other counts are unchanged", () => {
    render(<Grid cols="aside" gap="lg" data-testid="aside" />);
    expect(screen.getByTestId("aside")).toHaveClass("gap-stack-lg");
    expect(gridVariants({ cols: 3 })).toContain("xl:grid-cols-3");
  });
});

describe("Grid cols=\"aside-start\"", () => {
  it("puts the fixed column first from lg and keeps one column below", () => {
    render(<Grid cols="aside-start" data-testid="grid" />);
    const grid = screen.getByTestId("grid");
    expect(grid).toHaveClass("grid-cols-1");
    expect(grid).toHaveClass("lg:grid-cols-[var(--grid-aside-width,18rem)_minmax(0,1fr)]");
    expect(grid).toHaveClass("items-start");
  });
});

describe("Grid cols=\"pair\"", () => {
  it("fills to the container at a 28rem minimum and never beyond two tracks", () => {
    render(<Grid cols="pair" data-testid="grid" />);
    expect(screen.getByTestId("grid")).toHaveClass("grid-cols-[repeat(auto-fill,minmax(min(100%,max(28rem,34%)),1fr))]");
  });
});
