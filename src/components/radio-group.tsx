"use client"

import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { useId } from "react"
import { fieldLabelStyles } from "../lib/field-label.js"
import { cn } from "../lib/utils.js"
import { ChoiceLabel } from "./choice-label.js"

/** Props for {@link RadioGroup}. */
export type RadioGroupProps = Omit<RadioGroupPrimitive.Props, "className" | "aria-labelledby"> & {
  /** The text that introduces the options, above them. Every radio group has one. */
  label: string
  /** Classes for the outermost element. */
  className?: string
}

/**
 * A set of options of which the user picks one, with its label above the
 * options. Holds one {@link RadioGroupItem} for each option.
 *
 * @example
 * ```tsx
 * <RadioGroup label="Remind students" defaultValue="email">
 *   <RadioGroupItem value="email" label="Email" />
 *   <RadioGroupItem value="text" label="Text message" />
 * </RadioGroup>
 * ```
 */
export function RadioGroup({ label, className, ...props }: RadioGroupProps) {
  const labelId = useId()
  return (
    <div data-slot="radio-group" className={cn("flex w-full flex-col gap-2", className)}>
      <span id={labelId} className={fieldLabelStyles}>
        {label}
      </span>
      <RadioGroupPrimitive aria-labelledby={labelId} className="grid gap-2" {...props} />
    </div>
  )
}

/** Props for {@link RadioGroupItem}. */
export type RadioGroupItemProps = Omit<RadioPrimitive.Root.Props, "className"> & {
  /** The option's name, beside the button. Every option has one. */
  label: string
  /** Classes for the outermost element. */
  className?: string
}

/**
 * One option in a {@link RadioGroup}, with its label beside it.
 *
 * In a school-branded app, the selected option takes the color of selected
 * controls from `--school-selected` (see `schoolTheme`). Where selected
 * controls keep the neutral look, it takes the color of the default button.
 */
export function RadioGroupItem({ label, className, ...props }: RadioGroupItemProps) {
  return (
    <ChoiceLabel label={label} className={className}>
      <RadioPrimitive.Root
        data-slot="radio-group-item"
        className="group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-muted-foreground outline-none group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-muted-foreground after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-[var(--school-selected,var(--primary))] data-checked:border-[var(--school-selected,var(--primary))] data-checked:bg-[var(--school-selected,var(--primary))] data-checked:text-[color:var(--school-selected-foreground,var(--primary-foreground))] group-has-[:focus-visible]/field-label:data-checked:border-[var(--school-selected,var(--primary))]"
        {...props}
      >
        <RadioPrimitive.Indicator
          data-slot="radio-group-indicator"
          className="flex size-4 items-center justify-center"
        >
          <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--school-selected-foreground,var(--primary-foreground))]" />
        </RadioPrimitive.Indicator>
      </RadioPrimitive.Root>
    </ChoiceLabel>
  )
}
