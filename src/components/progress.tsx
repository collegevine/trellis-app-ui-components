"use client"

import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cn } from "../lib/utils.js"

/** Props for {@link Progress}. */
export type ProgressProps = Omit<
  ProgressPrimitive.Root.Props,
  "className" | "children" | "aria-label" | "aria-labelledby"
> & {
  /** The progress bar's name, above the bar. Every progress bar has one. */
  label: string
  /** Hides the label, so that only screen readers read it, as on a bar in a table row. */
  hideLabel?: boolean
  /** Shows the progress as a percent, across from the label. */
  showValue?: boolean
  /** Classes for the outermost element. */
  className?: string
}

/**
 * A bar that shows how much of a task is done, with its label above it.
 * `value` is from 0 to 100.
 *
 * @example
 * ```tsx
 * <Progress label="Files checked" value={64} showValue />
 * ```
 */
export function Progress({
  label,
  hideLabel,
  showValue,
  className,
  value,
  ...props
}: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      value={value}
      aria-label={hideLabel ? label : undefined}
      data-slot="progress"
      className={cn("flex flex-wrap gap-3", className)}
      {...props}
    >
      {!hideLabel && <ProgressLabel>{label}</ProgressLabel>}
      {showValue && <ProgressValue />}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  )
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted",
        className
      )}
      data-slot="progress-track"
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props) {
  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className={cn("h-full bg-primary transition-all", className)}
      {...props}
    />
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      className={cn("text-sm font-medium", className)}
      data-slot="progress-label"
      {...props}
    />
  )
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      className={cn(
        "ml-auto text-sm text-muted-foreground tabular-nums",
        className
      )}
      data-slot="progress-value"
      {...props}
    />
  )
}
