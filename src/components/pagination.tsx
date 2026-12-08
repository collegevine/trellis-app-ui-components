import * as React from "react"
import { cn } from "../lib/utils.js"

import { Button } from "./button.js"
import { CaretLeftIcon, CaretRightIcon, DotsThreeIcon } from "@phosphor-icons/react"

/** Props for {@link Pagination}. */
export type PaginationProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** The current page, counted from 1. */
  page: number
  /** The number of pages. With one page or none, the pagination shows nothing. */
  pageCount: number
  /** The address of each page. With `href`, each page is a link. */
  href?: (page: number) => string
  /** Changes the page in place. With `onPageChange` and no `href`, each page is a button. */
  onPageChange?: (page: number) => void
} & ({ href: (page: number) => string } | { onPageChange: (page: number) => void })

/**
 * Links to pages of results, which users can use to navigate a list or table
 * when there is more data than can fit on one page. Builds the links from the
 * current page and the number of pages.
 *
 * @example
 * ```tsx
 * <Pagination page={page} pageCount={12} href={(page) => `?page=${page}`} />
 * ```
 */
export function Pagination({
  className,
  page,
  pageCount,
  href,
  onPageChange,
  ...props
}: PaginationProps) {
  const count = Number.isFinite(pageCount) ? Math.ceil(pageCount) : 0
  if (count <= 1) return null
  const current = Number.isFinite(page) ? Math.min(Math.max(Math.round(page), 1), count) : 1
  const target = (to: number): PageTarget =>
    href ? { href: href(to) } : { onClick: () => onPageChange?.(to) }

  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    >
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious {...(current > 1 ? target(current - 1) : { disabled: true })} />
        </PaginationItem>
        {pageNumbers(current, count).map((place, index) => (
          <React.Fragment key={place === "gap" ? `gap-${index}` : place}>
            <PaginationItem
              className={cn(place !== current && place !== count && "max-sm:hidden")}
            >
              {place === "gap" ? (
                <PaginationEllipsis />
              ) : (
                <PaginationLink isActive={place === current} {...target(place)}>
                  {place.toLocaleString()}
                </PaginationLink>
              )}
            </PaginationItem>
            {place === current && count - current > 1 ? (
              <PaginationItem className="sm:hidden">
                <PaginationEllipsis />
              </PaginationItem>
            ) : null}
          </React.Fragment>
        ))}
        <PaginationItem>
          <PaginationNext {...(current < count ? target(current + 1) : { disabled: true })} />
        </PaginationItem>
      </PaginationContent>
    </nav>
  )
}

function pageNumbers(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, "gap", pageCount]
  if (page >= pageCount - 3) {
    return [1, "gap", ...Array.from({ length: 5 }, (_, i) => pageCount - 4 + i)]
  }
  return [1, "gap", page - 1, page, page + 1, "gap", pageCount]
}

type PageTarget =
  | { href: string; onClick?: undefined; disabled?: undefined }
  | { onClick: () => void; href?: undefined; disabled?: undefined }
  | { disabled: true; href?: undefined; onClick?: undefined }

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-wrap items-center justify-center gap-0.5", className)}
      {...props}
    />
  )
}

function PaginationItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="pagination-item"
      className={className}
      {...props}
    />
  )
}

type PaginationLinkProps = PageTarget & {
  isActive?: boolean
  size?: "icon" | "default"
  className?: string
  children?: React.ReactNode
  "aria-label"?: string
  "data-slot"?: string
}

function PaginationLink({
  className,
  isActive,
  size = "icon",
  href,
  onClick,
  disabled,
  "data-slot": slot = "pagination-link",
  ...props
}: PaginationLinkProps) {
  const shared = {
    variant: isActive ? "outline" : "ghost",
    size,
    "data-slot": slot,
    "data-active": isActive,
    "aria-current": isActive ? ("page" as const) : undefined,
    className: cn(
      size === "icon" && "w-auto min-w-8 px-1.5",
      isActive &&
        "border-[var(--school-selected,var(--border))] bg-[var(--school-selected,var(--background))] text-[color:var(--school-selected-foreground,var(--foreground))] hover:bg-[var(--school-selected,var(--muted))] hover:text-[color:var(--school-selected-foreground,var(--foreground))]",
      className
    ),
    ...props,
  } as const
  return href !== undefined ? (
    <Button href={href} {...shared} />
  ) : (
    <Button onClick={onClick} disabled={disabled} {...shared} />
  )
}

function PaginationPrevious({ className, ...props }: PaginationLinkProps) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      data-slot="pagination-previous"
      size="default"
      className={cn("pl-1.5!", className)}
      {...props}
    >
      <CaretLeftIcon data-icon="inline-start" />
      <span className="hidden sm:block">Previous</span>
    </PaginationLink>
  )
}

function PaginationNext({ className, ...props }: PaginationLinkProps) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      data-slot="pagination-next"
      size="default"
      className={cn("pr-1.5!", className)}
      {...props}
    >
      <span className="hidden sm:block">Next</span>
      <CaretRightIcon data-icon="inline-end" />
    </PaginationLink>
  )
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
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
      <DotsThreeIcon />
      <span className="sr-only">More pages</span>
    </span>
  )
}
