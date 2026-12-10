// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import * as pkg from "../index.js"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select.js"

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
  const ids = element.getAttribute("aria-labelledby")?.split(" ") ?? []
  return ids.map((id) => document.getElementById(id)?.textContent).join(" ")
}

const terms = [
  { value: "fall-2027", label: "Fall 2027" },
  { value: "spring-2028", label: "Spring 2028" },
]

function TermSelect(props: { hideLabel?: boolean }) {
  return (
    <Select label="Term" items={terms} defaultValue="fall-2027" {...props}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {terms.map((term) => (
          <SelectItem key={term.value} value={term.value}>
            {term.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

describe("Select", () => {
  it("names its button with its label", () => {
    const root = render(<TermSelect />)
    expect(accessibleName(root.querySelector('[data-slot="select-trigger"]')!)).toBe("Term")
  })

  it("keeps the name for screen readers when the label is hidden", () => {
    const root = render(<TermSelect hideLabel />)
    const trigger = root.querySelector('[data-slot="select-trigger"]')!
    expect(accessibleName(trigger)).toBe("Term")
    expect(document.getElementById(trigger.getAttribute("aria-labelledby")!)?.className).toContain("sr-only")
  })

  it("requires a label", () => {
    // @ts-expect-error every select has a label
    expect(() => render(<Select items={terms} />)).not.toThrow()
  })

  it("requires items", () => {
    // @ts-expect-error every select has items, so the button shows the label and not the value
    expect(() => render(<Select label="Term" />)).not.toThrow()
  })

  it("takes its options only as a list, not as a map from value to label", () => {
    expect(() =>
      render(
        // @ts-expect-error the options are a list of value and label pairs
        <Select label="Term" items={{ "fall-2027": "Fall 2027" }}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
        </Select>
      )
    ).not.toThrow()
  })

  it("keeps the scroll arrows inside the list, so that the agent cannot add a second pair", () => {
    for (const part of ["SelectScrollUpButton", "SelectScrollDownButton"]) {
      expect(pkg).not.toHaveProperty(part)
    }
  })
})
