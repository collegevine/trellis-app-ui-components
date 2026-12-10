import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "../lib/utils.js"
import { ChoiceLabel } from "./choice-label.js"
import { CheckIcon } from "@phosphor-icons/react"

/** Props for {@link Checkbox}. */
export type CheckboxProps = Omit<CheckboxPrimitive.Root.Props, "className" | "aria-label"> & {
  /** The checkbox's name, beside the box. Every checkbox has one. */
  label: string
  /** Hides the label, so that only screen readers read it, as on the select box of a table row. */
  hideLabel?: boolean
  /** Classes for the outermost element. */
  className?: string
}

/**
 * A box that a user checks or clears, with its label beside it.
 *
 * In a school-branded app, a checked box takes the color of selected controls
 * from `--school-selected` (see `schoolTheme`). Where selected controls keep
 * the neutral look, it takes the color of the default button.
 *
 * @example
 * ```tsx
 * <Checkbox label="Send a reminder text" defaultChecked />
 * ```
 */
export function Checkbox({ label, hideLabel, className, ...props }: CheckboxProps) {
  const box = (
    <CheckboxPrimitive.Root
      aria-label={hideLabel ? label : undefined}
      data-slot="checkbox"
      className="peer relative flex size-4 shrink-0 items-center justify-center rounded-sm border border-muted-foreground outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-muted-foreground after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-[var(--school-selected,var(--primary))] data-checked:border-[var(--school-selected,var(--primary))] data-checked:bg-[var(--school-selected,var(--primary))] data-checked:text-[color:var(--school-selected-foreground,var(--primary-foreground))] group-has-[:focus-visible]/field-label:data-checked:border-[var(--school-selected,var(--primary))]"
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
  return hideLabel ? (
    <span className={cn("flex w-fit shrink-0", className)}>{box}</span>
  ) : (
    <ChoiceLabel label={label} className={className}>
      {box}
    </ChoiceLabel>
  )
}
