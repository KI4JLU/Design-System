import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Dialog, DialogContent, DialogEyebrow, DialogFooter, DialogTitle } from "./dialog";

function renderSized(props: React.ComponentProps<typeof DialogContent>) {
  return render(
    <Dialog open>
      <DialogContent aria-describedby={undefined} {...props}>
        <DialogTitle>Titel</DialogTitle>
      </DialogContent>
    </Dialog>,
  );
}

function renderDialog(closeLabel?: string) {
  return render(
    <Dialog open>
      <DialogContent aria-describedby={undefined} closeLabel={closeLabel}>
        <DialogTitle>Titel</DialogTitle>
      </DialogContent>
    </Dialog>,
  );
}

describe("DialogContent", () => {
  it("labels the built-in close button 'Schließen' by default", () => {
    renderDialog();
    expect(
      screen.getByRole("button", { name: "Schließen" }),
    ).toBeInTheDocument();
  });

  it("closeLabel overrides the close button's accessible name", () => {
    renderDialog("Close");
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Schließen" }),
    ).not.toBeInTheDocument();
  });
});

describe("DialogContent showClose", () => {
  it("renders the close button by default and leaves it out on request", () => {
    const { rerender } = render(
      <Dialog open>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Titel</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument();
    rerender(
      <Dialog open>
        <DialogContent aria-describedby={undefined} showClose={false}>
          <DialogTitle>Titel</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.queryByRole("button", { name: "Schließen" })).toBeNull();
  });
});

describe("DialogFooter layout", () => {
  it("defaults to end and switches to the equal-halves grid with fill", () => {
    render(
      <Dialog open>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>T</DialogTitle>
          <DialogEyebrow>Status</DialogEyebrow>
          <DialogFooter data-testid="end">a</DialogFooter>
          <DialogFooter data-testid="fill" layout="fill">b</DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByTestId("end")).toHaveAttribute("data-layout", "end");
    expect(screen.getByTestId("fill")).toHaveAttribute("data-layout", "fill");
    expect(screen.getByTestId("fill")).toHaveClass("sm:grid-cols-2");
    expect(screen.getByText("Status")).toHaveAttribute("data-slot", "dialog-eyebrow");
  });
});

describe("DialogContent size and scrollable", () => {
  it("is 32rem wide and does not scroll by default, as before", () => {
    renderSized({});
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("max-w-lg");
    expect(dialog).not.toHaveClass("overflow-y-auto");
  });

  it("names its width with size", () => {
    const { unmount } = renderSized({ size: "lg" });
    expect(screen.getByRole("dialog")).toHaveClass("max-w-xl");
    expect(screen.getByRole("dialog")).not.toHaveClass("max-w-lg");
    unmount();
    renderSized({ size: "xl" });
    expect(screen.getByRole("dialog")).toHaveClass("max-w-2xl");
  });

  it("scrolls inside the viewport and keeps one shrinkable column when scrollable", () => {
    renderSized({ scrollable: true });
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("max-h-9/10", "overflow-y-auto", "grid-cols-[minmax(0,1fr)]");
  });

  it("lets a call site's className win over the size, as the other props do", () => {
    renderSized({ size: "lg", className: "sm:max-w-3xl" });
    expect(screen.getByRole("dialog")).toHaveClass("sm:max-w-3xl");
  });
});
