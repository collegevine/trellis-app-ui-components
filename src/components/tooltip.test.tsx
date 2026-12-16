// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Tooltip } from "./tooltip.js"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement

function render(element: ReactElement) {
  container = document.createElement("div")
  document.body.append(container)
  act(() => createRoot(container).render(element))
  return container
}

afterEach(() => {
  container.remove()
  vi.useRealTimers()
})

function ExportTooltip() {
  return (
    <Tooltip text="Export the student list">
      <a href="/export" className="export-link">
        Export
      </a>
    </Tooltip>
  )
}

function tooltipPopup() {
  return document.querySelector('[data-slot="tooltip-content"]')
}

describe("Tooltip", () => {
  it("renders the element that it explains as the trigger", () => {
    const root = render(<ExportTooltip />)
    const trigger = root.querySelector('[data-slot="tooltip-trigger"]')
    expect(trigger?.tagName).toBe("A")
    expect(trigger?.className).toBe("export-link")
    expect(trigger?.textContent).toBe("Export")
  })

  it("describes the trigger with its text for screen readers while it is closed", () => {
    const root = render(<ExportTooltip />)
    const trigger = root.querySelector("a")!
    const description = document.getElementById(trigger.getAttribute("aria-describedby") ?? "")
    expect(description?.textContent).toBe("Export the student list")
    expect(tooltipPopup()).toBeNull()
  })

  it("keeps a description that the element already has", () => {
    const root = render(
      <Tooltip text="Export the student list">
        <button type="button" aria-describedby="export-limit">
          Export
        </button>
      </Tooltip>
    )
    const ids = root.querySelector("button")!.getAttribute("aria-describedby")!.split(" ")
    expect(ids[0]).toBe("export-limit")
    expect(document.getElementById(ids[1]!)?.textContent).toBe("Export the student list")
  })

  it("adds no description when the element's name already says the text", () => {
    const root = render(
      <Tooltip text="Export">
        <button type="button" aria-label=" Export ">
          <svg />
        </button>
      </Tooltip>
    )
    expect(root.querySelector("button")!.hasAttribute("aria-describedby")).toBe(false)
    expect(root.querySelector(".sr-only")).toBeNull()
  })

  it("opens after a short delay with no provider", () => {
    vi.useFakeTimers()
    const root = render(<ExportTooltip />)
    const trigger = root.querySelector("a")!
    act(() => {
      trigger.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }))
      trigger.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }))
    })
    act(() => vi.advanceTimersByTime(99))
    expect(tooltipPopup()).toBeNull()
    act(() => vi.advanceTimersByTime(1))
    expect(tooltipPopup()?.textContent).toBe("Export the student list")
  })

  it("requires text", () => {
    // @ts-expect-error every tooltip has text
    const element = <Tooltip><button type="button">Export</button></Tooltip>
    expect(element).toBeDefined()
  })

  it("requires the element that it explains", () => {
    // @ts-expect-error every tooltip explains an element
    const element = <Tooltip text="Export" />
    expect(element).toBeDefined()
  })
})
