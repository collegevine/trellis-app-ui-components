import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva } from "class-variance-authority"
import { cn } from "../lib/utils.js"

/** The class string for a badge's look, for an element that is not a {@link Badge}. */
export const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        success: "bg-success-50 text-success-900 [a]:hover:bg-success-50/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      } satisfies Record<BadgeVariant, string>,
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

/**
 * The badge's look. `success` marks a status that is done or good, and
 * `destructive` one that failed or stopped.
 */
export type BadgeVariant =
  | "default"
  | "secondary"
  | "success"
  | "destructive"
  | "outline"
  | "ghost"
  | "link"

/** Props for {@link Badge}. */
export type BadgeProps = useRender.ComponentProps<"span"> & {
  /** The badge's look. Defaults to `default`. */
  variant?: BadgeVariant
}

/**
 * A short label, such as a status or a count. Use `render` to make it a link.
 *
 * @example
 * ```tsx
 * <Badge variant="secondary">Admitted</Badge>
 * ```
 */
export function Badge({
  className,
  variant = "default",
  render,
  ...props
}: BadgeProps) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}
