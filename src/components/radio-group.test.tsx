// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import { RadioGroup, RadioGroupItem } from "./radio-group.js"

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

describe("RadioGroup", () => {
  it("names the group with its label", () => {
    const root = render(
      <RadioGroup label="Remind students">
        <RadioGroupItem value="daily" label="Every day" />
      </RadioGroup>
    )
    const group = root.querySelector('[role="radiogroup"]')!
    const name = document.getElementById(group.getAttribute("aria-labelledby") ?? "")
    expect(name?.textContent).toBe("Remind students")
  })

  it("shows each option's label, and a click on the label picks the option", () => {
    const root = render(
      <RadioGroup label="Remind students" defaultValue="daily">
        <RadioGroupItem value="daily" label="Every day" />
        <RadioGroupItem value="weekly" label="Once a week" />
      </RadioGroup>
    )
    click(textNode(root, "Once a week")!)
    const checked = root.querySelector('[role="radio"][aria-checked="true"]')!
    expect(checked.closest("label")?.textContent).toBe("Once a week")
  })

  it("requires a label on the group and on each option", () => {
    expect(() =>
      render(
        // @ts-expect-error every radio group has a label
        <RadioGroup>
          {/* @ts-expect-error every option has a label */}
          <RadioGroupItem value="daily" />
        </RadioGroup>
      )
    ).not.toThrow()
  })
})
