import * as React from "react"
import type { Icon } from "@phosphor-icons/react"
import { cva } from "class-variance-authority"
import { cn } from "../lib/utils.js"

const alertVariants = cva(
  "group/alert relative grid w-full gap-0.5 rounded-lg border px-2.5 py-2 text-left text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive:
          "bg-card text-destructive *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current",
      } satisfies Record<AlertVariant, string>,
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

/** The alert's look. `destructive` marks an error. */
export type AlertVariant = "default" | "destructive"

/** Props for {@link Alert}. */
export type AlertProps = React.ComponentProps<"div"> & {
  /**
   * The icon at the start of the alert, from Phosphor Icons. Choose one that
   * fits the message. Every alert has one.
   */
  icon: Icon
  /** The alert's look. Defaults to `default`. */
  variant?: AlertVariant
}

/**
 * A message that is essential for the user to see, and that therefore stands
 * apart visually from other content on the page. For example, a change in the
 * data or outside the app that is essential for the user to know about while
 * they use the app, such as records that disagree and that the user must
 * review. Use alerts sparingly, because when a user gets too many alerts over
 * time or at once, each alert gets less attention.
 *
 * Holds an {@link AlertTitle}, an {@link AlertDescription} and an optional
 * {@link AlertAction}.
 *
 * @example
 * ```tsx
 * <Alert icon={WarningIcon}>
 *   <AlertTitle>12 student records need review</AlertTitle>
 *   <AlertDescription>
 *     The agent found birth dates that differ between the applications and the
 *     student information system.
 *   </AlertDescription>
 *   <AlertAction>
 *     <Button variant="outline" size="sm" href="/students/review">Review</Button>
 *   </AlertAction>
 * </Alert>
 * ```
 */
export function Alert({
  className,
  variant,
  icon: AlertIcon,
  children,
  ...props
}: AlertProps) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <AlertIcon aria-hidden="true" />
      {children}
    </div>
  )
}

/** The alert's title. */
export function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

/** The alert's message, under the title. */
export function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-sm text-balance text-muted-foreground md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        className
      )}
      {...props}
    />
  )
}

/** A control at the top right of the alert, such as a button. */
export function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("absolute top-2 right-2", className)}
      {...props}
    />
  )
}
