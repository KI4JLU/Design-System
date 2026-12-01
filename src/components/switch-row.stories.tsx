import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Eye, FileText, RefreshCw } from "lucide-react";
import { PanelSection } from "./panel-section";
import { SwitchRow } from "./switch-row";

/**
 * An on/off setting in a side panel: icon and label on the start side, the switch on the end.
 * A `PanelSection` of these, next to `NavItem` link rows, lines up on the same 12px inset.
 */
const meta = {
  title: "Components/Forms/SwitchRow",
  component: SwitchRow,
  parameters: { layout: "padded", a11y: { test: "error" } },
  args: { label: "Formatierung", checked: false, onCheckedChange: () => {} },
} satisfies Meta<typeof SwitchRow>;

export default meta;
type Story = StoryObj<typeof meta>;

function Tools() {
  const [live, setLive] = useState(true);
  const [changes, setChanges] = useState(false);
  const [formatted, setFormatted] = useState(false);
  return (
    <div className="w-72">
      <PanelSection title="Bearbeitungswerkzeuge">
        <SwitchRow icon={<RefreshCw className="size-4" />} label="Live-Übersetzung" checked={live} onCheckedChange={setLive} />
        <SwitchRow icon={<Eye className="size-4" />} label="Änderungen anzeigen" checked={changes} onCheckedChange={setChanges} />
        <SwitchRow icon={<FileText className="size-4" />} label="Formatierung" checked={formatted} onCheckedChange={setFormatted} />
      </PanelSection>
    </div>
  );
}

/** The translator's „Bearbeitungswerkzeuge". */
export const InPanelSection: Story = {
  render: () => <Tools />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const formatting = canvas.getByRole("switch", { name: "Formatierung" });
    await expect(formatting).not.toBeChecked();
    await userEvent.click(canvas.getByText("Formatierung"));
    await expect(formatting).toBeChecked();
  },
};

export const Disabled: Story = {
  args: { disabled: true, icon: <RefreshCw className="size-4" />, label: "Live-Übersetzung" },
  render: (args) => (
    <div className="w-72">
      <SwitchRow {...args} />
    </div>
  ),
};
