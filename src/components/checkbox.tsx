import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "../lib/utils.js"
import { CheckIcon } from "@phosphor-icons/react"

/**
 * A box that a person checks or clears. Put it with a `<label>` or in a field.
 *
 * In a school-branded app, a checked box takes the color of selected controls
 * from `--school-selected` (see `schoolTheme`). Where selected controls keep
 * the neutral look, it takes the primary color.
 *
 * @example
 * ```tsx
 * <label className="flex items-center gap-2">
 *   <Checkbox defaultChecked />
 *   Send a reminder text
 * </label>
 * ```
 */
export function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-sm border border-muted-foreground transition-colors outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-muted-foreground after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-[var(--school-selected,var(--primary))] data-checked:border-[var(--school-selected,var(--primary))] data-checked:bg-[var(--school-selected,var(--primary))] data-checked:text-[color:var(--school-selected-foreground,var(--primary-foreground))] group-has-[:focus-visible]/field-label:data-checked:border-[var(--school-selected,var(--primary))]",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        <CheckIcon
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
