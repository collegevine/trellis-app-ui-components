"use client"

import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "../lib/utils.js"

/**
 * A set of options of which the person picks one. Holds one {@link
 * RadioGroupItem} for each option.
 *
 * @example
 * ```tsx
 * <RadioGroup defaultValue="email">
 *   <label className="flex items-center gap-2"><RadioGroupItem value="email" />Email</label>
 *   <label className="flex items-center gap-2"><RadioGroupItem value="text" />Text message</label>
 * </RadioGroup>
 * ```
 */
export function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid w-full gap-2", className)}
      {...props}
    />
  )
}

/**
 * One option in a {@link RadioGroup}.
 *
 * In a school-branded app, the selected option takes the color of selected
 * controls from `--school-selected` (see `schoolTheme`). Where selected
 * controls keep the neutral look, it takes the primary color.
 */
export function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-muted-foreground outline-none group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-muted-foreground after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-[var(--school-selected,var(--primary))] data-checked:border-[var(--school-selected,var(--primary))] data-checked:bg-[var(--school-selected,var(--primary))] data-checked:text-[color:var(--school-selected-foreground,var(--primary-foreground))] group-has-[:focus-visible]/field-label:data-checked:border-[var(--school-selected,var(--primary))]",
        className
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex size-4 items-center justify-center"
      >
        <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--school-selected-foreground,var(--primary-foreground))]" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  )
}
