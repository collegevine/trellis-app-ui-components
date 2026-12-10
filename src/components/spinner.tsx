import { cn } from "../lib/utils.js"
import { SpinnerIcon } from "@phosphor-icons/react"

/**
 * An animated icon that shows that something is loading. Screen readers read it
 * as "Loading", so do not add your own loading text.
 */
export function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <SpinnerIcon data-slot="spinner" role="status" aria-label="Loading" className={cn("size-4 animate-spin", className)} {...props} />
  )
}
