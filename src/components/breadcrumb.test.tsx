import type { ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router"
import { describe, expect, it } from "vitest"

import { Breadcrumb } from "./breadcrumb.js"

function render(element: ReactElement) {
  return renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>)
}

describe("Breadcrumb", () => {
  const html = render(
    <Breadcrumb
      items={[
        { label: "Students", href: "/students" },
        { label: "Class of 2027", href: "/students/class-of-2027" },
        { label: "Maya Rodriguez" },
      ]}
    />
  )

  it("links each earlier page with a router link", () => {
    expect(html).toMatch(/<a [^>]*href="\/students"[^>]*>Students<\/a>/)
    expect(html).toMatch(
      /<a [^>]*href="\/students\/class-of-2027"[^>]*>Class of 2027<\/a>/
    )
    expect(html).toContain('data-discover="true"')
  })

  it("puts a separator between each two pages", () => {
    const items = html.match(/data-slot="breadcrumb-(item|separator)"/g)
    expect(items).toEqual([
      'data-slot="breadcrumb-item"',
      'data-slot="breadcrumb-separator"',
      'data-slot="breadcrumb-item"',
      'data-slot="breadcrumb-separator"',
      'data-slot="breadcrumb-item"',
    ])
  })

  it("shows the last page as the current page, with no link", () => {
    expect(html).toMatch(
      /<span [^>]*aria-current="page"[^>]*>Maya Rodriguez<\/span><\/li><\/ol><\/nav>$/
    )
    expect(html.match(/<a /g)).toHaveLength(2)
  })

  it("shows one page with no separator", () => {
    const single = render(<Breadcrumb items={[{ label: "Students" }]} />)
    expect(single).not.toContain("breadcrumb-separator")
    expect(single).not.toContain("<a ")
    expect(single).toContain('aria-current="page"')
  })

  it("requires an href on each page before the last", () => {
    const element = (
      <Breadcrumb
        // @ts-expect-error each page before the last needs an href
        items={[
          { label: "Students" },
          { label: "Maya Rodriguez" },
        ]}
      />
    )
    expect(element).toBeDefined()
  })

  it("does not accept an href on the last page", () => {
    const element = (
      <Breadcrumb
        // @ts-expect-error the last page is the current page, with no link
        items={[
          { label: "Students", href: "/students" },
          { label: "Maya Rodriguez", href: "/students/42" },
        ]}
      />
    )
    expect(element).toBeDefined()
  })

  it("requires at least one page", () => {
    // @ts-expect-error a breadcrumb shows at least the current page
    const element = <Breadcrumb items={[]} />
    expect(element).toBeDefined()
  })
})
