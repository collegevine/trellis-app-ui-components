import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "../lib/utils.js"

/** Props for {@link Switch}. */
export type SwitchProps = SwitchPrimitive.Root.Props & {
  /** The switch's size. Defaults to `default`. */
  size?: "sm" | "default"
}

/**
 * A control that turns a setting on or off at once.
 *
 * In a school-branded app, a switch that is on takes the color of selected
 * controls from `--school-selected` (see `schoolTheme`). Where selected
 * controls keep the neutral look, it takes the primary color.
 *
 * @example
 * ```tsx
 * <label className="flex items-center gap-2">
 *   <Switch defaultChecked />
 *   Text reminders
 * </label>
 * ```
 */
export function Switch({
  className,
  size = "default",
  ...props
}: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-all outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-4.5 data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6 data-checked:bg-[var(--school-selected,var(--primary))] data-unchecked:bg-input data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-background ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-var(--spacing)*0.5)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-var(--spacing)*0.5)] group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0"
      />
    </SwitchPrimitive.Root>
  )
}
