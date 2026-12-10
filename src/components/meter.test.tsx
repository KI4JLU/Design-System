import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Meter, MeterLabel, MeterTrack } from "./meter";
import { SegmentedMeter } from "./segmented-meter";

describe("Meter", () => {
  it("names the default track from the meter's aria-label", () => {
    const { container } = render(<Meter value={40} aria-label="Speicher" />);
    expect(screen.getByRole("meter", { name: "Speicher" })).toBeInTheDocument();
    expect(container.querySelector('[data-slot="meter"]')).not.toHaveAttribute("aria-label");
  });

  it("names the default track from the meter's aria-labelledby", () => {
    render(<><span id="quota">Kontingent</span><Meter value={40} aria-labelledby="quota" /></>);
    expect(screen.getByRole("meter", { name: "Kontingent" })).toBeInTheDocument();
  });

  it("keeps the name from MeterLabel and an explicit label on a supplied track", () => {
    render(<Meter value={40}><MeterLabel>Speicher</MeterLabel><MeterTrack /></Meter>);
    expect(screen.getByRole("meter", { name: "Speicher" })).toBeInTheDocument();
    render(<Meter value={10}><MeterLabel>Speicher</MeterLabel><MeterTrack aria-label="Belegt" /></Meter>);
    expect(screen.getByRole("meter", { name: "Belegt" })).toBeInTheDocument();
  });

  it("leaves the free share unfilled in forced colours", () => {
    const { container } = render(<SegmentedMeter segments={[{ label: "Dateien", value: 31, tone: "chart-2" }]} />);
    const [used, free] = container.querySelectorAll('[data-slot="meter-segment"]');
    expect(used).toHaveClass("forced-colors:bg-[Highlight]");
    expect(free).toHaveClass("forced-colors:bg-[Canvas]");
    expect(free).not.toHaveClass("forced-colors:bg-[Highlight]");
  });
});
