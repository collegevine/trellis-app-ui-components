// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import { Switch } from "./switch.js"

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

describe("Switch", () => {
  it("shows its label, and a click on the label turns the switch on", () => {
    const root = render(<Switch label="Send text reminders" />)
    const control = root.querySelector('[role="switch"]')!
    expect(control.getAttribute("aria-checked")).toBe("false")
    click(textNode(root, "Send text reminders")!)
    expect(control.getAttribute("aria-checked")).toBe("true")
  })

  it("puts the label after the switch unless the label position says before", () => {
    const after = render(<Switch label="Send text reminders" />).querySelector("label")!
    expect(after.lastElementChild?.textContent).toBe("Send text reminders")
    container.remove()
    const before = render(<Switch label="Send text reminders" labelPosition="before" />).querySelector("label")!
    expect(before.firstElementChild?.textContent).toBe("Send text reminders")
  })

  it("names the switch for screen readers without visible text when the label is hidden", () => {
    const root = render(<Switch label="Text reminders for Ethan Park" hideLabel />)
    expect(root.querySelector('[role="switch"]')!.getAttribute("aria-label")).toBe("Text reminders for Ethan Park")
    expect(textNode(root, "Text reminders for Ethan Park")).toBeUndefined()
  })

  it("keeps classes off the switch when the label is hidden, so that a switch that is on keeps its color", () => {
    const root = render(<Switch label="Text reminders for Ethan Park" hideLabel className="bg-red-500" />)
    const control = root.querySelector('[role="switch"]')!
    expect(control.classList.contains("bg-red-500")).toBe(false)
    expect(control.parentElement!.classList.contains("bg-red-500")).toBe(true)
  })

  it("requires a label", () => {
    // @ts-expect-error every switch has a label
    expect(() => render(<Switch />)).not.toThrow()
  })
})
