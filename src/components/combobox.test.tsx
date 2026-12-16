// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import * as pkg from "../index.js"
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react"
import { Combobox } from "./combobox.js"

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

const counselors = [
  { value: "priya", label: "Priya Natarajan", description: "priya.natarajan@fernhollow.edu" },
  { value: "marcus", label: "Marcus Ellery" },
]

const counselorGroups = [
  { label: "First-year", items: [counselors[0]!] },
  { label: "Transfer", items: [counselors[1]!, { value: "jo", label: "Jo Kim" }] },
]

function CounselorCombobox(props: {
  hideLabel?: boolean
  defaultOpen?: boolean
  defaultInputValue?: string
  defaultValue?: string | null
  emptyText?: string
}) {
  return <Combobox label="Counselor" items={counselors} placeholder="Assign a counselor" showClear {...props} />
}

function optionTexts() {
  return [...document.querySelectorAll('[role="option"]')].map((option) => option.textContent)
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

  it("builds an option in the list for each option, with its second line", () => {
    render(<CounselorCombobox defaultOpen />)
    expect(optionTexts()).toEqual(["Priya Natarajanpriya.natarajan@fernhollow.edu", "Marcus Ellery"])
  })

  it("shows the selected option's label in the field, from the option's value", () => {
    const root = render(<CounselorCombobox defaultValue="marcus" />)
    expect(root.querySelector("input")!.value).toBe("Marcus Ellery")
  })

  it("filters the options by their labels", () => {
    render(<CounselorCombobox defaultOpen defaultInputValue="Marc" />)
    expect(optionTexts()).toEqual(["Marcus Ellery"])
  })

  it("shows each group under its heading, with a line between groups", () => {
    render(<Combobox label="Counselor" items={counselorGroups} defaultOpen />)
    const headings = [...document.querySelectorAll('[data-slot="combobox-label"]')].map((heading) => heading.textContent)
    expect(headings).toEqual(["First-year", "Transfer"])
    expect(document.querySelectorAll('[data-slot="combobox-separator"]')).toHaveLength(1)
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(3)
  })

  it("shows each selected option as a chip with multiple, and names each chip's remove button", () => {
    const root = render(<Combobox label="Counselors" items={counselors} multiple defaultValue={["priya", "marcus"]} />)
    const names = [...root.querySelectorAll('[data-slot="combobox-chip-remove"]')].map((button) =>
      button.getAttribute("aria-label")
    )
    expect(names).toEqual(["Remove Priya Natarajan", "Remove Marcus Ellery"])
  })

  it("keeps the focus ring off the text field inside the chips, so that only the field around the chips shows it", () => {
    const root = render(<Combobox label="Counselors" items={counselors} multiple />)
    expect(root.querySelector('[data-slot="combobox-chip-input"]')!.className).toContain("shadow-none")
  })

  it("wraps a long second line inside its option, so that no part of it hides under the check mark", () => {
    render(<CounselorCombobox defaultOpen />)
    const secondLine = [...document.querySelectorAll('[role="option"] span')].find(
      (span) => span.textContent === "priya.natarajan@fernhollow.edu"
    )!
    expect(secondLine.className).toContain("wrap-anywhere")
  })

  it("draws the open button's chevron as the same small bold caret as the select", () => {
    const root = render(<CounselorCombobox />)
    const caret = boldIcon(<CaretDownIcon weight="bold" />)
    const icon = [...root.querySelectorAll("svg")].find((svg) => svg.querySelector("path")?.getAttribute("d") === caret)
    expect(icon?.getAttribute("class")).toContain("size-3")
  })

  it("draws the check mark on the selected option at the caret's size and weight", () => {
    render(<CounselorCombobox defaultOpen defaultValue="marcus" />)
    const check = document.querySelector('[role="option"][aria-selected="true"] svg')!
    expect(check.getAttribute("class")).toContain("size-3")
    expect(check.querySelector("path")!.getAttribute("d")).toBe(boldIcon(<CheckIcon weight="bold" />))
  })

  it("gives the app the option's value when the user picks it", () => {
    const picked: unknown[] = []
    render(<Combobox label="Counselor" items={counselors} defaultOpen onValueChange={(value) => picked.push(value)} />)
    const marcus = [...document.querySelectorAll('[role="option"]')].find((option) => option.textContent === "Marcus Ellery")!
    act(() => {
      marcus.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    })
    expect(picked).toEqual(["marcus"])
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
    const root = render(<CounselorCombobox defaultValue="priya" />)
    expect(root.querySelector('[data-slot="combobox-clear"]')?.getAttribute("aria-label")).toBe("Clear")
  })

  it("requires a label", () => {
    // @ts-expect-error every combobox has a label
    const element = <Combobox items={counselors} />
    expect(element).toBeTruthy()
  })

  it("requires items", () => {
    // @ts-expect-error every combobox has items, so the list knows when nothing matches
    const element = <Combobox label="Counselor" />
    expect(element).toBeTruthy()
  })

  it("takes its options as value and label pairs, not as plain text", () => {
    // @ts-expect-error each option has a value and a label
    const element = <Combobox label="Counselor" items={["Priya Natarajan"]} />
    expect(element).toBeTruthy()
  })

  it("keeps its parts inside the package, so that the agent cannot put a combobox together by hand", () => {
    for (const part of [
      "ComboboxValue",
      "ComboboxInput",
      "ComboboxContent",
      "ComboboxList",
      "ComboboxItem",
      "ComboboxGroup",
      "ComboboxLabel",
      "ComboboxCollection",
      "ComboboxSeparator",
      "ComboboxChips",
      "ComboboxChip",
      "ComboboxChipsInput",
      "useComboboxAnchor",
      "ComboboxTrigger",
      "ComboboxEmpty",
    ]) {
      expect(pkg).not.toHaveProperty(part)
    }
  })
})

function emptyText() {
  return document.querySelector('[data-slot="combobox-empty"]')?.textContent?.replace("\u2060", "") ?? null
}


function boldIcon(icon: ReactElement) {
  const host = document.createElement("div")
  const created = createRoot(host)
  act(() => created.render(icon))
  const d = host.querySelector("path")!.getAttribute("d")
  act(() => created.unmount())
  return d
}
