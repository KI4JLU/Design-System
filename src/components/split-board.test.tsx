import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  SplitBoard,
  SplitBoardBody,
  SplitBoardContent,
  SplitBoardCorner,
  SplitBoardFooter,
  SplitBoardPane,
} from "./split-board";
import { splitBoardContentClassName, splitBoardCornerVariants, splitBoardInsetClassName } from "./split-board-variants";

function renderBoard() {
  return render(
    <SplitBoard data-testid="board">
      <SplitBoardPane data-testid="first">
        <SplitBoardBody data-testid="body">
          <textarea aria-label="Quelle" className={splitBoardInsetClassName} />
          <SplitBoardCorner data-testid="corner">
            <button type="button">Leeren</button>
          </SplitBoardCorner>
        </SplitBoardBody>
        <SplitBoardFooter data-testid="footer">0 / 50.000</SplitBoardFooter>
      </SplitBoardPane>
      <SplitBoardPane data-testid="second">Ergebnis</SplitBoardPane>
    </SplitBoard>,
  );
}

describe("SplitBoard", () => {
  it("is a container for its own width, with the panes in a grid that splits at 2xl", () => {
    renderBoard();
    const board = screen.getByTestId("board");
    expect(board).toHaveClass("@container");
    const grid = board.firstElementChild as HTMLElement;
    expect(grid).toHaveClass("grid", "@2xl:grid-cols-2");
    expect(grid.children).toHaveLength(2);
  });

  it("draws one hairline between the panes: on top when stacked, at the start when side by side", () => {
    renderBoard();
    const grid = screen.getByTestId("board").firstElementChild as HTMLElement;
    expect(grid).toHaveClass(
      "[&>*+*]:border-t",
      "[&>*+*]:border-outline-variant",
      "@2xl:[&>*+*]:border-t-0",
      "@2xl:[&>*+*]:border-s",
    );
  });

  it("makes a pane a shrinkable column and its body a positioning context that fills it", () => {
    renderBoard();
    expect(screen.getByTestId("first")).toHaveClass("flex", "min-w-0", "flex-col");
    expect(screen.getByTestId("body")).toHaveClass("relative", "flex-1", "min-h-0");
  });

  it("stops a body at the height its pane allows, so a long text scrolls inside it", () => {
    renderBoard();
    expect(screen.getByTestId("body")).toHaveClass("max-h-[var(--split-board-body-max,max(50dvh,18rem))]");
  });

  it("lets the source take 30% of the viewport and the result 70% when stacked, half each side by side", () => {
    renderBoard();
    const [first, last] = [screen.getByTestId("first"), screen.getByTestId("second")];
    expect(first).toHaveClass("[--split-board-body-max:max(30dvh,18rem)]", "@2xl:[--split-board-body-max:max(50dvh,18rem)]");
    expect(last).toHaveClass("last:[--split-board-body-max:max(70dvh,18rem)]", "@2xl:last:[--split-board-body-max:max(50dvh,18rem)]");
  });

  it("puts the footer at the foot of a pane under a hairline", () => {
    renderBoard();
    expect(screen.getByTestId("footer")).toHaveClass("min-h-14", "border-t", "justify-between");
  });

  it("puts a corner control at the top end, 12px in by default and 20px for a badge", () => {
    const { rerender } = render(<SplitBoardCorner data-testid="c">x</SplitBoardCorner>);
    expect(screen.getByTestId("c")).toHaveClass("absolute", "end-3", "top-3");
    rerender(
      <SplitBoardCorner inset="badge" data-testid="c">
        x
      </SplitBoardCorner>,
    );
    expect(screen.getByTestId("c")).toHaveClass("end-5", "top-5");
    expect(splitBoardCornerVariants()).toContain("end-3");
  });

  it("keeps the field's end clear of the corner control", () => {
    expect(splitBoardInsetClassName).toBe("py-5 ps-6 pe-14");
    renderBoard();
    expect(screen.getByRole("textbox", { name: "Quelle" })).toHaveClass("pe-14");
  });

  it("passes className and props through", () => {
    render(
      <SplitBoard className="rounded-xl" aria-label="Übersetzung">
        <SplitBoardPane>a</SplitBoardPane>
      </SplitBoard>,
    );
    expect(screen.getByLabelText("Übersetzung")).toHaveClass("@container", "rounded-xl");
  });

  it("shows read-only content with the field's insets and height, scrolling and reachable by keyboard", () => {
    render(<SplitBoardContent aria-label="Ergebnis">Text</SplitBoardContent>);
    const content = screen.getByRole("region", { name: "Ergebnis" });
    expect(content).toHaveAttribute("data-slot", "split-board-content");
    expect(content).toHaveAttribute("tabindex", "0");
    for (const name of splitBoardContentClassName.split(" ")) expect(content).toHaveClass(name);
    expect(content).toHaveClass("overflow-y-auto", "min-h-72", "flex-1");
    expect(content).toHaveClass(...splitBoardInsetClassName.split(" "));
  });
});
