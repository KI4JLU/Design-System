import type { Meta, StoryObj } from "@storybook/react-vite";
import { Crown } from "lucide-react";
import { expect, within } from "storybook/test";
import { ActionMenu } from "./action-menu";
import { Badge } from "./badge";
import { PersonList, PersonRow } from "./person-list";

const meta = {
  title: "Components/Data Display/PersonList",
  component: PersonList,
  parameters: { layout: "padded" },
} satisfies Meta<typeof PersonList>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A framed list of people. A row is the avatar, the name over the @username, and the row's own
 * controls on the end side (a role badge, an actions menu). A long name truncates and the
 * controls stay in view.
 */
export const Members: Story = {
  args: {},
  render: () => (
    <PersonList aria-label="Mitglieder" className="max-w-xl">
      <PersonRow name="Ada Lovelace" username="ada" initials="AL">
        <Badge tone="warning">
          <Crown className="size-3" aria-hidden="true" />
          Eigentümer
        </Badge>
      </PersonRow>
      <PersonRow name="Grace Hopper" username="grace" initials="GH">
        <ActionMenu label="Aktionen für @grace" align="end" actions={[{ label: "Entfernen", destructive: true, onSelect: () => {} }]} />
      </PersonRow>
      <PersonRow name="Maximilian Freiherr von und zu Hohenlohe-Waldenburg-Schillingsfürst" username="max" initials="MF">
        <Badge>Lesen</Badge>
      </PersonRow>
    </PersonList>
  ),
  play: async ({ canvas }) => {
    const rows = canvas.getAllByRole("listitem");
    await expect(rows).toHaveLength(3);
    const long = within(rows[2]).getByText(/Hohenlohe/);
    // The long name is cut and the badge on the end side stays inside the row.
    await expect(long.scrollWidth).toBeGreaterThan(long.clientWidth);
    await expect(within(rows[2]).getByText("Lesen").getBoundingClientRect().right).toBeLessThanOrEqual(
      rows[2].getBoundingClientRect().right,
    );
  },
};
