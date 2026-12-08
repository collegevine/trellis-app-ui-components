import { cn } from "../lib/utils.js"

/**
 * A placeholder where content shows when it loads. Give it the width, height
 * and shape of that content.
 */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-border", className)}
      {...props}
    />
  )
}
