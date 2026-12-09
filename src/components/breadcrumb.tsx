import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "../lib/utils.js"
import { CaretRightIcon } from "@phosphor-icons/react"
import { Link as RouterLink } from "react-router"

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-sm wrap-break-word text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

function BreadcrumbLink({
  className,
  render,
  ...props
}: useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn("transition-colors hover:text-foreground", className),
      },
      props
    ),
    render,
    state: {
      slot: "breadcrumb-link",
    },
  })
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn("font-normal text-foreground", className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? (
        <CaretRightIcon />
      )}
    </li>
  )
}

/** Props for {@link Breadcrumb}: every prop of a `<nav>` except `children`, plus `items`. */
export type BreadcrumbProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /**
   * The pages, from the top-level page to the current page. Each page before
   * the last has a `label` and an `href`. The last page is the current page
   * and has a `label` only.
   */
  items: [...{ label: string; href: string }[], { label: string; href?: never }]
}

/**
 * The path of pages from a top-level page in the app to the current page.
 * Each page before the last is a React Router link. A caret separates the
 * pages. The last page is the current page, as text.
 *
 * @example
 * ```tsx
 * <Breadcrumb
 *   items={[
 *     { label: "Students", href: "/students" },
 *     { label: "Maya Rodriguez" },
 *   ]}
 * />
 * ```
 */
export function Breadcrumb({ items, className, ...props }: BreadcrumbProps) {
  const links = items.slice(0, -1) as { label: string; href: string }[]
  const page = items[items.length - 1] as { label: string }
  return (
    <nav
      aria-label="breadcrumb"
      data-slot="breadcrumb"
      className={cn(className)}
      {...props}
    >
      <BreadcrumbList>
        {links.map((link, index) => (
          <React.Fragment key={index}>
            <BreadcrumbItem>
              <BreadcrumbLink render={<RouterLink to={link.href} />}>
                {link.label}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </React.Fragment>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage>{page.label}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </nav>
  )
}
