// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, describe, expect, it, vi } from "vitest"

import type { Side } from "../lib/side.js"
import { Button } from "./button.js"
import { Sheet, SheetClose } from "./sheet.js"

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
}

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

function sheet() {
  return document.querySelector('[role="dialog"]')
}

function accessibleName(element: Element | null) {
  const id = element?.getAttribute("aria-labelledby")
  return id ? document.getElementById(id)?.textContent : undefined
}

function isClosed() {
  return sheet()?.hasAttribute("data-closed") ?? true
}

function button(name: string) {
  const match = [...document.querySelectorAll("button")].find(
    (element) => element.textContent === name
  )
  if (!match) throw new Error(`No button named ${name}`)
  return match
}

async function click(element: Element) {
  await act(async () => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true }))
  })
}

function FilterSheet(props: { side?: Side }) {
  return (
    <Sheet
      trigger={<Button variant="outline">Filters</Button>}
      title="Filter students"
      description="Show only the students who match."
      footer={<SheetClose render={<Button>Show results</Button>} />}
      side={props.side}
    >
      <p>Filter fields</p>
    </Sheet>
  )
}

describe("Sheet", () => {
  it("opens from its trigger, with the title as the sheet's name", async () => {
    render(<FilterSheet />)
    expect(sheet()).toBeNull()

    await click(button("Filters"))

    expect(accessibleName(sheet())).toBe("Filter students")
    expect(sheet()?.textContent).toContain("Show only the students who match.")
    expect(sheet()?.textContent).toContain("Filter fields")
  })

  it("always shows a close button that closes it", async () => {
    render(<FilterSheet />)
    await click(button("Filters"))

    await click(button("Close"))

    expect(isClosed()).toBe(true)
  })

  it("closes from a footer button that uses SheetClose", async () => {
    render(<FilterSheet />)
    await click(button("Filters"))

    await click(button("Show results"))

    expect(isClosed()).toBe(true)
  })

  it("opens from the right by default, or from the side that it names", async () => {
    render(<FilterSheet />)
    await click(button("Filters"))
    expect(sheet()?.getAttribute("data-side")).toBe("right")
    act(() => root.unmount())
    container.remove()

    render(<FilterSheet side="left" />)
    await click(button("Filters"))
    expect(sheet()?.getAttribute("data-side")).toBe("left")
  })

  it("opens from code when it has no trigger", async () => {
    const onOpenChange = vi.fn()
    render(
      <Sheet open onOpenChange={onOpenChange} title="Student details">
        <p>Details</p>
      </Sheet>
    )
    expect(accessibleName(sheet())).toBe("Student details")

    await click(button("Close"))

    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
  })

  it("requires a title and keeps the close button", () => {
    const trigger = <Button>Filters</Button>
    // @ts-expect-error every sheet has a title
    const noTitle = <Sheet trigger={trigger}>x</Sheet>
    // @ts-expect-error the close button always shows
    const noClose = <Sheet trigger={trigger} title="x" showCloseButton={false}>x</Sheet>
    expect([noTitle, noClose]).toHaveLength(2)
  })

  it("requires either a trigger or an open state that the app controls", () => {
    // @ts-expect-error a trigger or an open state opens the sheet
    const neither = <Sheet title="x">x</Sheet>
    // @ts-expect-error an open state needs its change handler
    const noHandler = <Sheet title="x" open>x</Sheet>
    // @ts-expect-error a trigger and an open state cannot both open it
    const both = <Sheet title="x" trigger={<Button>x</Button>} open onOpenChange={() => {}}>x</Sheet>
    expect([neither, noHandler, both]).toHaveLength(3)
  })
})
