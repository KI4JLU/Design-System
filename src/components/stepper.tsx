// Imported with shadcn from ReUI (MIT): https://reui.io/r/styles/radix-vega/stepper.json
/* eslint-disable react-hooks/exhaustive-deps */
import type { HTMLAttributes } from "react"
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react"
import * as Slot from "@radix-ui/react-slot"

import { cn } from "../lib/utils"

import {
  StepItemContext,
  StepperContext,
  useStepItem,
  useStepper,
  type StepperContextValue,
  type StepperOrientation,
  type StepIndicators,
  type StepState,
} from "./stepper-context"

interface StepperProps extends HTMLAttributes<HTMLDivElement> {
  defaultValue?: number
  value?: number
  onValueChange?: (value: number) => void
  orientation?: StepperOrientation
  indicators?: StepIndicators
}

function Stepper({
  defaultValue = 1,
  value,
  onValueChange,
  orientation = "horizontal",
  className,
  children,
  indicators = {},
  ...props
}: StepperProps) {
  const [activeStep, setActiveStep] = useState(defaultValue)
  const [triggerNodes, setTriggerNodes] = useState<HTMLButtonElement[]>([])
  const [steps, setSteps] = useState<number[]>([])
  const baseId = useId()

  // Triggers and steps register while mounted and leave when unmounted (fix: upstream kept a
  // removed trigger, and counted steps among Stepper's direct children, which are StepperNav).
  const registerTrigger = useCallback((node: HTMLButtonElement) => {
    setTriggerNodes((prev) => (prev.includes(node) ? prev : [...prev, node]))
    return () => setTriggerNodes((prev) => prev.filter((n) => n !== node))
  }, [])
  const registerStep = useCallback((step: number) => {
    setSteps((prev) => [...prev, step])
    return () =>
      setSteps((prev) => {
        const i = prev.indexOf(step)
        return i === -1 ? prev : [...prev.slice(0, i), ...prev.slice(i + 1)]
      })
  }, [])

  const handleSetActiveStep = useCallback(
    (step: number) => {
      if (value === undefined) {
        setActiveStep(step)
      }
      onValueChange?.(step)
    },
    [value, onValueChange]
  )

  const currentStep = value ?? activeStep

  // Keyboard navigation over the enabled triggers, in document order (fix: upstream moved by
  // registration order and stopped on a disabled step).
  const enabledTriggers = () =>
    triggerNodes
      .filter((n) => n.isConnected && !n.disabled)
      .sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
      )
  const focusBy = (from: HTMLButtonElement, delta: number) => {
    const nodes = enabledTriggers()
    const idx = nodes.indexOf(from)
    if (idx === -1) return nodes[0]?.focus()
    nodes[(idx + delta + nodes.length) % nodes.length]!.focus()
  }
  const focusNext = (from: HTMLButtonElement) => focusBy(from, 1)
  const focusPrev = (from: HTMLButtonElement) => focusBy(from, -1)
  const focusFirst = () => enabledTriggers()[0]?.focus()
  const focusLast = () => enabledTriggers().at(-1)?.focus()

  // Context value
  const contextValue = useMemo<StepperContextValue>(
    () => ({
      activeStep: currentStep,
      setActiveStep: handleSetActiveStep,
      stepsCount: new Set(steps).size,
      orientation,
      baseId,
      registerStep,
      registerTrigger,
      focusNext,
      focusPrev,
      focusFirst,
      focusLast,
      triggerNodes,
      indicators,
    }),
    [
      currentStep,
      handleSetActiveStep,
      steps,
      orientation,
      baseId,
      registerStep,
      registerTrigger,
      triggerNodes,
    ]
  )

  return (
    <StepperContext.Provider value={contextValue}>
      <div
        role="tablist"
        aria-orientation={orientation}
        data-slot="stepper"
        className={cn("w-full", className)}
        data-orientation={orientation}
        {...props}
      >
        {children}
      </div>
    </StepperContext.Provider>
  )
}

interface StepperItemProps extends React.HTMLAttributes<HTMLDivElement> {
  step: number
  completed?: boolean
  disabled?: boolean
  loading?: boolean
}

function StepperItem({
  step,
  completed = false,
  disabled = false,
  loading = false,
  className,
  children,
  ...props
}: StepperItemProps) {
  const { activeStep, registerStep } = useStepper()
  useEffect(() => registerStep(step), [registerStep, step])

  const state: StepState =
    completed || step < activeStep
      ? "completed"
      : activeStep === step
        ? "active"
        : "inactive"

  const isLoading = loading && step === activeStep

  return (
    <StepItemContext.Provider
      value={{ step, state, isDisabled: disabled, isLoading }}
    >
      <div
        data-slot="stepper-item"
        className={cn(
          "group/step flex items-center justify-center not-last:flex-1 group-data-[orientation=horizontal]/stepper-nav:flex-row group-data-[orientation=vertical]/stepper-nav:flex-col",
          className
        )}
        data-state={state}
        {...(isLoading ? { "data-loading": true } : {})}
        {...props}
      >
        {children}
      </div>
    </StepItemContext.Provider>
  )
}

interface StepperTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

function StepperTrigger({
  asChild = false,
  className,
  children,
  tabIndex,
  ...props
}: StepperTriggerProps) {
  const { state, isLoading } = useStepItem()
  const stepperCtx = useStepper()
  const {
    setActiveStep,
    activeStep,
    baseId,
    registerTrigger,
    focusNext,
    focusPrev,
    focusFirst,
    focusLast,
  } = stepperCtx
  const { step, isDisabled } = useStepItem()
  const isSelected = activeStep === step
  // Scoped to this stepper (fix: upstream's ids collided between two steppers on a page).
  const id = `${baseId}-tab-${step}`
  const panelId = `${baseId}-panel-${step}`

  // Register this trigger for keyboard navigation while it is mounted.
  const btnRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const node = btnRef.current
    return node ? registerTrigger(node) : undefined
  }, [registerTrigger])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault()
        focusNext(e.currentTarget)
        break
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault()
        focusPrev(e.currentTarget)
        break
      case "Home":
        e.preventDefault()
        focusFirst()
        break
      case "End":
        e.preventDefault()
        focusLast()
        break
      case "Enter":
      case " ":
        e.preventDefault()
        setActiveStep(step)
        break
    }
  }

  // `asChild` composes onto the consumer's element via Slot, so the trigger
  // keeps its ref, tab semantics, and keyboard handlers either way.
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      ref={btnRef}
      // A step is not a submit button (fix: upstream's submitted a form it sat in).
      {...(asChild ? {} : { type: "button" as const })}
      role="tab"
      id={id}
      aria-selected={isSelected}
      aria-controls={panelId}
      tabIndex={typeof tabIndex === "number" ? tabIndex : isSelected ? 0 : -1}
      data-slot="stepper-trigger"
      data-state={state}
      data-loading={isLoading}
      className={cn(
        "inline-flex cursor-pointer items-center outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-focus-ring disabled:pointer-events-none disabled:opacity-60",
        "gap-2.5 rounded-full",
        className
      )}
      onClick={() => setActiveStep(step)}
      onKeyDown={handleKeyDown}
      disabled={isDisabled}
      {...props}
    >
      {children}
    </Comp>
  )
}

function StepperIndicator({
  children,
  className,
}: React.ComponentProps<"div">) {
  const { state, isLoading } = useStepItem()
  const { indicators } = useStepper()

  return (
    <div
      data-slot="stepper-indicator"
      data-state={state}
      className={cn(
        "border-surface bg-surface-container-high text-on-surface data-[state=completed]:bg-primary data-[state=completed]:text-on-primary data-[state=active]:bg-primary data-[state=active]:text-on-primary relative flex size-6 shrink-0 items-center justify-center overflow-hidden",
        "rounded-full text-xs",
        className
      )}
    >
      {/* A flex box, not a line of text: an icon (a check, a spinner) sits in the middle instead of
          on a 20px line's baseline, 2px high. */}
      <div className="absolute flex items-center justify-center">
        {indicators &&
        ((isLoading && indicators.loading) ||
          (state === "completed" && indicators.completed) ||
          (state === "active" && indicators.active) ||
          (state === "inactive" && indicators.inactive))
          ? (isLoading && indicators.loading) ||
            (state === "completed" && indicators.completed) ||
            (state === "active" && indicators.active) ||
            (state === "inactive" && indicators.inactive)
          : children}
      </div>
    </div>
  )
}

function StepperSeparator({ className }: React.ComponentProps<"div">) {
  const { state } = useStepItem()

  return (
    <div
      data-slot="stepper-separator"
      data-state={state}
      className={cn(
        "bg-surface-container-high rounded-sm m-0.5 group-data-[orientation=horizontal]/stepper-nav:h-0.5 group-data-[orientation=horizontal]/stepper-nav:flex-1 group-data-[orientation=vertical]/stepper-nav:h-12 group-data-[orientation=vertical]/stepper-nav:w-0.5",
        className
      )}
    />
  )
}

function StepperTitle({ children, className }: React.ComponentProps<"h3">) {
  const { state } = useStepItem()

  return (
    <h3
      data-slot="stepper-title"
      data-state={state}
      className={cn("text-sm leading-none font-medium", className)}
    >
      {children}
    </h3>
  )
}

function StepperDescription({
  children,
  className,
}: React.ComponentProps<"div">) {
  const { state } = useStepItem()

  return (
    <div
      data-slot="stepper-description"
      data-state={state}
      className={cn("text-on-surface-variant text-sm", className)}
    >
      {children}
    </div>
  )
}

// Fix: upstream dropped every prop but `className` (a `role`, an `aria-label` never reached the
// nav), so a read-only track could not leave the landmarks.
function StepperNav({
  children,
  className,
  ...props
}: React.ComponentProps<"nav">) {
  const { activeStep, orientation } = useStepper()

  return (
    <nav
      {...props}
      data-slot="stepper-nav"
      data-state={activeStep}
      data-orientation={orientation}
      className={cn(
        "group/stepper-nav inline-flex data-[orientation=horizontal]:w-full data-[orientation=horizontal]:flex-row data-[orientation=vertical]:flex-col",
        className
      )}
    >
      {children}
    </nav>
  )
}

function StepperPanel({ children, className }: React.ComponentProps<"div">) {
  const { activeStep } = useStepper()

  return (
    <div
      data-slot="stepper-panel"
      data-state={activeStep}
      className={cn("w-full", className)}
    >
      {children}
    </div>
  )
}

interface StepperContentProps extends React.ComponentProps<"div"> {
  value: number
  forceMount?: boolean
}

function StepperContent({
  value,
  forceMount,
  children,
  className,
}: StepperContentProps) {
  const { activeStep, baseId } = useStepper()
  const isActive = value === activeStep

  if (!forceMount && !isActive) {
    return null
  }

  return (
    <div
      // The panel its step's tab controls (fix: upstream's aria-controls named no element).
      id={`${baseId}-panel-${value}`}
      role="tabpanel"
      aria-labelledby={`${baseId}-tab-${value}`}
      data-slot="stepper-content"
      data-state={activeStep}
      className={cn("w-full", className, !isActive && forceMount && "hidden")}
      hidden={!isActive && forceMount}
    >
      {children}
    </div>
  )
}

export {
  Stepper,
  StepperItem,
  StepperTrigger,
  StepperIndicator,
  StepperSeparator,
  StepperTitle,
  StepperDescription,
  StepperPanel,
  StepperContent,
  StepperNav,
  type StepperProps,
  type StepperItemProps,
  type StepperTriggerProps,
  type StepperContentProps,
}