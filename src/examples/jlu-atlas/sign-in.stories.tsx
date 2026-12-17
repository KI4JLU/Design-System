import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { AuthLayout } from "../../templates/auth-layout";
import { Logo } from "../../components/logo";
import { Button } from "../../components/button";
import { Input } from "../../components/input";
import { Stack } from "../../components/stack";
import { FormItem, FormLabel, FormControl } from "../../components/form";

const meta = {
  title: "Examples/JLU Atlas/Sign in",
  component: AuthLayout,
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AuthLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

const legalLinks = ["Impressum", "Nutzungsbedingungen", "Datenschutz", "Barrierefreiheit"].map((label) => ({
  label,
  href: `#${label.toLowerCase()}`,
}));

/**
 * Local accounts (the fallback without SSO): the wordmark over the card,
 * the title as the page's `<h1>` (`headingLevel={1}`), username and password
 * from the form primitives, „Passwort vergessen?", „Anmelden"; under the card
 * the language switch and the legal links. Sample copy from JustRAG.
 *
 * `play` oracles [ARIA]: „Willkommen zurück" is the page's only `<h1>`; the
 * two fields are labelled „Benutzername" and „Passwort" and fill in as
 * username and current password (`autocomplete`); the language switch's name
 * contains its visible text; the footer holds the four legal links.
 */
export const Login: Story = {
  args: {
    title: "Willkommen zurück",
    headingLevel: 1,
    description: "Melde dich an, um auf deine Knowledge Base zuzugreifen",
  },
  render: (args) => (
    <AuthLayout
      {...args}
      logo={<Logo product="Atlas" size="lg" />}
      links={legalLinks}
      footer={
        <>
          <Button variant="outline" size="icon" type="button" aria-label="DE – Switch to English" title="Switch to English">
            DE
          </Button>
        </>
      }
    >
      <Stack gap="md">
        <FormItem>
          <FormLabel>Benutzername</FormLabel>
          <FormControl>
            <Input type="text" autoComplete="username" />
          </FormControl>
        </FormItem>
        <FormItem>
          <FormLabel>Passwort</FormLabel>
          <FormControl>
            <Input type="password" autoComplete="current-password" />
          </FormControl>
        </FormItem>
        <a href="#passwort" className="self-end text-sm underline underline-offset-4 hover:text-on-surface">
          Passwort vergessen?
        </a>
        <Button type="submit" className="w-full">
          Anmelden
        </Button>
      </Stack>
    </AuthLayout>
  ),
  play: async ({ canvas }) => {
    const headings = canvas.getAllByRole("heading", { level: 1 });
    await expect(headings.map((h) => h.textContent)).toEqual(["Willkommen zurück"]);
    await expect(canvas.getByLabelText("Benutzername")).toHaveAttribute("autocomplete", "username");
    await expect(canvas.getByLabelText("Passwort")).toHaveAttribute("autocomplete", "current-password");
    // Label in name (WCAG 2.5.3): the accessible name contains the visible „DE".
    await expect(canvas.getByRole("button", { name: /^DE – Switch to English$/ })).toHaveTextContent("DE");
    await expect(canvas.getByRole("link", { name: "Passwort vergessen?" })).toBeVisible();
    const legal = within(canvas.getByRole("navigation", { name: "Rechtliches" }));
    await expect(legal.getAllByRole("link").map((l) => l.textContent)).toEqual([
      "Impressum",
      "Nutzungsbedingungen",
      "Datenschutz",
      "Barrierefreiheit",
    ]);
  },
};
