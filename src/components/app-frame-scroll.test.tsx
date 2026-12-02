// @vitest-environment jsdom

import { act } from "react"
import { createRoot } from "react-dom/client"
import { createMemoryRouter, Outlet, RouterProvider } from "react-router"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AppFrame } from "./app-frame.js"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement

afterEach(() => container.remove())

function renderApp() {
  const router = createMemoryRouter([
    {
      path: "/",
      element: (
        <AppFrame
          school={{ name: "Northfield University", primaryColor: "#003da5", logos: [{ src: "/logo.svg" }] }}
          step="medium"
        >
          <Outlet />
        </AppFrame>
      ),
      children: [
        { index: true, element: <p>Overview</p> },
        { path: "by-college", element: <p>By college</p> },
      ],
    },
  ])
  container = document.createElement("div")
  document.body.append(container)
  act(() => createRoot(container).render(<RouterProvider router={router} />))
  return router
}

describe("AppFrame scrolling", () => {
  it("rounds the top of the scroll area with corner pieces that stay in place, and clips nothing to a rounded shape", () => {
    renderApp()
    const scroll = container.querySelector<HTMLElement>('[data-slot="app-frame-scroll"]')
    const area = scroll?.parentElement
    expect(scroll?.className).toContain("overflow-y-auto")
    expect(area?.className).not.toMatch(/(^|\s)(overflow-hidden|overflow-clip|rounded-\S+)(\s|$)/)
    expect(area?.className).toMatch(/(^|\s)relative(\s|$)/)
    const corners = [...(area?.children ?? [])].filter((child) => child.getAttribute("data-slot") === "app-frame-corner")
    expect(corners.map((corner) => corner.getAttribute("data-corner"))).toEqual(["top-left", "top-right"])
    expect(corners[0]?.firstElementChild?.className).toMatch(/(^|\s)rounded-tl-xl(\s|$)/)
    expect(corners[1]?.firstElementChild?.className).toMatch(/(^|\s)rounded-tr-xl(\s|$)/)
  })

  it("keeps the corner pieces inside the page area, so the menu and dialogs that open over the page cover them", () => {
    renderApp()
    const area = container.querySelector<HTMLElement>('[data-slot="app-frame-scroll"]')?.parentElement
    expect(area?.className).toMatch(/(^|\s)isolate(\s|$)/)
  })

  it("scrolls the page's bottom edge and the frame below it with the page, so they show only at the end", () => {
    renderApp()
    const scroll = container.querySelector<HTMLElement>('[data-slot="app-frame-scroll"]')
    const page = container.querySelector<HTMLElement>('[data-slot="app-frame-page"]')
    expect(page?.parentElement).toBe(scroll)
    expect(page?.className).not.toMatch(/(^|\s)rounded-\S+(\s|$)/)
    expect(page?.querySelector('[data-corner="bottom-left"]')?.firstElementChild?.className).toMatch(/(^|\s)rounded-bl-xl(\s|$)/)
    expect(page?.nextElementSibling?.className).toMatch(/(^|\s)h-2(\s|$)/)
    expect(scroll?.parentElement?.className).not.toMatch(/(^|\s)mb-2(\s|$)/)
  })

  it("keeps the frame to the window's height, so the window itself does not scroll", () => {
    renderApp()
    const frame = container.querySelector<HTMLElement>('[data-slot="app-frame"]')
    expect(frame?.className).toMatch(/(^|\s)h-dvh(\s|$)/)
    expect(frame?.className).toMatch(/(^|\s)overflow-hidden(\s|$)/)
  })

  it("scrolls the page area back to the top when the page changes", async () => {
    const router = renderApp()
    const page = container.querySelector<HTMLElement>('[data-slot="app-frame-scroll"]')!
    page.scrollTop = 300
    expect(page.scrollTop).toBe(300)
    await act(() => router.navigate("/by-college"))
    expect(container.textContent).toContain("By college")
    expect(page.scrollTop).toBe(0)
  })
})

describe("AppFrame page corners beside a scrollbar", () => {
  function withScrollbarWidth(width: number) {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "app-frame-scroll" ? 400 : 0
    })
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "app-frame-scroll" ? 400 - width : 0
    })
  }

  afterEach(() => vi.restoreAllMocks())

  it("leaves the page's bottom right corner square beside a scrollbar column, and rounds the scrollbar's top end with the frame", () => {
    withScrollbarWidth(15)
    renderApp()
    const scroll = container.querySelector<HTMLElement>('[data-slot="app-frame-scroll"]')
    const page = container.querySelector<HTMLElement>('[data-slot="app-frame-page"]')
    expect(scroll?.hasAttribute("data-scrollbar")).toBe(true)
    expect(scroll?.parentElement?.querySelector(':scope > [data-corner="top-right"]')).not.toBeNull()
    const pageCorners = [...(page?.querySelectorAll('[data-slot="app-frame-corner"]') ?? [])]
    expect(pageCorners.map((corner) => corner.getAttribute("data-corner"))).toEqual(["bottom-left"])
  })

  it("keeps the corners rounded when the scrollbar floats over the page and takes no width", () => {
    withScrollbarWidth(0)
    renderApp()
    const scroll = container.querySelector<HTMLElement>('[data-slot="app-frame-scroll"]')
    const page = container.querySelector<HTMLElement>('[data-slot="app-frame-page"]')
    expect(scroll?.hasAttribute("data-scrollbar")).toBe(false)
    const pageCorners = [...(page?.querySelectorAll('[data-slot="app-frame-corner"]') ?? [])]
    expect(pageCorners.map((corner) => corner.getAttribute("data-corner"))).toEqual(["bottom-left", "bottom-right"])
  })
})
