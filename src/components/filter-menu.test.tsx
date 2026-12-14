import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ArrowUpDown } from "lucide-react";
import { FilterMenu } from "./filter-menu";

const OPTIONS = [
  { value: "name", label: "Name" },
  { value: "size", label: "Größe" },
];

// Oracle: the option labels handed in, read back as the trigger's accessible name.
describe("FilterMenu", () => {
  it("names only the label while the value is the default", () => {
    render(<FilterMenu icon={ArrowUpDown} label="Sortieren" options={OPTIONS} value="name" defaultValue="name" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Sortieren" })).toBeInTheDocument();
  });
  it("with showValue always names the chosen option, without an icon", () => {
    render(<FilterMenu label="Sortieren" showValue options={OPTIONS} value="name" defaultValue="name" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Sortieren: Name" })).toBeInTheDocument();
  });
});
