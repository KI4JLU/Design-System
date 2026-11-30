import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { PersonList, PersonRow } from "./person-list";

describe("PersonList", () => {
  it("is a list of people, one row each", () => {
    render(
      <PersonList aria-label="Mitglieder">
        <PersonRow name="Ada Lovelace" username="ada" initials="AL" />
        <PersonRow name="Grace Hopper" username="grace" initials="GH" />
      </PersonList>,
    );
    const list = screen.getByRole("list", { name: "Mitglieder" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(list).toHaveClass("rounded-xl", "border", "divide-y");
  });

  it("shows the name over the @username and the avatar's initials", () => {
    render(
      <PersonList>
        <PersonRow name="Ada Lovelace" username="ada" initials="AL" data-testid="row" />
      </PersonList>,
    );
    const row = screen.getByTestId("row");
    expect(within(row).getByText("Ada Lovelace")).toBeInTheDocument();
    expect(within(row).getByText("@ada")).toBeInTheDocument();
    expect(within(row).getByText("AL")).toBeInTheDocument();
  });

  it("holds the row's controls on the end side", () => {
    render(
      <PersonList>
        <PersonRow name="Ada Lovelace" username="ada" initials="AL">
          <button type="button">Rolle</button>
        </PersonRow>
      </PersonList>,
    );
    expect(screen.getByRole("button", { name: "Rolle" })).toBeInTheDocument();
  });

  it("truncates a long name instead of pushing the controls out", () => {
    render(
      <PersonList>
        <PersonRow name="Maximilian Freiherr von und zu Hohenlohe-Waldenburg-Schillingsfürst" username="max" initials="MF" />
      </PersonList>,
    );
    expect(screen.getByText(/Hohenlohe/)).toHaveClass("truncate");
  });

  it("passes className and props through", () => {
    render(
      <PersonList className="max-h-80 overflow-y-auto" data-testid="list">
        <PersonRow name="Ada Lovelace" username="ada" initials="AL" className="py-2" data-testid="row" />
      </PersonList>,
    );
    expect(screen.getByTestId("list")).toHaveClass("max-h-80", "overflow-y-auto");
    expect(screen.getByTestId("row")).toHaveClass("py-2");
  });
});
