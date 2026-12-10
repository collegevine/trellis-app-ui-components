// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "./combobox.js"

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

function labelFor(input: Element) {
  const ids = input.getAttribute("aria-labelledby")?.split(" ") ?? []
  const byId = ids.map((id) => document.getElementById(id)).find(Boolean)
  return byId ?? document.querySelector(`label[for="${input.id}"]`)
}

const counselors = ["Priya Natarajan", "Marcus Ellery"]

function CounselorCombobox(props: { hideLabel?: boolean }) {
  return (
    <Combobox label="Counselor" items={counselors} {...props}>
      <ComboboxInput placeholder="Assign a counselor" />
      <ComboboxContent>
        <ComboboxList>
          {(name: string) => (
            <ComboboxItem key={name} value={name}>
              {name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

describe("Combobox", () => {
  it("names its text field with its label", () => {
    const root = render(<CounselorCombobox />)
    expect(labelFor(root.querySelector("input")!)?.textContent).toBe("Counselor")
  })

  it("keeps the name for screen readers when the label is hidden", () => {
    const root = render(<CounselorCombobox hideLabel />)
    const label = labelFor(root.querySelector("input")!)
    expect(label?.textContent).toBe("Counselor")
    expect(label?.className).toContain("sr-only")
  })

  it("requires a label", () => {
    // @ts-expect-error every combobox has a label
    expect(() => render(<Combobox items={counselors} />)).not.toThrow()
  })
})
