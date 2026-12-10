// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import { Checkbox } from "./checkbox.js"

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

function click(element: Element) {
  act(() => element.dispatchEvent(new MouseEvent("click", { bubbles: true })))
}

function textNode(root: Element, text: string) {
  return [...root.querySelectorAll("*")].find(
    (element) => element.childElementCount === 0 && element.textContent === text
  )
}

describe("Checkbox", () => {
  it("shows its label beside the box, and a click on the label checks the box", () => {
    const root = render(<Checkbox label="Send a reminder text" />)
    const box = root.querySelector('[role="checkbox"]')!
    expect(box.getAttribute("aria-checked")).toBe("false")
    click(textNode(root, "Send a reminder text")!)
    expect(box.getAttribute("aria-checked")).toBe("true")
  })

  it("names the box for screen readers without visible text when the label is hidden", () => {
    const root = render(<Checkbox label="Select Ethan Park" hideLabel />)
    expect(root.querySelector('[role="checkbox"]')!.getAttribute("aria-label")).toBe("Select Ethan Park")
    expect(textNode(root, "Select Ethan Park")).toBeUndefined()
  })

  it("keeps classes off the box when the label is hidden, so that a checked box keeps its color", () => {
    const root = render(<Checkbox label="Select Ethan Park" hideLabel className="bg-red-500" />)
    const box = root.querySelector('[role="checkbox"]')!
    expect(box.classList.contains("bg-red-500")).toBe(false)
    expect(box.parentElement!.classList.contains("bg-red-500")).toBe(true)
  })

  it("requires a label", () => {
    // @ts-expect-error every checkbox has a label
    expect(() => render(<Checkbox />)).not.toThrow()
  })
})
