import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { FileDropzone } from "./file-dropzone";
import { useWindowFileDrag } from "../lib/use-window-file-drag";

const file = new File(["x"], "plan.pdf", { type: "application/pdf" });
const dt = (files: File[] = [], types = ["Files"]) => ({ files, types, dropEffect: "none" });

// Oracle: the File objects handed to the drop event, and the DataTransfer
// type list a browser reports for an OS file drag ("Files").
describe("FileDropzone", () => {
  it("highlights while files hover and hands the dropped files to onFiles", () => {
    const onFiles = vi.fn();
    render(<FileDropzone onFiles={onFiles} title="Dateien hier ablegen" hint="PDF, DOCX" />);
    const zone = screen.getByText("Dateien hier ablegen").closest("[data-slot=file-dropzone]") as HTMLElement;
    fireEvent.dragEnter(zone, { dataTransfer: dt() });
    expect(zone).toHaveAttribute("data-over");
    fireEvent.drop(zone, { dataTransfer: dt([file]) });
    expect(onFiles).toHaveBeenCalledWith([file]);
    expect(zone).not.toHaveAttribute("data-over");
  });

  it("ignores a drop without files", () => {
    const onFiles = vi.fn();
    render(<FileDropzone onFiles={onFiles} title="Ablegen" />);
    fireEvent.drop(screen.getByText("Ablegen"), { dataTransfer: dt([]) });
    expect(onFiles).not.toHaveBeenCalled();
  });
});

// Oracle: the HTML drag-and-drop model — an in-app drag carries its payload
// under its own type, read with getData(type).
describe("FileDropzone dataType", () => {
  const T = "application/x-jlu-library-file";
  it("hands an in-app drag's payload to onData, not onFiles, and swaps in overTitle while over", () => {
    const onFiles = vi.fn();
    const onData = vi.fn();
    render(<FileDropzone onFiles={onFiles} dataType={T} onData={onData} title="Quellen hinzufügen" overTitle="Loslassen, um hinzuzufügen" />);
    const zone = screen.getByText("Quellen hinzufügen").closest("[data-slot=file-dropzone]") as HTMLElement;
    fireEvent.dragEnter(zone, { dataTransfer: dt([], [T]) });
    expect(zone).toHaveTextContent("Loslassen, um hinzuzufügen");
    fireEvent.drop(zone, { dataTransfer: { ...dt([], [T]), getData: (t: string) => (t === T ? '{"id":"f1"}' : "") } });
    expect(onData).toHaveBeenCalledWith('{"id":"f1"}');
    expect(onFiles).not.toHaveBeenCalled();
    expect(zone).toHaveTextContent("Quellen hinzufügen");
  });

  // Oracle: the HTML DnD model — the requested dropEffect must be one the
  // source's effectAllowed permits, or no drop happens.
  it("requests an operation the drag source allows", () => {
    render(<FileDropzone onFiles={vi.fn()} dataType={T} onData={vi.fn()} title="Z" />);
    const zone = screen.getByText("Z").closest("[data-slot=file-dropzone]") as HTMLElement;
    for (const [allowed, want] of [["copy", "copy"], ["link", "link"], ["copyLink", "copy"], ["move", "move"]] as const) {
      const transfer = { ...dt([], [T]), effectAllowed: allowed, dropEffect: "none" };
      fireEvent.dragOver(zone, { dataTransfer: transfer });
      expect(transfer.dropEffect).toBe(want);
    }
  });

  it("does not highlight for a drag it would not accept", () => {
    render(<FileDropzone onFiles={vi.fn()} dataType={T} onData={vi.fn()} title="Z" overTitle="Loslassen" />);
    const zone = screen.getByText("Z").closest("[data-slot=file-dropzone]") as HTMLElement;
    fireEvent.dragEnter(zone, { dataTransfer: dt([], ["text/plain"]) });
    expect(zone).not.toHaveAttribute("data-over");
    expect(zone).toHaveTextContent("Z");
  });

  it("still takes OS files when a dataType is set", () => {
    const onFiles = vi.fn();
    render(<FileDropzone onFiles={onFiles} dataType={T} onData={vi.fn()} title="Ablegen" />);
    fireEvent.drop(screen.getByText("Ablegen"), { dataTransfer: { ...dt([file]), getData: () => "" } });
    expect(onFiles).toHaveBeenCalledWith([file]);
  });
});

describe("FileDropzone onBrowse", () => {
  it("is a button that opens the picker by click, Enter and Space", () => {
    const onBrowse = vi.fn();
    render(<FileDropzone onFiles={() => {}} onBrowse={onBrowse} title="Dateien hier ablegen" aria-label="Dateien hochladen" />);
    const zone = screen.getByRole("button", { name: "Dateien hochladen" });
    fireEvent.click(zone);
    fireEvent.keyDown(zone, { key: "Enter" });
    fireEvent.keyDown(zone, { key: " " });
    expect(onBrowse).toHaveBeenCalledTimes(3);
  });
});

describe("useWindowFileDrag", () => {
  const fire = (type: string, types = ["Files"]) => {
    const e = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(e, "dataTransfer", { value: { types } });
    act(() => { window.dispatchEvent(e); });
    return e;
  };

  it("is true between the first file dragenter and the matching dragleave or drop", () => {
    const { result } = renderHook(() => useWindowFileDrag());
    fire("dragenter");
    fire("dragenter");
    expect(result.current).toBe(true);
    fire("dragleave");
    expect(result.current).toBe(true);
    fire("dragleave");
    expect(result.current).toBe(false);
    fire("dragenter");
    const drop = fire("drop");
    expect(result.current).toBe(false);
    expect(drop.defaultPrevented).toBe(true);
  });

  it("ignores drags that carry no files", () => {
    const { result } = renderHook(() => useWindowFileDrag());
    fire("dragenter", ["text/plain"]);
    expect(result.current).toBe(false);
  });

  it("also counts the in-app drag types it is given, but never cancels their drop", () => {
    const { result } = renderHook(() => useWindowFileDrag(true, ["Files", "application/x-jlu-library-file"]));
    fire("dragenter", ["application/x-jlu-library-file"]);
    expect(result.current).toBe(true);
    expect(fire("dragover", ["application/x-jlu-library-file"]).defaultPrevented).toBe(false);
    expect(fire("drop", ["application/x-jlu-library-file"]).defaultPrevented).toBe(false);
    expect(result.current).toBe(false);
  });

  it("starts over when the types change mid-drag", () => {
    const { result, rerender } = renderHook(({ types }) => useWindowFileDrag(true, types), {
      initialProps: { types: ["Files", "application/x-a"] },
    });
    fire("dragenter", ["application/x-a"]);
    expect(result.current).toBe(true);
    rerender({ types: ["Files"] });
    expect(result.current).toBe(false);
  });
});

// Oracle: the developer's request (27.10.2026) — translucent at rest so a
// glow shows through, the accent colour (primary) on hover.
describe("FileDropzone variant=translucent", () => {
  it("is see-through at rest and takes the accent colour on hover", () => {
    render(<FileDropzone variant="translucent" title="Hochladen" onFiles={() => undefined} data-testid="zone" />);
    const zone = screen.getByTestId("zone");
    expect(zone).toHaveClass("bg-surface-container-lowest/40", "hover:bg-primary/10");
    expect(zone.className).not.toMatch(/(^| )bg-surface-container-lowest( |$)/);
  });

  it("keeps the opaque surface by default", () => {
    render(<FileDropzone title="Hochladen" onFiles={() => undefined} data-testid="zone" />);
    expect(screen.getByTestId("zone")).toHaveClass("bg-surface-container-lowest");
  });
});


describe("FileDropzone over (controlled)", () => {
  it("shows the caller's over state and leaves the drag events to the caller", () => {
    const onDragEnter = vi.fn();
    const onDrop = vi.fn();
    const { rerender } = render(<FileDropzone title="Neuer Ordner" over={false} onDragEnter={onDragEnter} onDrop={onDrop} />);
    const zone = document.querySelector<HTMLElement>("[data-slot=file-dropzone]")!;
    fireEvent.dragEnter(zone, { dataTransfer: { types: ["Files"], files: [] } });
    expect(onDragEnter).toHaveBeenCalledTimes(1);
    expect(zone).not.toHaveAttribute("data-over");
    rerender(<FileDropzone title="Neuer Ordner" over onDragEnter={onDragEnter} onDrop={onDrop} />);
    expect(zone).toHaveAttribute("data-over");
    fireEvent.drop(zone, { dataTransfer: { types: ["Files"], files: [] } });
    expect(onDrop).toHaveBeenCalledTimes(1);
  });
});

describe("FileDropzone props", () => {
  // Oracle: the zone's own drop handling needs `onFiles`; a caller `onDrop`
  // only belongs to a controlled `over` (else it would be silently dropped).
  it("refuses onDrop without a controlled over, and a zone without onFiles", () => {
    // @ts-expect-error onDrop needs `over`
    void (<FileDropzone title="x" onFiles={() => {}} onDrop={() => {}} />);
    // @ts-expect-error the zone's own drag needs onFiles
    void (<FileDropzone title="x" />);
    void (<FileDropzone title="x" over={false} onDrop={() => {}} />);
    expect(true).toBe(true);
  });
});

describe("FileDropzone layout=inline", () => {
  it("puts icon and title in one row and drops the hint", () => {
    render(<FileDropzone title="Neuer Ordner" hint="PDF, DOCX" layout="inline" onFiles={() => {}} />);
    const zone = document.querySelector<HTMLElement>("[data-slot=file-dropzone]")!;
    expect(zone).toHaveClass("flex-row");
    expect(zone).not.toHaveClass("flex-col");
    expect(screen.queryByText("PDF, DOCX")).toBeNull();
  });
});

describe("FileDropzone layout=inline height", () => {
  // Oracle: a toolbar row is 36px (JustRAG's file library filter row); the
  // inline zone in its place must not grow it: 2×2px border + 2×4px padding + a 20px line = 32px.
  it("keeps slim padding so the row it replaces sets the height", () => {
    render(<FileDropzone title="Neuer Ordner" layout="inline" over={false} />);
    const zone = document.querySelector<HTMLElement>("[data-slot=file-dropzone]")!;
    expect(zone).toHaveClass("py-1", "border-2");
    expect(zone.className).not.toMatch(/\b(p|py)-([2-9]|1\d)/);
  });
});
