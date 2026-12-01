import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Empty, EmptyHeader, EmptyTitle } from "./empty";

describe("Empty", () => {
  it('size="sm": less room and a body-size title, read from the group', () => {
    const { container } = render(
      <Empty size="sm"><EmptyHeader><EmptyTitle>Nichts da</EmptyTitle></EmptyHeader></Empty>,
    );
    const empty = container.querySelector("[data-slot='empty']")!;
    expect(empty).toHaveAttribute("data-size", "sm");
    expect(empty.className).toMatch(/md:p-6/);
    expect(screen.getByText("Nichts da").className).toMatch(/group-data-\[size=sm\]\/empty:text-sm/);
  });

  it("keeps the page size by default", () => {
    const { container } = render(<Empty>x</Empty>);
    expect(container.querySelector("[data-slot='empty']")).toHaveAttribute("data-size", "default");
    expect(container.querySelector("[data-slot='empty']")!.className).toMatch(/md:p-12/);
  });
});
