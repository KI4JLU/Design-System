import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, within } from "storybook/test";
import { Card } from "./card";
import { Markdown } from "./markdown";
import { MarkdownField } from "./markdown-field";
import { SplitBoard, SplitBoardBody, SplitBoardContent, SplitBoardPane } from "./split-board";
import { splitBoardContentClassName } from "./split-board-variants";

/**
 * A field you write markdown in and see formatted while you do: no frame, no toolbar, no count.
 * Frame it yourself (a `SplitBoard` pane, a `Card`). For a document with a toolbar use
 * `RichTextEditor`.
 */
const meta = {
  title: "Components/Forms/MarkdownField",
  component: MarkdownField,
  parameters: { layout: "padded", a11y: { test: "error" } },
  args: { "aria-label": "Text" },
} satisfies Meta<typeof MarkdownField>;

export default meta;
type Story = StoryObj<typeof meta>;

const SOURCE = `# Heading Level 1

Lorem ipsum dolor sit amet, **consectetur** adipiscing elit, *sed do* eiusmod tempor.

> Ein Beispielzitat im Markdown-Format.

- Erster Eintrag
- Zweiter Eintrag

| Spalte 1 | Spalte 2 |
|---|---|
| Wert A | Wert B |
`;

/** Written and read as markdown, shown formatted: type `## ` and the line becomes a heading. */
export const Default: Story = {
  args: { value: SOURCE, placeholder: "Text eingeben" },
  render: (args) => (
    <Card className="max-w-2xl p-6">
      <MarkdownField {...args} />
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole("textbox", { name: "Text" });
    await expect(field.querySelector("h1")).toHaveTextContent("Heading Level 1");
    await expect(field.querySelector("strong")).toHaveTextContent("consectetur");
  },
};

export const Empty: Story = {
  args: { placeholder: "Text eingeben" },
  render: (args) => (
    <Card className="max-w-2xl p-6">
      <MarkdownField {...args} className="min-h-32" />
    </Card>
  ),
};

function Board() {
  const [markdown, setMarkdown] = useState(SOURCE);
  return (
    <Card className="overflow-hidden p-0">
      <SplitBoard>
        <SplitBoardPane>
          <SplitBoardBody>
            <MarkdownField
              aria-label="Text zum Übersetzen"
              value={SOURCE}
              onChange={setMarkdown}
              className={splitBoardContentClassName}
            />
          </SplitBoardBody>
        </SplitBoardPane>
        <SplitBoardPane>
          <SplitBoardBody>
            <SplitBoardContent aria-label="Vorschau">
              <Markdown>{markdown}</Markdown>
            </SplitBoardContent>
          </SplitBoardBody>
        </SplitBoardPane>
      </SplitBoard>
    </Card>
  );
}

/** In a board, the source left and the result right, both formatted; what is written shows on the right. */
export const SourceInBoard: Story = {
  render: () => <Board />,
};
