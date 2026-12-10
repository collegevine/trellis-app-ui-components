// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import * as combobox from "./combobox.js"
import * as pkg from "../index.js"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "./combobox.js"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

function render(element: ReactElement) {
  container = document.createElement("div")
  document.body.append(container)
  root = createRoot(container)
  act(() => root.render(element))
  return container
}

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

function labelFor(input: Element) {
  const ids = input.getAttribute("aria-labelledby")?.split(" ") ?? []
  const byId = ids.map((id) => document.getElementById(id)).find(Boolean)
  return byId ?? document.querySelector(`label[for="${input.id}"]`)
}

const counselors = ["Priya Natarajan", "Marcus Ellery"]

function CounselorCombobox({
  emptyText,
  ...props
}: {
  hideLabel?: boolean
  defaultOpen?: boolean
  defaultInputValue?: string
  defaultValue?: string
  emptyText?: string
}) {
  return (
    <Combobox label="Counselor" items={counselors} {...props}>
      <ComboboxInput placeholder="Assign a counselor" showClear />
      <ComboboxContent emptyText={emptyText}>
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

  it("requires items", () => {
    // @ts-expect-error every combobox has items, so the list knows when nothing matches
    expect(() => render(<Combobox label="Counselor" />)).not.toThrow()
  })

  it("shows a default message when no option matches", () => {
    render(<CounselorCombobox defaultOpen defaultInputValue="Zed" />)
    expect(emptyText()).toBe("No results.")
  })

  it("shows a custom message when no option matches", () => {
    render(<CounselorCombobox defaultOpen defaultInputValue="Zed" emptyText="No counselor found." />)
    expect(emptyText()).toBe("No counselor found.")
  })

  it("shows no message when an option matches", () => {
    render(<CounselorCombobox defaultOpen defaultInputValue="Priya" />)
    expect(emptyText()).toBe("")
  })

  it("names the clear button", () => {
    const root = render(<CounselorCombobox defaultValue="Priya Natarajan" />)
    expect(root.querySelector('[data-slot="combobox-clear"]')?.getAttribute("aria-label")).toBe("Clear")
  })

  it("names each chip's remove button after the chip", () => {
    const root = render(
      <Combobox label="Counselors" items={counselors} multiple defaultValue={counselors}>
        <ComboboxChips>
          <ComboboxValue>
            {(names: string[]) =>
              names.map((name) => <ComboboxChip key={name}>{name}</ComboboxChip>)
            }
          </ComboboxValue>
          <ComboboxChipsInput />
        </ComboboxChips>
      </Combobox>
    )
    const names = [...root.querySelectorAll('[data-slot="combobox-chip-remove"]')].map((button) =>
      button.getAttribute("aria-label")
    )
    expect(names).toEqual(["Remove Priya Natarajan", "Remove Marcus Ellery"])
  })

  it("keeps the parts that it renders itself internal", () => {
    for (const part of ["ComboboxTrigger", "ComboboxEmpty"]) {
      expect(combobox).not.toHaveProperty(part)
      expect(pkg).not.toHaveProperty(part)
    }
  })
})

function emptyText() {
  return document.querySelector('[data-slot="combobox-empty"]')?.textContent?.replace("\u2060", "") ?? null
}
