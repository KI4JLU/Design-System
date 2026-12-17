import { isValidElement, type ReactElement, type ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { markSlots, markStory, slotRange, StorySlots, templateProps, templateSlots } from "./template-slots";

// What Storybook attaches to a component, as far as it is read here.
const Template = Object.assign(() => null, {
  __docgenInfo: {
    props: {
      title: { required: true, tsType: { name: "ReactNode", raw: "React.ReactNode" }, description: "The title. More." },
      items: { tsType: { name: "Array", raw: "React.ReactNode[]" }, description: "The cells." },
      groups: { tsType: { name: "Array", raw: "Group[]" }, description: "Cells in groups.\n\n@slot" },
      search: { tsType: { name: "ReactNode", raw: "React.ReactNode" }, description: "Old.\n\n@deprecated Gone soon." },
      locked: { tsType: { name: "never" }, description: "" },
      renderGroup: { tsType: { name: "signature", raw: "(grid: ReactElement) => React.ReactNode" }, description: "Wraps." },
      cols: { tsType: { name: "number" }, description: "Columns.", defaultValue: { value: "3" } },
    },
  },
});

const slotOf = (node: unknown) =>
  isValidElement(node) ? (node as ReactElement<Record<string, unknown>>).props.name : undefined;

describe("templateProps", () => {
  it("takes content props and @slot props as slots, and leaves out deprecated ones", () => {
    expect(templateSlots(Template).map(({ name, slot }) => [name, slot])).toEqual([
      ["title", "node"],
      ["items", "node"],
      ["groups", "structured"],
    ]);
    expect(templateProps(Template).find((prop) => prop.name === "title")).toMatchObject({ required: true, purpose: "The title." });
    expect(templateProps(Template).find((prop) => prop.name === "groups")!.purpose).toBe("Cells in groups.");
    expect(templateProps(Template).find((prop) => prop.name === "cols")).toMatchObject({ slot: undefined, defaultValue: "3" });
  });
});

it("leaves out a field that takes nothing", () => {
  expect(templateProps(Template).map((prop) => prop.name)).not.toContain("locked");
});

describe("markSlots", () => {
  it("marks content, keeps keys, and changes nothing else", () => {
    const marked = markSlots(Template, { title: "Projects", cols: 2, items: [<b key="a">A</b>] }, true);
    expect(slotOf(marked.title)).toBe("title");
    expect(marked.cols).toBe(2);
    const [cell] = marked.items as ReactElement[];
    expect([slotOf(cell), cell.key]).toEqual(["items", "a"]);
  });

  it("leaves text as text while the marks are hidden", () => {
    const args = { title: "Projects", items: ["A", 2] };
    expect(markSlots(Template, args, false)).toEqual(args);
  });

  it("leaves what renders nothing alone, so a template still sees no cells", () => {
    const items: ReactNode[] = [null, undefined, false, "", [null, false]];
    expect(markSlots(Template, { items, title: null }, true)).toEqual({ items, title: null });
  });

  it("marks the elements inside a structure, not its ids", () => {
    const [group] = markSlots(Template, { groups: [{ id: "a", label: <i>Label</i> }] }, true).groups as Record<string, unknown>[];
    expect(group.id).toBe("a");
    expect(slotOf(group.label)).toBe("groups.label");
  });

  it("puts marks around the content only while they show, and the content keeps its state", async () => {
    const page = (shown: boolean) => <p>{markSlots(Template, { title: <input aria-label="Name" /> }, shown).title as ReactNode}</p>;
    const { container, rerender } = render(page(false));
    expect(container.innerHTML).toBe('<p><input aria-label="Name"></p>');
    const input = screen.getByRole("textbox");
    await userEvent.type(input, "Jane");

    rerender(page(true));
    expect(screen.getByRole("textbox")).toBe(input);
    expect(input).toHaveValue("Jane");
    const range = slotRange(container.querySelector("[data-template-slot='title']")!);
    expect([...range.cloneContents().children].map((element) => element.localName)).toEqual(["input"]);

    rerender(page(false));
    expect(screen.getByRole("textbox")).toBe(input);
  });
});

describe("markStory", () => {
  it("marks what the template renders, and leaves the story's own elements as written", () => {
    const Page = Object.assign(({ title }: { title?: ReactNode }) => <h1>{title}</h1>, {
      displayName: "Page",
      __docgenInfo: Template.__docgenInfo,
    });
    const args = { title: <b>Projects</b> };
    const story = markStory(<div><p>Around it</p><Page {...args} /></div>, Page, args) as ReactElement<{ children: ReactElement[] }>;
    const [, page] = story.props.children;
    expect((page.type as { displayName?: string }).displayName).toBe("Page");
    expect(page.props).toEqual(args);

    const { container } = render(<StorySlots value={{ template: Page, shown: true }}>{story}</StorySlots>);
    expect(container.querySelector("h1 > template")).toHaveAttribute("data-template-slot", "title");
  });
});
