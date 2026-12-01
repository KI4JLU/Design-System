import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { Markdown } from "./markdown";

const labels = { copyCode: "Kopieren", copiedCode: "Fertig" };

describe("Markdown", () => {
  it("renders headings, emphasis, lists and quotes as elements", () => {
    render(
      <Markdown>{`# Titel\n\nText mit **fett**, *kursiv* und ~~weg~~.\n\n- eins\n- zwei\n\n1. a\n2. b\n\n> Zitat`}</Markdown>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Titel" })).toBeInTheDocument();
    expect(screen.getByText("fett").tagName).toBe("STRONG");
    expect(screen.getByText("kursiv").tagName).toBe("EM");
    expect(screen.getByText("weg").tagName).toBe("DEL");
    expect(screen.getAllByRole("list")).toHaveLength(2);
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("Zitat").closest("blockquote")).not.toBeNull();
  });

  it("is a labelled region of tokens only: the root carries the typography", () => {
    const { container } = render(<Markdown size="lg">x</Markdown>);
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute("data-slot", "markdown");
    expect(root).toHaveClass("text-xl", "text-on-surface");
  });

  it("takes the body text size by default", () => {
    const { container } = render(<Markdown>x</Markdown>);
    expect(container.firstElementChild).toHaveClass("text-body-base");
  });

  it("opens links in a new tab without handing over the opener", () => {
    render(<Markdown>{"[JLU](https://www.uni-giessen.de)"}</Markdown>);
    const link = screen.getByRole("link", { name: "JLU" });
    expect(link).toHaveAttribute("href", "https://www.uni-giessen.de");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("strips a javascript: link target", () => {
    render(<Markdown>{"[klick](javascript:alert(1))"}</Markdown>);
    const link = screen.queryByRole("link", { name: "klick" });
    expect(link?.getAttribute("href") ?? "").not.toMatch(/javascript:/i);
  });

  it("drops HTML inside the text instead of rendering it", () => {
    const { container } = render(
      <Markdown>{'Hallo <script>window.x = 1</script><img src="https://evil.example/p.png"> <b>fett?</b>'}</Markdown>,
    );
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("b")).toBeNull();
    expect(container).toHaveTextContent("Hallo");
  });

  it("does not load images by default: the alt text stands in", () => {
    const { container } = render(<Markdown>{"![Das Logo](https://example.org/logo.png)"}</Markdown>);
    expect(container.querySelector("img")).toBeNull();
    expect(container).toHaveTextContent("Das Logo");
  });

  it("loads images when asked to", () => {
    render(<Markdown images>{"![Das Logo](https://example.org/logo.png)"}</Markdown>);
    expect(screen.getByRole("img", { name: "Das Logo" })).toHaveAttribute("src", "https://example.org/logo.png");
  });

  it("shows inline code as code and a fenced block as a CodeBlock with its language and copy button", () => {
    const { container } = render(
      <Markdown labels={labels}>{"Das `x` hier\n\n```python\nprint(1)\n```"}</Markdown>,
    );
    expect(screen.getByText("x").tagName).toBe("CODE");
    const block = container.querySelector("[data-slot=code-block]") as HTMLElement;
    expect(block).not.toBeNull();
    expect(within(block).getByText("python")).toBeInTheDocument();
    expect(block).toHaveTextContent("print(1)");
    expect(within(block).getByRole("button", { name: "Kopieren" })).toBeInTheDocument();
  });

  it("renders GFM tables inside a wrapper that scrolls on its own", () => {
    const { container } = render(<Markdown>{"| A | B |\n|---|---|\n| 1 | 2 |"}</Markdown>);
    const wrapper = container.querySelector("[data-slot=markdown-table]")!;
    expect(within(wrapper as HTMLElement).getByRole("table")).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["A", "B"]);
  });

  it("renders task lists with disabled checkboxes, named by their state", () => {
    render(<Markdown>{"- [x] fertig\n- [ ] offen"}</Markdown>);
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes.map((box) => box.getAttribute("aria-label"))).toEqual(["Erledigt", "Offen"]);
    expect(boxes).toHaveLength(2);
    expect(boxes[0]).toBeChecked();
    expect(boxes[1]).not.toBeChecked();
    for (const box of boxes) expect(box).toBeDisabled();
  });

  it("renders an empty text as an empty root", () => {
    const { container } = render(<Markdown>{""}</Markdown>);
    expect(container.firstElementChild).toBeEmptyDOMElement();
  });

  it("passes className, lang and dir through", () => {
    const { container } = render(
      <Markdown className="mine" lang="ar" dir="rtl">
        {"x"}
      </Markdown>,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveClass("mine");
    expect(root).toHaveAttribute("lang", "ar");
    expect(root).toHaveAttribute("dir", "rtl");
  });

  describe("changes", () => {
    it("marks replaced words inside formatted text, with the arrow", () => {
      const { container } = render(
        <Markdown
          changes={[
            { type: "equal", text: "## " },
            { type: "delete", text: "Alt", trailing: " " },
            { type: "arrow" },
            { type: "insert", text: "Neu", trailing: " " },
            { type: "equal", text: "Titel\n\nEin **fetter** Satz." },
          ]}
        />,
      );
      expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("gelöscht: Alt → eingefügt: Neu Titel");
      expect(container.querySelector("h2 del")).toHaveTextContent("Alt");
      expect(container.querySelector("h2 ins")).toHaveTextContent("Neu");
      expect(container.querySelector("strong")).toHaveTextContent("fetter");
      expect(container.textContent).not.toMatch(/[\uE000-\uE004]/);
    });

    it("takes a link's address from the new text and exposes data-change", () => {
      const { container } = render(
        <Markdown
          changes={[
            { type: "equal", text: "[Seite](https://example.org/" },
            { type: "delete", text: "alt" },
            { type: "insert", text: "neu" },
            { type: "equal", text: ") danach" },
          ]}
        />,
      );
      expect(screen.getByRole("link", { name: /Seite/ })).toHaveAttribute("href", "https://example.org/neu");
      expect(container.querySelector("ins[data-change=insert]")).toBeNull();
      expect(container.textContent).not.toMatch(/[\uE000-\uE004]/);
    });

    it("marks a change in inline code as its own code, and stops at its end", () => {
      const { container } = render(
        <Markdown
          changes={[
            { type: "equal", text: "Das `" },
            { type: "delete", text: "foo" },
            { type: "insert", text: "bar" },
            { type: "equal", text: "` bleibt." },
          ]}
        />,
      );
      expect(container.querySelector("del code")).toHaveTextContent("foo");
      expect(container.querySelector("ins code")).toHaveTextContent("bar");
      expect(container.querySelector("code:not(del code):not(ins code)")).toBeNull();
      expect(container.textContent).toContain("bleibt.");
      expect(container.querySelector("ins")).not.toHaveTextContent("bleibt");
    });

    it("marks inserted text with data-change", () => {
      const { container } = render(<Markdown changes={[{ type: "insert", text: "neu" }]} />);
      expect(container.querySelector("ins")).toHaveAttribute("data-change", "insert");
    });

    it("keeps a line's block syntax when a change starts the line", () => {
      const { container } = render(
        <Markdown
          changes={[
            { type: "equal", text: "Text\n" },
            { type: "insert", text: "- neu" },
            { type: "equal", text: "\n- bleibt" },
          ]}
        />,
      );
      const items = container.querySelectorAll("li");
      expect(items).toHaveLength(2);
      expect(items[0]!.querySelector("ins")).toHaveTextContent("neu");
    });

    it("lets a deletion run over several blocks and drops the old line's syntax", () => {
      const { container } = render(
        <Markdown
          changes={[
            { type: "delete", text: "# Alt\n\nAbsatz" },
            { type: "insert", text: "Neu" },
          ]}
        />,
      );
      expect(container.querySelectorAll("del").length).toBeGreaterThanOrEqual(2);
      expect(container.querySelector("h1")).toBeNull();
    });

    it("leaves ~~strikethrough~~ in the text a plain del, and takes the labels", () => {
      const { container } = render(
        <Markdown
          labels={{ inserted: "added:", deleted: "removed:" }}
          changes={[
            { type: "equal", text: "~~alt~~ " },
            { type: "delete", text: "a" },
            { type: "insert", text: "b" },
          ]}
        />,
      );
      expect(container.querySelectorAll("del")).toHaveLength(2);
      expect(container.querySelector("del:not([class])")).toHaveTextContent("alt");
      expect(container.textContent).toContain("removed: a");
      expect(container.textContent).toContain("added: b");
    });

    it("shows no code block's marks as text", () => {
      const { container } = render(
        <Markdown changes={[{ type: "equal", text: "```\n" }, { type: "insert", text: "x = 1" }, { type: "equal", text: "\n```" }]} />,
      );
      expect(container.textContent).not.toMatch(/[\uE000-\uE004]/);
    });
  });
});
