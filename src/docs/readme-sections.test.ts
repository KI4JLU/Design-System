import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readmeSection } from "./readme-sections";

const sample = [
  "# Title",
  "## Setup",
  "Read [the rules](docs/RULES.md) and [the site](https://example.org), or [below](#usage).",
  "```md",
  "## not a heading",
  "```",
  "### Sub",
  "more",
  "## Development",
  "internal",
].join("\n");

describe("readmeSection", () => {
  it("returns the section with its subsections, up to the next `##`", () => {
    const section = readmeSection(sample, "Setup");
    expect(section.startsWith("## Setup")).toBe(true);
    expect(section).toContain("## not a heading");
    expect(section).toContain("### Sub\nmore");
    expect(section).not.toContain("Development");
  });

  it("turns links into the repository into GitHub links and leaves the others", () => {
    const section = readmeSection(sample, "Setup");
    expect(section).toContain("[the rules](https://github.com/KI4JLU/Design-System/blob/main/docs/RULES.md)");
    expect(section).toContain("[the site](https://example.org)");
    expect(section).toContain("[below](#usage)");
  });

  it("throws for a section that does not exist", () => {
    expect(() => readmeSection(sample, "Install")).toThrow(/no "## Install" section/);
  });

  // The oracle for `Installation.mdx`: the headings it asks for are in the real README.
  it("finds the sections the Installation page renders", () => {
    const readme = readFileSync("README.md", "utf8");
    expect(readmeSection(readme, "Installing in a project")).toContain("npm install");
    expect(readmeSection(readme, "Setup (Tailwind 4 app)")).toContain("@ki4jlu/design-system/eslint-plugin");
  });
});
