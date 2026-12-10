import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MarkdownField } from "./markdown-field";

// jsdom performs no layout: ProseMirror measures the selection when the document is focused.
beforeAll(() => {
  const emptyRects = () => Object.assign([], { item: () => null }) as unknown as DOMRectList;
  Range.prototype.getClientRects = emptyRects;
  Range.prototype.getBoundingClientRect = () => new DOMRect();
  (Text.prototype as unknown as { getClientRects: () => DOMRectList }).getClientRects = emptyRects;
  document.elementFromPoint = () => null;
});

// ORACLE: CommonMark syntax itself — `# ` is a level-1 heading, `**x**` bold, `- ` a bullet item.
describe("MarkdownField", () => {
  it("shows markdown as formatted text in a textbox with the given name", () => {
    render(<MarkdownField aria-label="Text" value={"# Titel\n\nEin **fetter** Satz.\n\n- eins\n- zwei"} />);
    const field = screen.getByRole("textbox", { name: "Text" });
    expect(field).toHaveAttribute("aria-multiline", "true");
    expect(field.querySelector("h1")).toHaveTextContent("Titel");
    expect(field.querySelector("strong")).toHaveTextContent("fetter");
    expect(field.querySelectorAll("li")).toHaveLength(2);
  });

  it("scrolls by itself and keeps a caller's minimum height, so a pane of limited height can cap it", () => {
    render(<MarkdownField aria-label="Text" className="min-h-72" value="Ein Satz." />);
    const field = screen.getByRole("textbox", { name: "Text" });
    // Its own overflow gives it an automatic minimum height of 0; the caller's `min-h-*` is the floor,
    // and no wrapper rule above it overrides that.
    expect(field).toHaveClass("overflow-y-auto", "min-h-72");
    expect(field.parentElement).not.toHaveClass("[&>div]:min-h-0");
  });

  it("has no toolbar and no frame of its own", () => {
    const { container } = render(<MarkdownField aria-label="Text" value="x" />);
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector("[data-slot=markdown-field]")).not.toHaveClass("border");
  });

  it("reports what is typed as markdown, formatting included", async () => {
    const onChange = vi.fn();
    render(<MarkdownField aria-label="Text" onChange={onChange} />);
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.keyboard("## Titel");
    await waitFor(() => expect(onChange.mock.lastCall?.[0]).toMatch(/^## Titel\s*$/));
    expect(screen.getByRole("textbox").querySelector("h2")).toHaveTextContent("Titel");
  });

  it("formats markdown pasted as plain text", async () => {
    const onChange = vi.fn();
    render(<MarkdownField aria-label="Text" onChange={onChange} />);
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.paste("# Titel\n\nEin **fetter** Satz.\n\n- eins\n- zwei");
    const box = screen.getByRole("textbox");
    expect(box.querySelector("h1")).toHaveTextContent("Titel");
    expect(box.querySelector("strong")).toHaveTextContent("fetter");
    expect(box.querySelectorAll("ul > li")).toHaveLength(2);
    await waitFor(() => expect(onChange.mock.lastCall?.[0]).toContain("# Titel"));
  });

  it("keeps a paste in the middle of a line in that line, and in code as typed", async () => {
    render(<MarkdownField aria-label="Text" value="abcdef" />);
    const box = screen.getByRole("textbox");
    await userEvent.click(box);
    // The caret after "abc" (jsdom has no Home/Arrow key movement).
    const range = document.createRange();
    range.setStart(box.querySelector("p")!.firstChild!, 3);
    range.collapse(true);
    window.getSelection()!.removeAllRanges();
    window.getSelection()!.addRange(range);
    document.dispatchEvent(new Event("selectionchange"));
    await userEvent.paste("XYZ");
    expect(box.querySelectorAll("p")).toHaveLength(1);
    expect(box).toHaveTextContent("abcXYZdef");
  });

  it("pastes into a code block as plain text", async () => {
    render(<MarkdownField aria-label="Text" value={"```\nx\n```"} />);
    const box = screen.getByRole("textbox");
    await userEvent.click(box.querySelector("code")!);
    await userEvent.paste("# nicht formatiert");
    expect(box.querySelector("h1")).toBeNull();
    expect(box.querySelectorAll("pre")).toHaveLength(1);
  });

  it("does not call a field invalid for aria-invalid=false", () => {
    render(<MarkdownField aria-label="Text" aria-invalid="false" />);
    expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
  });

  it("turns a typed markdown rule into formatting", async () => {
    const onChange = vi.fn();
    render(<MarkdownField aria-label="Text" onChange={onChange} />);
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.keyboard("- eins");
    expect(screen.getByRole("textbox").querySelector("ul > li")).toHaveTextContent("eins");
    await waitFor(() => expect(onChange.mock.lastCall?.[0]).toMatch(/^- eins\s*$/));
  });

  it("keeps a markdown table as a table and writes it back", async () => {
    const onChange = vi.fn();
    render(<MarkdownField aria-label="Text" value={"| A | B |\n|---|---|\n| 1 | 2 |"} onChange={onChange} />);
    expect(screen.getByRole("table")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("cell", { name: "1" }));
    await userEvent.keyboard("x");
    await waitFor(() => expect(onChange.mock.lastCall?.[0]).toMatch(/\| A\s*\| B\s*\|/));
  });

  it("shows the placeholder while it is empty", () => {
    render(<MarkdownField aria-label="Text" placeholder="Text eingeben" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("data-placeholder-text", "Text eingeben");
  });

  it("does not load an image: the alt text stands in, and the markdown keeps the image", async () => {
    const onChange = vi.fn();
    render(<MarkdownField aria-label="Text" value="Davor ![Logo](https://example.org/l.png) danach" onChange={onChange} />);
    const field = screen.getByRole("textbox");
    expect(field.querySelector("img")).toBeNull();
    expect(field).toHaveTextContent("Logo");
    await userEvent.click(field);
    await userEvent.keyboard("!");
    await waitFor(() => expect(onChange.mock.lastCall?.[0]).toContain("![Logo](https://example.org/l.png)"));
  });

  it("hands key presses to onKeyDown, which can stop the editor", async () => {
    const onKeyDown = vi.fn((event: KeyboardEvent) => event.key === "Enter" && event.ctrlKey);
    const onChange = vi.fn();
    render(<MarkdownField aria-label="Text" value="eins" onKeyDown={onKeyDown} onChange={onChange} />);
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    expect(onKeyDown).toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("is not editable while read-only", () => {
    render(<MarkdownField aria-label="Text" value="eins" readOnly />);
    const field = screen.getByRole("textbox");
    expect(field).toHaveAttribute("contenteditable", "false");
    expect(field).toHaveAttribute("aria-readonly", "true");
  });

  it("puts the typography and the caller's class on the editable element and passes the names through", () => {
    render(
      <MarkdownField aria-label="Text" aria-describedby="hinweis" lang="de" dir="auto" size="lg" className="mine" value="x" />,
    );
    const field = screen.getByRole("textbox");
    expect(field).toHaveClass("text-xl", "mine", "text-on-surface");
    expect(field).toHaveAttribute("aria-describedby", "hinweis");
    expect(field).toHaveAttribute("lang", "de");
    expect(field).toHaveAttribute("dir", "auto");
  });

  it("marks itself invalid when asked to", () => {
    render(<MarkdownField aria-label="Text" aria-invalid value="x" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
  });
});
