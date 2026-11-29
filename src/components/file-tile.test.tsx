import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FileTile } from "./file-tile";

describe("FileTile", () => {
  it("opens through a button named by the file", () => {
    const onOpen = vi.fn();
    render(<FileTile title="Bericht.pdf" badge="PDF" onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("button", { name: "Bericht.pdf" }));
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it("shows the large type badge without a picture or text, the small one with a picture", () => {
    const { container, rerender } = render(<FileTile title="a.xlsx" badge="XLSX" />);
    expect(container.querySelector('[data-slot="file-tile-badge"]')).toHaveClass("h-10");
    rerender(<FileTile title="a.png" badge="PNG" imageUrl="data:image/png;base64,AA==" />);
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    expect(container.querySelector('[data-slot="file-tile-badge"]')).toHaveClass("h-5");
  });

  it("shows a skeleton while loading", () => {
    const { container } = render(<FileTile title="a.pdf" loading imageUrl="x" />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector('[data-slot="skeleton"]')).not.toBeNull();
  });

  it("selects through its checkbox and marks the tile", () => {
    const onSelectedChange = vi.fn();
    const { container, rerender } = render(
      <FileTile title="a.pdf" selectable selectLabel="Auswählen:" onSelectedChange={onSelectedChange} />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Auswählen: a.pdf" }));
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    rerender(<FileTile title="a.pdf" selectable selected />);
    expect(container.firstChild).toHaveAttribute("data-selected", "");
  });
});
