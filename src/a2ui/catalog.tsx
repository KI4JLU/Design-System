import * as React from "react";
import { createComponentImplementation, type ReactComponentImplementation } from "@a2ui/react";
import { Catalog } from "@a2ui/web_core";
import {
  BASIC_FUNCTIONS,
  ButtonApi,
  ChoicePickerApi,
  ColumnApi,
  RowApi,
  TabsApi,
  TextApi,
  TextFieldApi,
  basicCatalog,
} from "@a2ui/web_core/catalogs/basic/v1";
import { Button } from "../components/button";
import { Checkbox } from "../components/checkbox";
import { Input } from "../components/input";
import { Label } from "../components/label";
import { SelectableCard, SelectableCardGroup } from "../components/selectable-card";
import { Stack } from "../components/stack";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/tabs";
import { Textarea } from "../components/textarea";

/**
 * A2UI's basic catalog (v1.0) on design-system components: the same component
 * names and properties as the specification, so any agent that speaks the
 * basic catalog gets our look. Nothing here is invented; a property the
 * design system has no equivalent for is left out and named below.
 *
 * Only the components in use so far are mapped. A surface with another one is
 * refused as a whole: `A2uiView` shows its `fallback`.
 */

/** Text. Shown as it is: Markdown (which the spec allows here) is not rendered. */
const A2uiText = createComponentImplementation(TextApi, ({ props }) =>
  // Phrasing content, as a Text is also a button's label; `body` takes the size around it.
  props.variant === "caption"
    ? <span className="block whitespace-pre-wrap break-words text-[13px] text-on-surface-variant">{props.text}</span>
    : <span className="block whitespace-pre-wrap break-words">{props.text}</span>);

type Children = React.ReactNode | string[] | { id: string; basePath?: string }[];
const childrenOf = (children: unknown, buildChild: (id: string, basePath?: string) => React.ReactNode) =>
  (Array.isArray(children as Children) ? children as (string | { id: string; basePath?: string })[] : []).map((child, i) =>
    <React.Fragment key={i}>{typeof child === "string" ? buildChild(child) : buildChild(child.id, child.basePath)}</React.Fragment>);

const JUSTIFY = { start: "start", center: "center", end: "end", spaceBetween: "between" } as const;
const justifyOf = (justify?: string) => JUSTIFY[justify as keyof typeof JUSTIFY] ?? "start";

const A2uiColumn = createComponentImplementation(ColumnApi, ({ props, buildChild }) =>
  <Stack gap="md" align={props.align ?? "stretch"} justify={justifyOf(props.justify)}>{childrenOf(props.children, buildChild)}</Stack>);

const A2uiRow = createComponentImplementation(RowApi, ({ props, buildChild }) =>
  <Stack direction="row" gap="sm" wrap align={props.align ?? "center"} justify={justifyOf(props.justify)}>{childrenOf(props.children, buildChild)}</Stack>);

const BUTTON = { primary: "default", default: "outline", borderless: "ghost" } as const;

// No `accessibilityRef`: it would set `aria-invalid` on the button while a check fails.
const A2uiButton = createComponentImplementation(ButtonApi, ({ props, buildChild }) =>
  <Button type="button" variant={BUTTON[props.variant ?? "default"]} disabled={props.isValid === false} onClick={() => void props.action()}>
    {props.child ? buildChild(props.child) : null}
  </Button>);

const errorText = (messages?: string[], ref?: (element: Element | null) => void) =>
  messages?.length ? <p ref={ref} className="m-0 text-[13px] text-error">{messages.join(" ")}</p> : null;

const A2uiTextField = createComponentImplementation(TextFieldApi, ({ props, accessibilityRef, validationErrorsRef }) => {
  const id = React.useId();
  const field = {
    id,
    value: props.value ?? "",
    placeholder: props.placeholder,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => props.setValue(event.target.value),
  };
  return (
    <Stack gap="sm">
      <Label htmlFor={id}>{props.label}</Label>
      {props.variant === "longText"
        ? <Textarea ref={accessibilityRef} {...field} />
        : <Input ref={accessibilityRef} type={props.variant === "obscured" ? "password" : "text"} inputMode={props.variant === "number" ? "decimal" : undefined} {...field} />}
      {errorText(props.validationErrors, validationErrorsRef)}
    </Stack>
  );
});

/** Radio cards for one choice, checkbox rows for several. `displayStyle` and `filterable` are not supported. */
const A2uiChoicePicker = createComponentImplementation(ChoicePickerApi, ({ props, accessibilityRef, validationErrorsRef }) => {
  const id = React.useId();
  const options = props.options ?? [];
  const picked = props.value ?? [];
  const group = { ref: accessibilityRef, "aria-labelledby": props.label ? id : undefined };
  return (
    <Stack gap="sm">
      {props.label && <span id={id} className="break-words text-sm font-semibold">{props.label}</span>}
      {props.variant === "multipleSelection" ? (
        <Stack gap="sm" role="group" {...group}>
          {options.map((option, i) => (
            <Stack key={option.value} direction="row" gap="sm" align="start">
              <Checkbox id={`${id}-${i}`} checked={picked.includes(option.value)}
                onCheckedChange={(on) => props.setValue(options.map((o) => o.value).filter((v) => (v === option.value ? on === true : picked.includes(v))))} />
              <Label htmlFor={`${id}-${i}`} className="min-w-0 flex-1 cursor-pointer">
                <span className="break-words text-sm font-normal text-on-surface">{option.label}</span>
              </Label>
            </Stack>
          ))}
        </Stack>
      ) : (
        <SelectableCardGroup className="gap-2" {...group} value={picked[0] ?? ""} onValueChange={(value) => props.setValue([value])}>
          {options.map((option) => (
            // A second click takes the choice back: in A2UI an empty list is a valid value.
            <SelectableCard key={option.value} value={option.value} className="px-3 py-2"
              onClick={() => { if (picked.includes(option.value)) props.setValue([]); }}>
              <span className="break-words text-sm">{option.label}</span>
            </SelectableCard>
          ))}
        </SelectableCardGroup>
      )}
      {errorText(props.validationErrors, validationErrorsRef)}
    </Stack>
  );
});

const A2uiTabs = createComponentImplementation(TabsApi, ({ props, buildChild, accessibilityRef }) => (
  <Tabs defaultValue="0">
    <TabsList ref={accessibilityRef} className="overflow-x-auto overflow-y-hidden">
      {(props.tabs ?? []).map((tab, i) => <TabsTrigger key={i} value={String(i)}>{tab.title}</TabsTrigger>)}
    </TabsList>
    {(props.tabs ?? []).map((tab, i) => <TabsContent key={i} value={String(i)}>{buildChild(tab.child)}</TabsContent>)}
  </Tabs>
));

/** The basic catalog's id, so a surface written for it finds these components. */
export const designSystemCatalog = new Catalog<ReactComponentImplementation>(
  basicCatalog.id,
  "1.0",
  [A2uiText, A2uiColumn, A2uiRow, A2uiButton, A2uiTextField, A2uiChoicePicker, A2uiTabs] as ReactComponentImplementation[],
  BASIC_FUNCTIONS,
);
