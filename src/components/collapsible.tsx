"use client"

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { CaretDownIcon } from "@phosphor-icons/react"
import { cn } from "../lib/utils.js"

/**
 * A section that a user opens and closes. Holds a {@link CollapsibleTrigger}
 * and a {@link CollapsibleContent}.
 */
export function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

/**
 * The control that opens and closes the {@link Collapsible}. It shows its own
 * chevron after the label, so do not add one.
 */
export function CollapsibleTrigger({
  className,
  children,
  ...props
}: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(
        "group/collapsible-trigger -mx-1.5 -my-1 inline-flex w-fit cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-sm font-medium text-foreground outline-none transition-colors select-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent",
        className
      )}
      {...props}
    >
      {children}
      <CaretDownIcon
        aria-hidden
        className="size-3 shrink-0 transition-transform duration-200 group-data-[panel-open]/collapsible-trigger:rotate-180"
      />
    </CollapsiblePrimitive.Trigger>
  )
}

/** The part of the {@link Collapsible} that opens and closes. */
export function CollapsibleContent({ ...props }: CollapsiblePrimitive.Panel.Props) {
  return (
    <CollapsiblePrimitive.Panel data-slot="collapsible-content" {...props} />
  )
}
