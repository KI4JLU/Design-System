import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./select";
import { FormControl, FormDescription, FormItem, FormLabel } from "./form";

/** Picks one value from a short, fixed list, with the keys of a native select and the look of the system. */
const meta = {
  title: "Components/Forms/Select",
  component: Select,
  subcomponents: { SelectTrigger },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Basic form: the trigger in the form-field look, the options in the MenuItem vocabulary. */
export const Basic: Story = {
  render: () => (
    <div className="max-w-xs">
      <Select defaultValue="sonnet">
        <SelectTrigger aria-label="Modell">
          <SelectValue placeholder="Modell wählen…" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="haiku">Claude Haiku</SelectItem>
          <SelectItem value="sonnet">Claude Sonnet</SelectItem>
          <SelectItem value="opus">Claude Opus</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};

/** Grouped options with a label. */
export const Grouped: Story = {
  render: () => (
    <div className="max-w-xs">
      <Select>
        <SelectTrigger aria-label="Sprache">
          <SelectValue placeholder="Sprache wählen…" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Häufig verwendet</SelectLabel>
            <SelectItem value="de">Deutsch</SelectItem>
            <SelectItem value="en">Englisch</SelectItem>
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>Weitere</SelectLabel>
            <SelectItem value="fr">Französisch</SelectItem>
            <SelectItem value="uk">Ukrainisch</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  ),
};

/** In a form context: FormItem wires up the label and description. */
export const InForm: Story = {
  render: () => (
    <div className="max-w-xs">
      <FormItem>
        <FormLabel>Standard-Modell</FormLabel>
        <Select defaultValue="haiku">
          {/* FormControl um den Trigger, nicht um Select: das Radix-Root
              rendert kein DOM-Element — id/aria-describedby kämen nie am
              Button an und das Label zeigte ins Leere. */}
          <FormControl>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="haiku">Claude Haiku</SelectItem>
            <SelectItem value="sonnet">Claude Sonnet</SelectItem>
          </SelectContent>
        </Select>
        <FormDescription>Gilt für neue Elemente.</FormDescription>
      </FormItem>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="max-w-xs">
      <Select disabled defaultValue="haiku">
        <SelectTrigger aria-label="Modell">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="haiku">Claude Haiku</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};
