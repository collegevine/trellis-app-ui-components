import { cva } from "class-variance-authority"
import { cn } from "../lib/utils.js"

/**
 * What a part of an app displays when it has no data to display. For example,
 * a list with no items, a table with no rows, or a metric card with no data
 * might display an empty state. Holds an {@link EmptyHeader} and an optional
 * {@link EmptyContent}.
 *
 * @example
 * ```tsx
 * <Empty>
 *   <EmptyHeader>
 *     <EmptyMedia variant="icon"><TrayIcon /></EmptyMedia>
 *     <EmptyTitle>No applications yet</EmptyTitle>
 *     <EmptyDescription>New applications show here.</EmptyDescription>
 *   </EmptyHeader>
 *   <EmptyContent>
 *     <Button>Import applications</Button>
 *   </EmptyContent>
 * </Empty>
 * ```
 */
export function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-xl border-dashed p-6 text-center text-balance",
        className
      )}
      {...props}
    />
  )
}

/**
 * The top of the empty state. Holds the {@link EmptyMedia}, the {@link
 * EmptyTitle} and the {@link EmptyDescription}.
 */
export function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center gap-2", className)}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

/** Props for {@link EmptyMedia}. */
export type EmptyMediaProps = React.ComponentProps<"div"> & {
  /** `icon` for an icon, `default` for a picture. Defaults to `default`. */
  variant?: "default" | "icon"
}

/** An icon or a picture above the title. */
export function EmptyMedia({
  className,
  variant = "default",
  ...props
}: EmptyMediaProps) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

/** The empty state's title. */
export function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={cn(
        "text-sm font-medium tracking-tight",
        className
      )}
      {...props}
    />
  )
}

/** Text under the empty state's title. */
export function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className
      )}
      {...props}
    />
  )
}

/** What the user can do next, such as a button. */
export function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5 text-sm text-balance",
        className
      )}
      {...props}
    />
  )
}
