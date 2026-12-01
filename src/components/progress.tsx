"use client"

import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cn } from "../lib/utils.js"

/**
 * A bar that shows how much of a task is done. `value` is from 0 to 100.
 * Children go above the bar, such as a {@link ProgressLabel} and a {@link
 * ProgressValue}.
 *
 * @example
 * ```tsx
 * <Progress value={64}>
 *   <ProgressLabel>Files checked</ProgressLabel>
 *   <ProgressValue />
 * </Progress>
 * ```
 */
export function Progress({
  className,
  children,
  value,
  ...props
}: ProgressPrimitive.Root.Props) {
  return (
    <ProgressPrimitive.Root
      value={value}
      data-slot="progress"
      className={cn("flex flex-wrap gap-3", className)}
      {...props}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  )
}

/** The bar's background. {@link Progress} uses it already. */
export function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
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

/** The filled part of the bar. {@link Progress} uses it already. */
export function ProgressIndicator({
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

/** The progress bar's name. */
export function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      className={cn("text-sm font-medium", className)}
      data-slot="progress-label"
      {...props}
    />
  )
}

/** The progress as a percent. */
export function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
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
