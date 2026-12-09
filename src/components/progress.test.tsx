// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import { Progress } from "./progress.js"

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

afterEach(() => container.remove())

function accessibleName(element: Element) {
  const labelledBy = element.getAttribute("aria-labelledby")
  if (labelledBy) {
    return labelledBy
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ")
  }
  return element.getAttribute("aria-label")
}

function textNode(root: Element, text: string) {
  return [...root.querySelectorAll("*")].find(
    (element) => element.childElementCount === 0 && element.textContent === text
  )
}

describe("Progress", () => {
  it("shows its label above the bar, and the label names the bar", () => {
    const root = render(<Progress label="Files checked" value={64} />)
    const bar = root.querySelector('[role="progressbar"]')!
    expect(textNode(root, "Files checked")).toBeDefined()
    expect(bar.getAttribute("aria-labelledby")).toBeTruthy()
    expect(accessibleName(bar)).toBe("Files checked")
  })

  it("names the bar for screen readers without visible text when the label is hidden", () => {
    const root = render(<Progress label="Ethan Park's forms done" value={40} hideLabel />)
    const bar = root.querySelector('[role="progressbar"]')!
    expect(accessibleName(bar)).toBe("Ethan Park's forms done")
    expect(textNode(root, "Ethan Park's forms done")).toBeUndefined()
  })

  it("shows the value as a percent when asked", () => {
    expect(render(<Progress label="Files checked" value={64} showValue />).textContent).toContain("64%")
  })

  it("requires a label", () => {
    // @ts-expect-error every progress bar has a label
    expect(() => render(<Progress value={64} />)).not.toThrow()
  })
})
