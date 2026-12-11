import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router"
import { describe, expect, it } from "vitest"

import * as pkg from "../index.js"
import { Pagination } from "./pagination.js"

function render(element: React.ReactElement) {
  return renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>)
}

function listItems(html: string) {
  return [...html.matchAll(/<li([^>]*)>([\s\S]*?)<\/li>/g)].map((m) => {
    const text = m[2]!.replace(/<[^>]+>/g, "")
    const classes = /class="([^"]*)"/.exec(m[1]!)?.[1]?.split(" ") ?? []
    return { classes, label: text === "More pages" ? "…" : text }
  })
}

function pageLabels(html: string) {
  return listItems(html)
    .filter((item) => !item.classes.includes("sm:hidden"))
    .map((item) => item.label)
    .filter((label) => label !== "Previous" && label !== "Next")
}

function mobileLabels(html: string) {
  return listItems(html)
    .filter((item) => !item.classes.includes("max-sm:hidden"))
    .map((item) => item.label)
}

const href = (page: number) => `?page=${page}`

describe("Pagination", () => {
  it("builds a link to each page from the page number and the page count", () => {
    const html = render(<Pagination page={2} pageCount={4} href={href} />)
    expect(pageLabels(html)).toEqual(["1", "2", "3", "4"])
    expect(html).toContain('href="/?page=3"')
  })

  it("marks the current page", () => {
    const html = render(<Pagination page={2} pageCount={4} href={href} />)
    expect(html).toMatch(/aria-current="page"[^>]*>2</)
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
  })

  it("shows the first page, the last page and the pages next to the current one, with gaps between", () => {
    const html = render(<Pagination page={6} pageCount={12} href={href} />)
    expect(pageLabels(html)).toEqual(["1", "…", "5", "6", "7", "…", "12"])
  })

  it("keeps the same number of places near the start and the end of a long list", () => {
    expect(pageLabels(render(<Pagination page={2} pageCount={12} href={href} />))).toEqual([
      "1", "2", "3", "4", "5", "…", "12",
    ])
    expect(pageLabels(render(<Pagination page={11} pageCount={12} href={href} />))).toEqual([
      "1", "…", "8", "9", "10", "11", "12",
    ])
  })

  it("puts the last page's link after the other page links, so the mobile row shows the current and last pages", () => {
    const labels = pageLabels(render(<Pagination page={3} pageCount={20} href={href} />))
    expect(labels.at(-1)).toBe("20")
  })

  it("turns off the link to the page before on the first page, and the link to the page after on the last page", () => {
    const first = render(<Pagination page={1} pageCount={5} href={href} />)
    expect(first).toMatch(/<button[^>]*data-slot="pagination-previous"[^>]*disabled/)
    expect(first).toMatch(/<a[^>]*data-slot="pagination-next"/)
    const last = render(<Pagination page={5} pageCount={5} href={href} />)
    expect(last).toMatch(/<button[^>]*data-slot="pagination-next"[^>]*disabled/)
    expect(last).toMatch(/<a[^>]*data-slot="pagination-previous"/)
  })

  it("shows nothing when everything fits on one page", () => {
    expect(render(<Pagination page={1} pageCount={1} href={href} />)).toBe("")
    expect(render(<Pagination page={1} pageCount={0} href={href} />)).toBe("")
  })

  it("renders buttons instead of links when the app changes the page in place", () => {
    const html = render(<Pagination page={2} pageCount={4} onPageChange={() => {}} />)
    expect(html).not.toContain("<a ")
    expect(html).toMatch(/<button[^>]*data-slot="pagination-link"/)
  })

  it("keeps the parts of the pagination inside the package, so an app cannot assemble its own", () => {
    for (const part of [
      "PaginationContent",
      "PaginationItem",
      "PaginationLink",
      "PaginationPrevious",
      "PaginationNext",
      "PaginationEllipsis",
    ]) {
      expect(pkg).not.toHaveProperty(part)
    }
  })

  it("goes to the first page when the page is not a number", () => {
    const html = render(<Pagination page={Number("abc")} pageCount={20} href={href} />)
    expect(pageLabels(html)).toEqual(["1", "2", "3", "4", "5", "…", "20"])
  })

  it("rounds a page count that is not a whole number up", () => {
    const html = render(<Pagination page={3} pageCount={214 / 25} href={href} />)
    expect(pageLabels(html)).toEqual(["1", "2", "3", "4", "5", "…", "9"])
  })

  it("shows the current page, a gap and the last page on small screens", () => {
    const pages = (page: number) => mobileLabels(render(<Pagination page={page} pageCount={1284} href={href} />))
    expect(pages(1281)).toEqual(["Previous", "1,281", "…", "1,284", "Next"])
    expect(pages(2)).toEqual(["Previous", "2", "…", "1,284", "Next"])
    expect(pages(1283)).toEqual(["Previous", "1,283", "1,284", "Next"])
    expect(pages(1284)).toEqual(["Previous", "1,284", "Next"])
  })

  it("shows page numbers with a thousands separator", () => {
    const html = render(<Pagination page={1281} pageCount={1284} href={href} />)
    expect(pageLabels(html)).toEqual(["1", "…", "1,280", "1,281", "1,282", "1,283", "1,284"])
    expect(html).toContain('href="/?page=1284"')
  })
})
