import * as React from "react";
import { cn } from "../lib/utils";
import { Avatar } from "./avatar";

/**
 * A framed list of people: members of a team or a topic, the users of an app. Every person looks
 * the same wherever the app lists them. Rows are `PersonRow`s; a long list scrolls when the call
 * site caps the height (`className="max-h-80 overflow-y-auto"`).
 */
const PersonList = React.forwardRef<HTMLUListElement, React.ComponentProps<"ul">>(
  ({ className, ...props }, ref) => (
    <ul
      ref={ref}
      data-slot="person-list"
      className={cn(
        "m-0 flex list-none flex-col divide-y divide-outline-variant rounded-xl border border-outline-variant p-0",
        className,
      )}
      {...props}
    />
  ),
);
PersonList.displayName = "PersonList";

export interface PersonRowProps extends Omit<React.ComponentProps<"li">, "children"> {
  /** The name shown, e.g. „Ada Lovelace"; the app decides how a name is put together. */
  name: string;
  /** The account name, shown after an „@". */
  username: string;
  /** One or two characters for the avatar, e.g. „AL". */
  initials: string;
  /** What the row offers on its end side: a role badge or select, an actions menu. */
  children?: React.ReactNode;
}

/** The avatar, the name over the @username, and the row's controls on the end side. */
const PersonRow = React.forwardRef<HTMLLIElement, PersonRowProps>(
  ({ name, username, initials, children, className, ...props }, ref) => (
    <li ref={ref} data-slot="person-row" className={cn("flex items-center gap-3 px-4 py-3", className)} {...props}>
      <Avatar initials={initials} />
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium text-on-surface">{name}</div>
        <div className="truncate text-sm text-on-surface-variant">@{username}</div>
      </div>
      {children}
    </li>
  ),
);
PersonRow.displayName = "PersonRow";

export { PersonList, PersonRow };
