import * as React from "react"
import { cn } from "../lib/utils.js"

import { Button } from "./button.js"
import { CaretLeftIcon, CaretRightIcon, DotsThreeIcon } from "@phosphor-icons/react"

/**
 * Links to pages of results, which users can use to navigate a list or table
 * when there is more data than can fit on one page. Holds a
 * {@link PaginationContent}.
 *
 * On a screen narrower than the small breakpoint, the row shows only the
 * current page, the last page and the gap between them, so put the last
 * page's link after the other page links. A row that is still too wide
 * wraps.
 *
 * @example
 * ```tsx
 * <Pagination>
 *   <PaginationContent>
 *     <PaginationItem><PaginationPrevious href="?page=1" /></PaginationItem>
 *     <PaginationItem><PaginationLink href="?page=1">1</PaginationLink></PaginationItem>
 *     <PaginationItem><PaginationLink href="?page=2" isActive>2</PaginationLink></PaginationItem>
 *     <PaginationItem><PaginationNext href="?page=3" /></PaginationItem>
 *   </PaginationContent>
 * </Pagination>
 * ```
 */
export function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

/** The row of page links. */
export function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-wrap items-center justify-center gap-0.5", className)}
      {...props}
    />
  )
}

/** One place in the row. */
export function PaginationItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="pagination-item"
      className={cn(
        "max-sm:[&:has(>[data-slot=pagination-link]:not([data-active=true])):has(~li>[data-slot=pagination-link])]:hidden max-sm:[&:has(>[data-slot=pagination-ellipsis]):has(~li>[data-active=true])]:hidden",
        className
      )}
      {...props}
    />
  )
}

/**
 * Props for {@link PaginationLink}: every prop of an `<a>`, plus `isActive`,
 * `disabled` and the button sizes.
 */
export type PaginationLinkProps = {
  isActive?: boolean
  disabled?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

/**
 * A link to one page. `isActive` marks the current page. `disabled` dims the
 * link and turns it off, for the link to the page before on the first page
 * and the link to the page after on the last page.
 *
 * In a school-branded app, the current page takes the color of selected
 * controls from `--school-selected` (see `schoolTheme`). Where selected
 * controls keep the neutral look, it has an outline.
 */
export function PaginationLink({
  className,
  isActive,
  disabled,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      variant={isActive ? "outline" : "ghost"}
      size={size}
      className={cn(
        isActive &&
          "border-[var(--school-selected,var(--border))] bg-[var(--school-selected,var(--background))] text-[color:var(--school-selected-foreground,var(--foreground))] hover:bg-[var(--school-selected,var(--muted))] hover:text-[color:var(--school-selected-foreground,var(--foreground))]",
        "aria-disabled:pointer-events-none aria-disabled:opacity-50",
        className
      )}
      disabled={disabled}
      nativeButton={false}
      render={
        <a
          aria-current={isActive ? "page" : undefined}
          data-slot="pagination-link"
          data-active={isActive}
          {...props}
        />
      }
    />
  )
}

/** The link to the page before. The text shows on screens wider than a phone. */
export function PaginationPrevious({
  className,
  text = "Previous",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      data-slot="pagination-previous"
      size="default"
      className={cn("pl-1.5!", className)}
      {...props}
    >
      <CaretLeftIcon data-icon="inline-start" />
      <span className="hidden sm:block">{text}</span>
    </PaginationLink>
  )
}

/** The link to the page after. The text shows on screens wider than a phone. */
export function PaginationNext({
  className,
  text = "Next",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      data-slot="pagination-next"
      size="default"
      className={cn("pr-1.5!", className)}
      {...props}
    >
      <span className="hidden sm:block">{text}</span>
      <CaretRightIcon data-icon="inline-end" />
    </PaginationLink>
  )
}

/** Three dots that stand for pages that the row does not show. */
export function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-8 items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <DotsThreeIcon
      />
      <span className="sr-only">More pages</span>
    </span>
  )
}
