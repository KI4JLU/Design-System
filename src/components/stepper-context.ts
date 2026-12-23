// Imported with shadcn from ReUI (MIT): https://reui.io/r/styles/radix-vega/stepper.json
// The stepper's contexts and hooks, moved out of stepper.tsx unchanged so that file exports only
// components (react-refresh/only-export-components).
import { createContext, useContext } from "react"

// Types
export type StepperOrientation = "horizontal" | "vertical"
export type StepState = "active" | "completed" | "inactive" | "loading"
export type StepIndicators = {
  active?: React.ReactNode
  completed?: React.ReactNode
  inactive?: React.ReactNode
  loading?: React.ReactNode
}

export interface StepperContextValue {
  activeStep: number
  setActiveStep: (step: number) => void
  stepsCount: number
  orientation: StepperOrientation
  /** Prefix of this stepper's tab and panel ids, unique on the page. */
  baseId: string
  /** Counts a step while its item is mounted; returns the call that removes it. */
  registerStep: (step: number) => () => void
  /** Keeps a trigger for the arrow keys while it is mounted; returns the call that removes it. */
  registerTrigger: (node: HTMLButtonElement) => () => void
  triggerNodes: HTMLButtonElement[]
  focusNext: (from: HTMLButtonElement) => void
  focusPrev: (from: HTMLButtonElement) => void
  focusFirst: () => void
  focusLast: () => void
  indicators: StepIndicators
}

export interface StepItemContextValue {
  step: number
  state: StepState
  isDisabled: boolean
  isLoading: boolean
}

export const StepperContext = createContext<StepperContextValue | undefined>(undefined)
export const StepItemContext = createContext<StepItemContextValue | undefined>(
  undefined
)

export function useStepper() {
  const ctx = useContext(StepperContext)
  if (!ctx) throw new Error("useStepper must be used within a Stepper")
  return ctx
}

export function useStepItem() {
  const ctx = useContext(StepItemContext)
  if (!ctx) throw new Error("useStepItem must be used within a StepperItem")
  return ctx
}

