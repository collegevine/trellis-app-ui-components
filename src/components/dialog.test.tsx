// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Button } from "./button.js"
import { Dialog, DialogClose } from "./dialog.js"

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

function dialog() {
  return document.querySelector('[role="dialog"]')
}

function accessibleName(element: Element | null) {
  const id = element?.getAttribute("aria-labelledby")
  return id ? document.getElementById(id)?.textContent : undefined
}

function isClosed() {
  return dialog()?.hasAttribute("data-closed") ?? true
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

function AddNoteDialog() {
  return (
    <Dialog
      trigger={<Button>Add note</Button>}
      title="Add a note"
      description="The note shows on the student's record."
      footer={
        <>
          <DialogClose render={<Button variant="outline">Cancel</Button>} />
          <Button>Save note</Button>
        </>
      }
    >
      <p>Note body</p>
    </Dialog>
  )
}

describe("Dialog", () => {
  it("opens from its trigger, with the title as the dialog's name", async () => {
    render(<AddNoteDialog />)
    expect(dialog()).toBeNull()

    await click(button("Add note"))

    expect(accessibleName(dialog())).toBe("Add a note")
    expect(dialog()?.textContent).toContain("The note shows on the student's record.")
    expect(dialog()?.textContent).toContain("Note body")
    expect(button("Save note")).toBeDefined()
  })

  it("always shows a close button that closes it", async () => {
    render(<AddNoteDialog />)
    await click(button("Add note"))

    await click(button("Close"))

    expect(isClosed()).toBe(true)
  })

  it("closes from a footer button that uses DialogClose", async () => {
    render(<AddNoteDialog />)
    await click(button("Add note"))

    await click(button("Cancel"))

    expect(isClosed()).toBe(true)
  })

  it("opens from code when it has no trigger", async () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange} title="Edit the list name">
        <p>Form</p>
      </Dialog>
    )
    expect(accessibleName(dialog())).toBe("Edit the list name")

    await click(button("Close"))

    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
  })

  it("requires a title and keeps the close button", () => {
    const trigger = <Button>Add note</Button>
    // @ts-expect-error every dialog has a title
    const noTitle = <Dialog trigger={trigger}>x</Dialog>
    // @ts-expect-error the close button always shows
    const noClose = <Dialog trigger={trigger} title="x" showCloseButton={false}>x</Dialog>
    expect([noTitle, noClose]).toHaveLength(2)
  })

  it("requires either a trigger or an open state that the app controls", () => {
    // @ts-expect-error a trigger or an open state opens the dialog
    const neither = <Dialog title="x">x</Dialog>
    // @ts-expect-error an open state needs its change handler
    const noHandler = <Dialog title="x" open>x</Dialog>
    // @ts-expect-error a trigger and an open state cannot both open it
    const both = <Dialog title="x" trigger={<Button>x</Button>} open onOpenChange={() => {}}>x</Dialog>
    expect([neither, noHandler, both]).toHaveLength(3)
  })
  it("shows its scrim when it opens from inside another dialog, such as a side drawer", () => {
    render(
      <Dialog open onOpenChange={() => {}} title="Student details">
        <Dialog open onOpenChange={() => {}} title="Add a note">
          <p>Note body</p>
        </Dialog>
      </Dialog>
    )
    expect(document.querySelectorAll('[data-slot="dialog-overlay"]')).toHaveLength(2)
  })

})
