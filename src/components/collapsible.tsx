"use client"

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { CaretDownIcon } from "@phosphor-icons/react"
import { cn } from "../lib/utils.js"

/**
 * A section that a person opens and closes. Holds a {@link CollapsibleTrigger}
 * and a {@link CollapsibleContent}.
 */
export function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

/**
 * The control that opens and closes the {@link Collapsible}: its label, then a
 * chevron that points down when the section is closed and turns to point up
 * when it is open. The control has no fill in either state.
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
        "group/collapsible-trigger inline-flex w-fit cursor-pointer items-center gap-1 rounded-sm text-sm font-medium text-foreground outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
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
