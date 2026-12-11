// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import * as pkg from "../index.js"
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react"
import { Select } from "./select.js"

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement | undefined
let root: Root | undefined

function render(element: ReactElement) {
  const host = document.createElement("div")
  document.body.append(host)
  const created = createRoot(host)
  act(() => created.render(element))
  container = host
  root = created
  return host
}

afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = undefined
  container = undefined
})

function accessibleName(element: Element) {
  const ids = element.getAttribute("aria-labelledby")?.split(" ") ?? []
  return ids.map((id) => document.getElementById(id)?.textContent).join(" ")
}

const terms = [
  { value: "fall-2027", label: "Fall 2027" },
  { value: "spring-2028", label: "Spring 2028" },
]

const termGroups = [
  { label: "2027", items: [{ value: "fall-2027", label: "Fall 2027" }] },
  { label: "2028", items: [{ value: "spring-2028", label: "Spring 2028" }, { value: "fall-2028", label: "Fall 2028" }] },
]

function TermSelect(props: { hideLabel?: boolean; defaultOpen?: boolean }) {
  return <Select label="Term" items={terms} defaultValue="fall-2027" {...props} />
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

  it("shows the selected option's label in its button", () => {
    const root = render(<TermSelect />)
    expect(root.querySelector('[data-slot="select-value"]')!.textContent).toBe("Fall 2027")
  })

  it("builds an option in the list for each option", () => {
    render(<Select label="Term" items={terms} defaultOpen />)
    const options = [...document.querySelectorAll('[role="option"]')].map((option) => option.textContent)
    expect(options).toEqual(["Fall 2027", "Spring 2028"])
  })

  it("shows each group under its heading, with a line between groups", () => {
    render(<Select label="Term" items={termGroups} defaultOpen />)
    const headings = [...document.querySelectorAll('[data-slot="select-label"]')].map((heading) => heading.textContent)
    expect(headings).toEqual(["2027", "2028"])
    expect(document.querySelectorAll('[data-slot="select-separator"]')).toHaveLength(1)
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(3)
  })

  it("requires a label", () => {
    // @ts-expect-error every select has a label
    const element = <Select items={terms} />
    expect(element).toBeTruthy()
  })

  it("requires items", () => {
    // @ts-expect-error every select has items, so the button shows the label and not the value
    const element = <Select label="Term" />
    expect(element).toBeTruthy()
  })

  it("takes its options only as a list, not as a map from value to label", () => {
    // @ts-expect-error the options are a list of value and label pairs
    const element = <Select label="Term" items={{ "fall-2027": "Fall 2027" }} />
    expect(element).toBeTruthy()
  })

  it("sizes its button to the widest option, so that the button keeps its width when the selection changes", () => {
    const root = render(<Select label="Term" items={termGroups} placeholder="Pick a term" defaultValue="fall-2027" />)
    const sizers = [...root.querySelectorAll('[data-slot="select-trigger"] [data-slot="select-width"]')]
    expect(sizers.every((sizer) => sizer.getAttribute("aria-hidden") === "true" && sizer.className.includes("invisible"))).toBe(true)
    expect(sizers.map((sizer) => sizer.textContent).filter(Boolean)).toEqual(["Pick a term", "Fall 2027", "Spring 2028", "Fall 2028"])
    expect(root.querySelector('[data-slot="select-value"]')!.className).toMatch(/(^|\s)w-0(\s|$)/)
  })

  it("fits its list to the widest option, at least as wide as its button, so that each option stays on one line", () => {
    render(<TermSelect defaultOpen />)
    const list = document.querySelector('[data-slot="select-content"]')!
    expect(list.className).toMatch(/(^|\s)w-max(\s|$)/)
    expect(list.className).toMatch(/(^|\s)min-w-\(--anchor-width\)(\s|$)/)
  })

  it("keeps its list inside the space on screen, so that a long option does not run off a narrow phone", () => {
    render(<TermSelect defaultOpen />)
    const list = document.querySelector('[data-slot="select-content"]')!
    expect(list.className).toMatch(/(^|\s)max-w-\[min\([^\s]*var\(--available-width\)\)\](\s|$)/)
  })

  it("lets the user pick only one option", () => {
    // @ts-expect-error a select picks one option; several picks use the combobox
    render(<Select label="Terms" items={terms} multiple defaultValue={["fall-2027"]} defaultOpen />)
    expect(document.querySelector('[role="listbox"]')!.getAttribute("aria-multiselectable")).not.toBe("true")
  })

  it("keeps its parts inside the package, so that the agent cannot put a select together by hand", () => {
    for (const part of [
      "SelectTrigger",
      "SelectValue",
      "SelectContent",
      "SelectItem",
      "SelectGroup",
      "SelectLabel",
      "SelectSeparator",
      "SelectScrollUpButton",
      "SelectScrollDownButton",
    ]) {
      expect(pkg).not.toHaveProperty(part)
    }
  })

  it("stretches its button to the select's width, so that a width on the select sizes the button", () => {
    const root = render(<TermSelect />)
    expect(root.querySelector('[data-slot="select-trigger"]')!.className).toContain("w-full")
  })

  it("draws its chevron as a small bold caret, to match shadcn/ui's chevron", () => {
    const root = render(<TermSelect />)
    const icon = root.querySelector('[data-slot="select-trigger"] svg')!
    expect(icon.getAttribute("class")).toContain("size-3")
    expect(icon.querySelector("path")!.getAttribute("d")).toBe(bold)
  })

  it("draws the check mark on the selected option at the chevron's size and weight", () => {
    render(<TermSelect defaultOpen />)
    const check = document.querySelector('[role="option"][aria-selected="true"] svg')!
    expect(check.getAttribute("class")).toContain("size-3")
    expect(check.querySelector("path")!.getAttribute("d")).toBe(boldCheck)
  })
})

const bold = (() => {
  const host = document.createElement("div")
  act(() => createRoot(host).render(<CaretDownIcon weight="bold" />))
  return host.querySelector("path")!.getAttribute("d")
})()

const boldCheck = (() => {
  const host = document.createElement("div")
  act(() => createRoot(host).render(<CheckIcon weight="bold" />))
  return host.querySelector("path")!.getAttribute("d")
})()
