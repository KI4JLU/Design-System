import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageToolbar } from "./page-toolbar";

describe("PageToolbar", () => {
  it("renders nothing without filters or actions", () => {
    const { container } = render(<PageToolbar />);
    expect(container.firstChild).toBeNull();
  });

  it("puts the filters at the start and the actions at the end", () => {
    const { container } = render(
      <PageToolbar filters={<span>Filter</span>} actions={<button type="button">Neu</button>} />,
    );
    const row = container.querySelector("[data-slot='page-toolbar']")!.firstElementChild!;
    const [filters, actions] = Array.from(row.children);
    expect(filters).toHaveAttribute("data-slot", "page-toolbar-filters");
    expect(filters).toHaveTextContent("Filter");
    expect(actions).toHaveAttribute("data-slot", "page-toolbar-actions");
    expect(actions.className).toMatch(/@2xl\/page-toolbar:ms-auto/);
    expect(screen.getByRole("button", { name: "Neu" }).closest("[data-slot='page-toolbar-actions']")).not.toBeNull();
  });

  it("narrow: filters and actions each take a whole line, the actions never wrap; wide: one row", () => {
    const { container } = render(<PageToolbar filters={<span>A</span>} actions={<span>B</span>} />);
    const root = container.querySelector("[data-slot='page-toolbar']")!;
    expect(root.className).toMatch(/@container\/page-toolbar/);
    expect(root.className).toMatch(/\bw-full\b/);
    const filters = container.querySelector("[data-slot='page-toolbar-filters']")!;
    const actions = container.querySelector("[data-slot='page-toolbar-actions']")!;
    expect(filters.className).toMatch(/(^| )basis-full( |$)/);
    expect(actions.className).toMatch(/(^| )basis-full( |$)/);
    expect(actions.className).toMatch(/\*:first:data-\[slot=segmented-control\]:me-auto/);
    expect(filters.className).toMatch(/@2xl\/page-toolbar:flex-1/);
    expect(actions.className).toMatch(/@2xl\/page-toolbar:basis-auto/);
  });
});
