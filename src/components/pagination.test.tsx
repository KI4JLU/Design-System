import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from "./pagination";

describe("Pagination", () => {
  it("is a named navigation of page links, the current page marked", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem><PaginationPrevious href="?page=1" /></PaginationItem>
          <PaginationItem><PaginationLink href="?page=1">1</PaginationLink></PaginationItem>
          <PaginationItem><PaginationLink href="?page=2" isActive>2</PaginationLink></PaginationItem>
          <PaginationItem><PaginationEllipsis /></PaginationItem>
          <PaginationItem><PaginationNext href="?page=3" /></PaginationItem>
        </PaginationContent>
      </Pagination>,
    );
    expect(screen.getByRole("navigation", { name: "Seitennavigation" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "2" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "1" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Zurück zur vorherigen Seite" })).toHaveAttribute("href", "?page=1");
    expect(screen.getByRole("link", { name: "Weiter zur nächsten Seite" })).toHaveAttribute("href", "?page=3");
  });

  // jsdom has no layout, so the geometry is pinned by class: an unstyled
  // list (no bullets under a consumer that restores markers) and page links
  // as squares like the arrow links.
  it("is an unstyled list of square page links, 32px on a phone", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem><PaginationLink href="?page=1">1</PaginationLink></PaginationItem>
        </PaginationContent>
      </Pagination>,
    );
    expect(screen.getByRole("list").className).toMatch(/\blist-none\b.*\bp-0\b|\bp-0\b.*\blist-none\b/);
    expect(screen.getByRole("link", { name: "1" }).className).toMatch(/\bsize-8\b.*\bsm:size-10\b/);
  });
});
