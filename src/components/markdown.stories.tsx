import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Card } from "./card";
import { Markdown } from "./markdown";
import { SplitBoard, SplitBoardBody, SplitBoardContent, SplitBoardPane } from "./split-board";
import { MarkdownField } from "./markdown-field";
import { splitBoardContentClassName } from "./split-board-variants";

/**
 * A markdown text shown formatted and read-only. Built for text from a model or a user: HTML in it
 * is dropped, `javascript:` links are stripped, images are not loaded. To edit markdown use
 * `RichTextEditor`.
 */
const meta = {
  title: "Components/Content/Markdown",
  component: Markdown,
  parameters: { layout: "padded", a11y: { test: "error" } },
  args: { children: "" },
} satisfies Meta<typeof Markdown>;

export default meta;
type Story = StoryObj<typeof meta>;

const DOCUMENT = `# Überschrift Ebene 1

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.

## Überschrift Ebene 2

Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. **Fetter Text**, *kursiver Text*, ~~durchgestrichen~~ und [Inline-Links](https://example.com) helfen beim Testen der Formatierung.

> Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.

- Erster Listeneintrag
- Zweiter Listeneintrag
  - Verschachtelter Eintrag

1. Nummerierter Eintrag eins
2. Nummerierter Eintrag zwei

---

\`Inline-Code\` und eingefasste Codeblöcke:

\`\`\`text
Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
\`\`\`
`;

/** Every element the renderer knows, at the body text size. */
export const Default: Story = {
  args: { children: DOCUMENT },
  render: (args) => (
    <Card className="max-w-2xl p-6">
      <Markdown {...args} />
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Überschrift Ebene 1" })).toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "Inline-Links" })).toHaveAttribute("target", "_blank");
    await expect(canvas.getByRole("button", { name: "Code kopieren" })).toBeInTheDocument();
  },
};

/** `size="lg"`: the large text a board shows while its texts are short. */
export const Large: Story = {
  args: { children: DOCUMENT, size: "lg" },
  render: (args) => (
    <Card className="max-w-3xl p-6">
      <Markdown {...args} />
    </Card>
  ),
};

/** GFM: a table scrolling on its own when it is wider than the column, and a task list. */
export const TableAndTasks: Story = {
  args: {
    children: `| Sprache | Kürzel | Beispiel |\n|---|---|---|\n| Deutsch | de | Guten Tag, willkommen an der Justus-Liebig-Universität Gießen |\n| Englisch | en | Hello, welcome to Justus Liebig University Giessen |\n| Ukrainisch | uk | Вітаємо в Університеті імені Юстуса Лібіга в Гіссені |\n\n- [x] Übersetzt\n- [ ] Geprüft`,
  },
  render: (args) => (
    <Card className="w-80 p-6">
      <Markdown {...args} />
    </Card>
  ),
};

/** Text from anywhere is safe: the HTML, the script and the picture are not rendered. */
export const UntrustedText: Story = {
  args: {
    children: `Normaler Text <script>alert(1)</script> <b>kein HTML</b> [Gefährlicher Link](javascript:alert(1)) ![Tracking-Pixel](https://example.org/p.png)`,
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("script")).toBeNull();
    await expect(canvasElement.querySelector("img")).toBeNull();
    await expect(canvasElement.querySelector("b")).toBeNull();
  },
};

/** Beside its source (a `MarkdownField`): a result shown formatted, with the same insets and height. */
export const FormattedResultInBoard: Story = {
  args: { children: DOCUMENT, size: "lg" },
  render: (args) => (
    <Card className="overflow-hidden p-0">
      <SplitBoard>
        <SplitBoardPane>
          <SplitBoardBody>
            <MarkdownField
              aria-label="Text zum Übersetzen"
              value={"# Heading Level 1\n\nLorem ipsum **bold** and *italic*."}
              className={splitBoardContentClassName}
            />
          </SplitBoardBody>
        </SplitBoardPane>
        <SplitBoardPane>
          <SplitBoardBody>
            <SplitBoardContent aria-label="Übersetzung, formatiert">
              <Markdown {...args} />
            </SplitBoardContent>
          </SplitBoardBody>
        </SplitBoardPane>
      </SplitBoard>
    </Card>
  ),
};

/** „Änderungen anzeigen" auf formatiertem Text: jede ersetzte Stelle als `alt → neu`, die Formatierung bleibt. */
export const WithChanges: Story = {
  args: { size: "lg" },
  render: (args) => (
    <Card className="max-w-xl p-6">
      <Markdown
        {...args}
        changes={[
          { type: "equal", text: "## Sprech" },
          { type: "insert", text: "stunde" },
          { type: "equal", text: "\n\nDie Beratung " },
          { type: "delete", text: "findet ab sofort immer", trailing: " " },
          { type: "arrow" },
          { type: "insert", text: "findet ab dem Wintersemester", trailing: " " },
          { type: "equal", text: "statt. Bitte **melden Sie sich an**:\n\n- per " },
          { type: "delete", text: "Mail", trailing: " " },
          { type: "arrow" },
          { type: "insert", text: "Stud.IP", trailing: "" },
          { type: "equal", text: "\n- im Sekretariat" },
        ]}
      />
    </Card>
  ),
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelector("h2")).not.toBeNull();
    expect(canvasElement.querySelectorAll("li")).toHaveLength(2);
    expect(canvasElement.querySelectorAll("ins").length).toBeGreaterThan(0);
    expect(canvasElement.querySelectorAll("del").length).toBeGreaterThan(0);
  },
};
