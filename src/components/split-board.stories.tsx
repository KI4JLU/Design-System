import type { Meta, StoryObj } from "@storybook/react-vite";
import { X } from "lucide-react";
import { expect } from "storybook/test";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card } from "./card";
import {
  SplitBoard,
  SplitBoardBody,
  SplitBoardCorner,
  SplitBoardFooter,
  SplitBoardPane,
} from "./split-board";
import { splitBoardInsetClassName } from "./split-board-variants";
import { Textarea } from "./textarea";

const meta = {
  title: "Components/Layout/SplitBoard",
  component: SplitBoard,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SplitBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

function Board({ width }: { width: number }) {
  return (
    <div style={{ width }}>
      <Card className="overflow-hidden p-0">
        <SplitBoard>
          <SplitBoardPane>
            <SplitBoardBody>
              <Textarea
                variant="inline"
                aria-label="Text zum Übersetzen"
                defaultValue="Hello, welcome to Justus Liebig University Giessen."
                className={`min-h-48 flex-1 resize-none ${splitBoardInsetClassName}`}
              />
              <SplitBoardCorner>
                <Button type="button" variant="ghost" size="icon" aria-label="Leeren">
                  <X aria-hidden className="size-4" />
                </Button>
              </SplitBoardCorner>
            </SplitBoardBody>
            <SplitBoardFooter>
              <Badge appearance="text" tone="neutral">
                52 / 50.000 Zeichen
              </Badge>
            </SplitBoardFooter>
          </SplitBoardPane>
          <SplitBoardPane>
            <SplitBoardBody>
              <Textarea
                variant="inline"
                readOnly
                aria-label="Übersetzung"
                defaultValue="Hallo, willkommen an der Justus-Liebig-Universität Gießen."
                className={`min-h-48 flex-1 resize-none ${splitBoardInsetClassName}`}
              />
            </SplitBoardBody>
            <SplitBoardFooter>
              <Badge appearance="text" tone="neutral">
                58 Zeichen
              </Badge>
            </SplitBoardFooter>
          </SplitBoardPane>
        </SplitBoard>
      </Card>
    </div>
  );
}

/**
 * A source and its result. From 42rem of the board's own width (a container query, not the
 * window's) the panes sit side by side with a vertical hairline between them; the corner control
 * floats over the field, whose text keeps clear of it through `splitBoardInsetClassName`.
 */
export const SideBySide: Story = {
  args: {},
  render: () => <Board width={800} />,
  play: async ({ canvasElement }) => {
    const [first, second] = Array.from(canvasElement.querySelectorAll<HTMLElement>('[data-slot="split-board-pane"]'));
    await expect(second.getBoundingClientRect().left).toBeGreaterThanOrEqual(first.getBoundingClientRect().right - 1);
    await expect(getComputedStyle(second).borderInlineStartWidth).toBe("1px");
    await expect(getComputedStyle(second).borderTopWidth).toBe("0px");
  },
};

/** In a narrow column the panes stack, and the hairline is horizontal. */
export const Stacked: Story = {
  args: {},
  render: () => <Board width={360} />,
  play: async ({ canvasElement }) => {
    const [first, second] = Array.from(canvasElement.querySelectorAll<HTMLElement>('[data-slot="split-board-pane"]'));
    await expect(second.getBoundingClientRect().top).toBeGreaterThanOrEqual(first.getBoundingClientRect().bottom - 1);
    await expect(getComputedStyle(second).borderTopWidth).toBe("1px");
    await expect(getComputedStyle(second).borderInlineStartWidth).toBe("0px");
  },
};
