import { describe, expect, it } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "./combobox";
import { Input } from "./input";
import { TokenInput } from "./token-input";
import {
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from "./form";

describe("Form field primitives", () => {
  it("binds label to control and describes it accessibly", () => {
    render(
      <FormItem>
        <FormLabel>E-Mail</FormLabel>
        <FormControl>
          <Input type="email" />
        </FormControl>
        <FormDescription>Wird nicht geteilt.</FormDescription>
      </FormItem>,
    );
    const input = screen.getByLabelText("E-Mail");
    expect(input).toHaveAccessibleDescription("Wird nicht geteilt.");
    expect(input).toHaveAttribute("aria-invalid", "false");
  });

  it("wires error state to aria-invalid and the alert message", () => {
    render(
      <FormItem error="Ungültige E-Mail.">
        <FormLabel>E-Mail</FormLabel>
        <FormControl>
          <Input type="email" />
        </FormControl>
        <FormMessage />
      </FormItem>,
    );
    const input = screen.getByLabelText("E-Mail");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Ungültige E-Mail.");
    expect(input).toHaveAccessibleDescription("Ungültige E-Mail.");
  });

  it("points at no description when there is none", () => {
    render(
      <FormItem>
        <FormLabel>Titel</FormLabel>
        <FormControl>
          <Input />
        </FormControl>
      </FormItem>,
    );
    expect(screen.getByLabelText("Titel")).not.toHaveAttribute("aria-describedby");
  });

  // cmdk looks its input up by id whenever the highlight moves, and focuses
  // the list when it finds nothing: the form's id must not cost it the field.
  const list = (
    <ComboboxList>
      <ComboboxItem>Anna Müller</ComboboxItem>
      <ComboboxItem>Anton Weber</ComboboxItem>
    </ComboboxList>
  );
  it.each([
    ["TokenInput", <TokenInput key="field" suggestions={list} />],
    ["ComboboxInput", <ComboboxInput key="field" />],
  ])("binds %s to label and error, and focus stays in it while arrowing", async (name, field) => {
    const user = userEvent.setup();
    const item = (
      <FormItem error="Bitte eine Person angeben.">
        <FormLabel>Personen</FormLabel>
        <FormControl>{field}</FormControl>
        <FormMessage />
      </FormItem>
    );
    render(
      name === "TokenInput" ? (
        item
      ) : (
        <Combobox>
          {item}
          <ComboboxContent>{list}</ComboboxContent>
        </Combobox>
      ),
    );
    const input = screen.getByRole("combobox", { name: "Personen" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Bitte eine Person angeben.");

    await user.click(screen.getByText("Personen"));
    expect(input).toHaveFocus();

    await user.keyboard("An");
    const second = await screen.findByRole("option", { name: "Anton Weber" });
    await user.keyboard("{ArrowDown}");
    await waitFor(() => expect(input).toHaveAttribute("aria-activedescendant", second.id));
    expect(input).toHaveFocus();
    expect(input).toHaveValue("An");
  });

  it("lets cmdk bring focus from its root back to a field with an id", async () => {
    const user = userEvent.setup();
    render(<TokenInput id="people" aria-label="Personen" open suggestions={list} />);
    const input = screen.getByRole("combobox", { name: "Personen" });
    act(() => input.closest<HTMLElement>("[cmdk-root]")!.focus());
    expect(input).not.toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(input).toHaveFocus();
  });
});
