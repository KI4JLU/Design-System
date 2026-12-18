import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { InputGroupAddon } from "./input-group";
import { PromptInputAdaptiveTextarea } from "./prompt-input-adaptive-textarea";
import { PromptInput, PromptInputSubmit } from "./prompt-input";
import {
  PromptInputChoice,
  PromptInputChoiceDescription,
  PromptInputChoiceGroup,
  PromptInputChoiceLabel,
  PromptInputChoicePreview,
  PromptInputDrawer,
  PromptInputDrawerContent,
  PromptInputDrawerCount,
  PromptInputDrawerDismiss,
  PromptInputDrawerHeader,
  PromptInputDrawerSummary,
  PromptInputDrawerText,
  PromptInputDrawerTitle,
  PromptInputDrawerTrigger,
} from "./prompt-input-drawer";

/**
 * A panel attached to the top of the composer that asks before the composer
 * is used again: here JustRAG's agent question, one of three. The header
 * folds the body (folded, it shows the question in one line) and skips. The
 * options are toggle buttons with a radio or checkbox mark and their key; the
 * composer's text is the user's own answer and its button moves on.
 */
const meta = {
  title: "Components/AI/PromptInputDrawer",
  component: PromptInputDrawer,
  parameters: { layout: "padded" },
  args: { onOpenChange: fn() },
} satisfies Meta<typeof PromptInputDrawer>;

export default meta;
type Story = StoryObj<typeof meta>;

const OPTIONS = [
  { label: "2025 (Empfohlen)", description: "Nur Quellen aus diesem Jahr." },
  { label: "Alle", description: "Der ganze verfügbare Zeitraum.", preview: "1607 bis heute, nach Jahr gruppiert" },
  { label: "Letzte 5 Jahre", description: "Seit 2021." },
];

function Question({ multiSelect = false, onSkip = fn(), defaultOpen = true }: { multiSelect?: boolean; onSkip?: () => void; defaultOpen?: boolean }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [text, setText] = useState("");
  const toggle = (label: string) => {
    setText("");
    setPicked(prev => (multiSelect ? (prev.includes(label) ? prev.filter(v => v !== label) : [...prev, label]) : [label]));
  };
  return (
    <div className="mx-auto flex max-w-2xl flex-col">
      <PromptInputDrawer defaultOpen={defaultOpen}>
        <PromptInputDrawerHeader>
          <PromptInputDrawerTrigger expandLabel="Show the question and its options" collapseLabel="Hide the question and its options">
            <PromptInputDrawerTitle>Zeitraum</PromptInputDrawerTitle>
            <PromptInputDrawerSummary>Welchen Zeitraum soll ich berücksichtigen?</PromptInputDrawerSummary>
            <PromptInputDrawerCount>1/3</PromptInputDrawerCount>
          </PromptInputDrawerTrigger>
          <PromptInputDrawerDismiss label="Dismiss question without answering" onClick={onSkip} />
        </PromptInputDrawerHeader>
        <PromptInputDrawerContent>
          <PromptInputDrawerText id="question-text">Welchen Zeitraum soll ich berücksichtigen?</PromptInputDrawerText>
          <PromptInputChoiceGroup aria-labelledby="question-text">
            {OPTIONS.map((o, i) => (
              <div key={o.label}>
                <PromptInputChoice indicator={multiSelect ? "checkbox" : "radio"} checked={!text && picked.includes(o.label)}
                  shortcut={`⌥${i + 1}`} onClick={() => toggle(o.label)}>
                  <PromptInputChoiceLabel>{o.label}</PromptInputChoiceLabel>
                  <PromptInputChoiceDescription>{o.description}</PromptInputChoiceDescription>
                </PromptInputChoice>
                {o.preview && <PromptInputChoicePreview>{o.preview}</PromptInputChoicePreview>}
              </div>
            ))}
          </PromptInputChoiceGroup>
        </PromptInputDrawerContent>
      </PromptInputDrawer>
      <PromptInput onSubmit={() => {}}>
        <PromptInputAdaptiveTextarea aria-label="Type your own answer" placeholder="Type your own answer" value={text}
          onChange={e => setText(e.target.value)} className="px-4" rows={1} inlineLeft={16} inlineRight={150} laneHeight={48} maxHeight={240} />
        <InputGroupAddon align="inline-end" className="absolute right-3 bottom-1 gap-1 p-0">
          <PromptInputSubmit size="sm" className="rounded-full px-4" aria-label="Next question" disabled={!text.trim() && !picked.length}>
            Next question
          </PromptInputSubmit>
        </InputGroupAddon>
      </PromptInput>
    </div>
  );
}

export const SingleChoice: Story = {
  render: () => <Question />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const option = canvas.getByRole("button", { name: /Alle/ });
    await userEvent.click(option);
    await expect(option).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("button", { name: "Next question" })).toBeEnabled();
  },
};

export const MultiSelect: Story = {
  render: () => <Question multiSelect />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /2025/ }));
    await userEvent.click(canvas.getByRole("button", { name: /Letzte 5 Jahre/ }));
    await expect(canvas.getAllByRole("button", { pressed: true })).toHaveLength(2);
  },
};

export const Folded: Story = {
  render: () => <Question defaultOpen={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("button", { name: /Alle/ })).toBeNull();
    await expect(canvas.getByText("Welchen Zeitraum soll ich berücksichtigen?")).toBeVisible();
    await userEvent.click(canvas.getByTitle("Show the question and its options"));
    await expect(canvas.getByRole("button", { name: /Alle/ })).toBeVisible();
  },
};
