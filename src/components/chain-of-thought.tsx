"use client";

import { useControllableState } from "@radix-ui/react-use-controllable-state";
import { Badge } from "./badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./collapsible";
import { cn } from "../lib/utils";
import type { LucideIcon } from "lucide-react";
import { BrainIcon, ChevronDownIcon, ChevronRightIcon, DotIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { createContext, memo, useContext, useId, useMemo } from "react";

interface ChainOfThoughtContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  contentId: string;
}

const ChainOfThoughtContext = createContext<ChainOfThoughtContextValue | null>(
  null
);

const useChainOfThought = () => {
  const context = useContext(ChainOfThoughtContext);
  if (!context) {
    throw new Error(
      "ChainOfThought components must be used within ChainOfThought"
    );
  }
  return context;
};

export type ChainOfThoughtProps = ComponentProps<"div"> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export const ChainOfThought = memo(
  ({
    className,
    open,
    defaultOpen = false,
    onOpenChange,
    children,
    ...props
  }: ChainOfThoughtProps) => {
    const [isOpen, setIsOpen] = useControllableState({
      defaultProp: defaultOpen,
      onChange: onOpenChange,
      prop: open,
    });

    // Header and content sit in two Collapsibles; one shared id links them.
    const contentId = useId();

    const chainOfThoughtContext = useMemo(
      () => ({ contentId, isOpen, setIsOpen }),
      [contentId, isOpen, setIsOpen]
    );

    return (
      <ChainOfThoughtContext.Provider value={chainOfThoughtContext}>
        <div className={cn("not-prose w-full space-y-4", className)} {...props}>
          {children}
        </div>
      </ChainOfThoughtContext.Provider>
    );
  }
);

// No asChild: the header always renders icon, label and chevron, which a Slot cannot take.
export type ChainOfThoughtHeaderProps = Omit<
  ComponentProps<typeof CollapsibleTrigger>,
  "asChild"
>;

export const ChainOfThoughtHeader = memo(
  ({ className, children, ...props }: ChainOfThoughtHeaderProps) => {
    const { contentId, isOpen, setIsOpen } = useChainOfThought();

    return (
      <Collapsible onOpenChange={setIsOpen} open={isOpen}>
        <CollapsibleTrigger
          aria-controls={isOpen ? contentId : undefined}
          className={cn(
            "flex w-full items-center gap-2 text-on-surface-variant text-sm transition-colors hover:text-on-surface",
            "rounded-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            className
          )}
          {...props}
          asChild={false}
        >
          <BrainIcon className="size-4" />
          <span className="flex-1 text-left">
            {children ?? "Gedankengang"}
          </span>
          <ChevronDownIcon
            className={cn(
              "size-4 transition-transform",
              isOpen ? "rotate-180" : "rotate-0"
            )}
          />
        </CollapsibleTrigger>
      </Collapsible>
    );
  }
);

export type ChainOfThoughtStepStatus =
  | "complete"
  | "active"
  | "pending"
  | "waiting"
  | "failed"
  | "declined"
  | "stopped";

export type ChainOfThoughtStepProps = Omit<ComponentProps<"div">, "onToggle"> & {
  icon?: LucideIcon;
  label: ReactNode;
  description?: ReactNode;
  /**
   * Where the step is in its lifecycle. `active` runs now, `waiting` waits
   * for someone (an approval), `pending` has not started; a settled step is
   * `complete`, `failed`, `declined` (refused by someone) or `stopped`
   * (ended before it finished). The icon carries the status: tinted for
   * `failed` and `waiting`, muted for `pending`, `declined` and `stopped`.
   */
  status?: ChainOfThoughtStepStatus;
  /**
   * The step's detail (children) folds under its label: the label becomes a
   * toggle with a chevron. Without children there is nothing to fold.
   */
  collapsible?: boolean;
  /** Controlled open state of a collapsible step's detail. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Fade and slide in on mount (default). A list that re-mounts rows it
   * already showed passes false for those, so only new steps move.
   */
  appear?: boolean;
};

const stepStatusStyles: Record<ChainOfThoughtStepStatus, string> = {
  active: "text-on-surface",
  complete: "text-on-surface-variant",
  pending: "text-on-surface-variant",
  waiting: "text-on-surface",
  failed: "text-on-surface-variant",
  declined: "text-on-surface-variant",
  stopped: "text-on-surface-variant",
};

const stepIconStyles: Record<ChainOfThoughtStepStatus, string | undefined> = {
  active: "motion-safe:animate-pulse",
  complete: undefined,
  pending: "text-outline",
  waiting: "text-warning",
  failed: "text-error",
  declined: "text-outline",
  stopped: "text-outline",
};

export const ChainOfThoughtStep = memo(
  ({
    className,
    icon: Icon = DotIcon,
    label,
    description,
    status = "complete",
    collapsible = false,
    open,
    defaultOpen = false,
    onOpenChange,
    appear = true,
    children,
    ...props
  }: ChainOfThoughtStepProps) => {
    const [isOpen, setIsOpen] = useControllableState({
      defaultProp: defaultOpen,
      onChange: onOpenChange,
      prop: open,
    });
    const folds = collapsible && children != null && children !== false;
    const descriptionNode = description && (
      <div className="text-on-surface-variant text-xs">{description}</div>
    );
    return (
      <div
        data-slot="chain-of-thought-step"
        data-status={status}
        className={cn(
          "flex gap-2 text-sm",
          stepStatusStyles[status],
          appear && "fade-in-0 slide-in-from-top-2 animate-in motion-reduce:animate-none",
          className
        )}
        {...props}
      >
        <div className="relative mt-0.5 shrink-0">
          <Icon aria-hidden="true" className={cn("size-4", stepIconStyles[status])} />
          <div className="absolute top-7 bottom-0 left-1/2 -mx-px w-px bg-outline-variant" />
        </div>
        <div className="min-w-0 flex-1 space-y-2 overflow-hidden">
          {folds ? (
            <Collapsible onOpenChange={setIsOpen} open={isOpen}>
              <CollapsibleTrigger
                className={cn(
                  "group/step flex min-w-0 max-w-full items-center gap-1 text-left transition-colors hover:text-on-surface",
                  // Inset: the step's content column clips overflow, an outer ring would be cut off.
                  "rounded-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring"
                )}
              >
                <span className="min-w-0">{label}</span>
                <ChevronRightIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 transition-transform group-data-[state=open]/step:rotate-90 motion-reduce:transition-none"
                />
              </CollapsibleTrigger>
              {descriptionNode}
              <CollapsibleContent className="mt-2 space-y-2">
                {children}
              </CollapsibleContent>
            </Collapsible>
          ) : (
            <>
              <div>{label}</div>
              {descriptionNode}
              {children}
            </>
          )}
        </div>
      </div>
    );
  }
);

export type ChainOfThoughtSearchResultsProps = ComponentProps<"div">;

export const ChainOfThoughtSearchResults = memo(
  ({ className, ...props }: ChainOfThoughtSearchResultsProps) => (
    <div
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  )
);

export type ChainOfThoughtSearchResultProps = ComponentProps<typeof Badge>;

export const ChainOfThoughtSearchResult = memo(
  ({ className, children, ...props }: ChainOfThoughtSearchResultProps) => (
    <Badge
      className={cn("gap-1 px-2 py-0.5 font-normal text-xs", className)}
      tone="secondary"
      {...props}
    >
      {children}
    </Badge>
  )
);

export type ChainOfThoughtContentProps = ComponentProps<
  typeof CollapsibleContent
>;

export const ChainOfThoughtContent = memo(
  ({ className, children, ...props }: ChainOfThoughtContentProps) => {
    const { contentId, isOpen } = useChainOfThought();

    return (
      <Collapsible open={isOpen}>
        <CollapsibleContent
          id={contentId}
          className={cn(
            "mt-2 space-y-3",
            "data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2 text-on-surface outline-none data-[state=closed]:animate-out data-[state=open]:animate-in",
            className
          )}
          {...props}
        >
          {children}
        </CollapsibleContent>
      </Collapsible>
    );
  }
);

export type ChainOfThoughtImageProps = ComponentProps<"div"> & {
  caption?: string;
};

export const ChainOfThoughtImage = memo(
  ({ className, children, caption, ...props }: ChainOfThoughtImageProps) => (
    <div className={cn("mt-2 space-y-2", className)} {...props}>
      <div className="relative flex max-h-[22rem] items-center justify-center overflow-hidden rounded-lg bg-surface-container p-3">
        {children}
      </div>
      {caption && <p className="m-0 text-on-surface-variant text-xs">{caption}</p>}
    </div>
  )
);

ChainOfThought.displayName = "ChainOfThought";
ChainOfThoughtHeader.displayName = "ChainOfThoughtHeader";
ChainOfThoughtStep.displayName = "ChainOfThoughtStep";
ChainOfThoughtSearchResults.displayName = "ChainOfThoughtSearchResults";
ChainOfThoughtSearchResult.displayName = "ChainOfThoughtSearchResult";
ChainOfThoughtContent.displayName = "ChainOfThoughtContent";
ChainOfThoughtImage.displayName = "ChainOfThoughtImage";
