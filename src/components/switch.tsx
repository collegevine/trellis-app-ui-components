import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "../lib/utils.js"
import { ChoiceLabel } from "./choice-label.js"

/** Props for {@link Switch}. */
export type SwitchProps = Omit<SwitchPrimitive.Root.Props, "className" | "aria-label"> & {
  /** The setting that the switch turns on or off. Every switch has one. */
  label: string
  /** Hides the label, so that only screen readers read it. */
  hideLabel?: boolean
  /** Whether the label comes before or after the switch. Defaults to `after`. */
  labelPosition?: "before" | "after"
  /** The switch's size. Defaults to `default`. */
  size?: "sm" | "default"
  /** Classes for the outermost element. */
  className?: string
}

/**
 * A control that turns a setting on or off at once, with its label beside it.
 *
 * In a school-branded app, a switch that is on takes the color of selected
 * controls from `--school-selected` (see `schoolTheme`). Where selected
 * controls keep the neutral look, it takes the color of the default button.
 *
 * @example
 * ```tsx
 * <Switch label="Send text reminders" defaultChecked />
 * ```
 */
export function Switch({
  label,
  hideLabel,
  labelPosition = "after",
  className,
  size = "default",
  ...props
}: SwitchProps) {
  const control = (
    <SwitchPrimitive.Root
      aria-label={hideLabel ? label : undefined}
      data-slot="switch"
      data-size={size}
      className="peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-all outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-4.5 data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6 data-checked:bg-[var(--school-selected,var(--primary))] data-unchecked:bg-input data-disabled:cursor-not-allowed data-disabled:opacity-50"
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-background ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-var(--spacing)*0.5)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-var(--spacing)*0.5)] group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0"
      />
    </SwitchPrimitive.Root>
  )
  return hideLabel ? (
    <span className={cn("flex w-fit shrink-0", className)}>{control}</span>
  ) : (
    <ChoiceLabel label={label} controlAfter={labelPosition === "before"} className={className}>
      {control}
    </ChoiceLabel>
  )
}
