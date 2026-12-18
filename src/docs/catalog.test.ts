import { describe, expect, it } from "vitest";
import { buildCatalog, countItems, summarize, type IndexEntry, type ManifestComponent } from "./catalog";

const entry = (id: string, title: string, type: IndexEntry["type"] = "story", tags?: string[]): [string, IndexEntry] => [
  id,
  { id, title, name: id.split("--")[1], type, tags },
];

describe("summarize", () => {
  it("keeps the first sentence, on one line", () => {
    expect(summarize("Shared button. Colors reference\nsemantic tokens.")).toBe("Shared button.");
    expect(summarize("A count over an icon's\n  top-right corner: wrap the icon.\n\nSecond paragraph.")).toBe(
      "A count over an icon's top-right corner: wrap the icon.",
    );
  });

  it("does not stop at a full stop in code or after an abbreviation", () => {
    expect(summarize("Reads `tokens.css` once. Then caches.")).toBe("Reads `tokens.css` once.");
    expect(summarize("A status chip, e.g. a role. Not a button.")).toBe("A status chip, e.g. a role.");
  });

  it("drops markdown emphasis and closes a paragraph that leads into a list", () => {
    expect(summarize("A page that is **one grid of cards**. More.")).toBe("A page that is one grid of cards.");
    expect(summarize("The textarea in two layouts:\n\n- One line")).toBe("The textarea in two layouts.");
  });

  it("returns a sentence without a full stop whole, and nothing for nothing", () => {
    expect(summarize("A framed list of people")).toBe("A framed list of people");
    expect(summarize(undefined)).toBe("");
    expect(summarize("  ")).toBe("");
  });
});

describe("buildCatalog", () => {
  const entries = Object.fromEntries([
    entry("introduction--docs", "Introduction", "docs"),
    entry("templates-pagelayout--docs", "Templates/PageLayout", "docs"),
    entry("templates-pagelayout--feed", "Templates/PageLayout"),
    entry("templates-native-shell--overview", "Templates/Native shell", "story", ["view"]),
    entry("primitives-stack--default", "Primitives/Stack"),
    entry("components-overview--docs", "Components/Overview", "docs"),
    entry("components-forms-input--docs", "Components/Forms/Input", "docs"),
    entry("components-forms-input--default", "Components/Forms/Input"),
    entry("components-forms-input--invalid", "Components/Forms/Input"),
    entry("components-actions-button--docs", "Components/Actions/Button", "docs"),
    entry("components-actions-button--playground", "Components/Actions/Button"),
    entry("components-highlight--default", "Components/Highlight"),
    entry("internals-appshell--default", "Internals/AppShell"),
  ]);
  const components: Record<string, ManifestComponent> = {
    "components-forms-input": { id: "components-forms-input", name: "Input", description: "A text field. With a label." },
    "components-actions-button": {
      id: "components-actions-button",
      name: "Button",
      reactDocgen: { description: "" },
      docs: {
        "components-actions-button--docs": {
          content: 'import { Meta } from "x";\n\n<Meta of={S} />\n\n# Button\n\nThe system\'s **button**. A second sentence.\n\n<Canvas />',
        },
      },
    },
    "primitives-stack": { id: "primitives-stack", name: "Stack", reactDocgen: { description: "Vertical rhythm." } },
    "templates-pagelayout": {
      id: "templates-pagelayout",
      name: "PageLayout",
      docs: { "templates-pagelayout--docs": { content: "<Meta of={S} />\n\n# PageLayout\n\nOne page. More.\n" } },
    },
  };
  const catalog = buildCatalog(entries, components);

  it("lists the sections that hold building blocks, in their fixed order", () => {
    expect(catalog.map((section) => section.name)).toEqual(["Components", "Primitives", "Templates"]);
    expect(catalog.map(countItems)).toEqual([3, 1, 1]);
  });

  it("keeps the sidebar's groups and their order, and leaves out docs-only pages", () => {
    const groups = catalog[0].groups.map((group) => [group.name, group.items.map((item) => item.name)]);
    expect(groups).toEqual([
      ["Forms", ["Input"]],
      ["Actions", ["Button"]],
      ["", ["Highlight"]],
    ]);
  });

  it("takes the sentence from the JSDoc, else none — a component's guide is no source for it", () => {
    const [input, button, highlight] = catalog[0].groups.map((group) => group.items[0]);
    expect(input).toMatchObject({ summary: "A text field.", guide: false, stories: 2 });
    expect(button).toMatchObject({ summary: "", guide: true });
    expect(highlight.summary).toBe("");
  });

  it("does not let a template take its sentence from its written page either", () => {
    expect(catalog[2].groups[0].items[0]).toMatchObject({ name: "PageLayout", summary: "", guide: true });
  });

  it("links to the docs page, or to the first story where there is none", () => {
    expect(catalog[0].groups[0].items[0].href).toBe("./?path=/docs/components-forms-input--docs");
    expect(catalog[1].groups[0].items[0].href).toBe("./?path=/story/primitives-stack--default");
  });
});
