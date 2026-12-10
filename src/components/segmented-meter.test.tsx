import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SegmentedMeter, SegmentedMeterLegend } from "./segmented-meter";

describe("SegmentedMeter", () => {
  it("announces the shares and free space even without a legend", () => {
    render(<SegmentedMeter segments={[{ label: "Dateien", value: 31, tone: "chart-2" }]} />);
    expect(screen.getByRole("img", { name: "Dateien 31 %, Frei 69 %" })).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("keeps the legend, accessible summary and paint within the available capacity", () => {
    render(<SegmentedMeter segments={[
      { label: "A", description: "Anweisungen", value: 90, tone: "chart-1" },
      { label: "B", value: 25, tone: "chart-3" },
    ]} threshold={{ value: 80, label: "Zusammenfassen ab 80 %" }}>
      <SegmentedMeterLegend />
    </SegmentedMeter>);
    expect(screen.getByRole("img")).toHaveAccessibleName("A 90 %, B 10 %, Frei 0 %");
    expect(within(screen.getByRole("list")).getByText("Anweisungen")).toBeInTheDocument();
    expect(screen.getByText("10 %")).toBeInTheDocument();
    expect(screen.getByText("Zusammenfassen ab 80 %")).toBeInTheDocument();
    expect(within(screen.getByRole("list")).getByText("Frei")).toBeInTheDocument();
  });

  it("formats the text alternative with the given formatter", () => {
    render(<SegmentedMeter segments={[{ label: "Files", value: 31, tone: "chart-1" }]} freeLabel="Free" format={value => `${value}%`} />);
    expect(screen.getByRole("img")).toHaveAccessibleName("Files 31%, Free 69%");
  });

  it("represents an empty meter in the caller's language", () => {
    render(<SegmentedMeter segments={[]} freeLabel="Free"><SegmentedMeterLegend /></SegmentedMeter>);
    expect(screen.getByRole("img")).toHaveAccessibleName("Free 100 %");
    expect(screen.getByRole("listitem")).toHaveTextContent("Free100 %");
  });
});
