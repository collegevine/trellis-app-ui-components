import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { cn } from "../lib/utils.js"

/** Props for {@link Separator}. */
export type SeparatorProps = SeparatorPrimitive.Props & {
  /** Whether the separator runs across or down. Defaults to `horizontal`. */
  orientation?: "horizontal" | "vertical"
}

/**
 * Visually distinguishes parts of a page that are more different than similar.
 */
export function Separator({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorProps) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  )
}
