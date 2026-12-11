// @vitest-environment jsdom

import { TrashIcon } from "@phosphor-icons/react"
import { act, type ReactElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AlertDialog } from "./alert-dialog.js"
import { Button } from "./button.js"
import { Dialog } from "./dialog.js"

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
  return document.querySelector('[role="alertdialog"]')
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

function DeleteListDialog(props: { onConfirm: () => void | Promise<void> }) {
  return (
    <AlertDialog
      trigger={<Button variant="destructive">Delete list</Button>}
      title="Delete this list?"
      description="The 214 students stay in the app."
      confirmLabel="Delete"
      variant="destructive"
      icon={TrashIcon}
      onConfirm={props.onConfirm}
    />
  )
}

describe("AlertDialog", () => {
  it("opens from its trigger with the title, description and both buttons", async () => {
    render(<DeleteListDialog onConfirm={() => {}} />)
    expect(dialog()).toBeNull()

    await click(button("Delete list"))

    expect(dialog()?.textContent).toContain("Delete this list?")
    expect(dialog()?.textContent).toContain("The 214 students stay in the app.")
    expect(button("Cancel")).toBeDefined()
    expect(button("Delete")).toBeDefined()
  })

  it("runs the confirm action and closes", async () => {
    const onConfirm = vi.fn()
    render(<DeleteListDialog onConfirm={onConfirm} />)
    await click(button("Delete list"))

    await click(button("Delete"))

    expect(onConfirm).toHaveBeenCalledOnce()
    expect(dialog()?.hasAttribute("data-closed") ?? true).toBe(true)
  })

  it("waits for an action that returns a promise, and stays open and reports the error if it fails", async () => {
    let fail: (error: Error) => void = () => {}
    const onConfirm = () =>
      new Promise<void>((_, reject) => {
        fail = reject
      })
    render(<DeleteListDialog onConfirm={onConfirm} />)
    await click(button("Delete list"))

    await click(button("Delete"))
    expect(button("Delete").disabled).toBe(true)
    expect(button("Cancel").disabled).toBe(true)

    const reported = new Promise((resolve) => process.once("unhandledRejection", resolve))
    await act(async () => {
      fail(new Error("Network error"))
    })
    expect(await reported).toEqual(new Error("Network error"))

    expect(dialog()?.hasAttribute("data-open")).toBe(true)
    expect(button("Delete").disabled).toBe(false)
  })

  it("opens from code when it has no trigger", async () => {
    const onOpenChange = vi.fn()
    render(
      <AlertDialog
        open
        onOpenChange={onOpenChange}
        title="Leave without saving?"
        description="Your changes to this list are lost."
        confirmLabel="Leave"
        onConfirm={() => {}}
      />
    )
    expect(dialog()?.textContent).toContain("Leave without saving?")

    await click(button("Leave"))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("requires a title, a description, a confirm label and a confirm action", () => {
    const trigger = <Button>Delete list</Button>
    // @ts-expect-error every alert dialog has a title
    const noTitle = <AlertDialog trigger={trigger} description="x" confirmLabel="x" onConfirm={() => {}} />
    // @ts-expect-error every alert dialog has a description
    const noDescription = <AlertDialog trigger={trigger} title="x" confirmLabel="x" onConfirm={() => {}} />
    // @ts-expect-error every alert dialog has a confirm label
    const noLabel = <AlertDialog trigger={trigger} title="x" description="x" onConfirm={() => {}} />
    // @ts-expect-error every alert dialog has a confirm action
    const noAction = <AlertDialog trigger={trigger} title="x" description="x" confirmLabel="x" />
    expect([noTitle, noDescription, noLabel, noAction]).toHaveLength(4)
  })

  it("requires either a trigger or an open state that the app controls", () => {
    const content = { title: "x", description: "x", confirmLabel: "x", onConfirm: () => {} }
    // @ts-expect-error a trigger or an open state opens the alert dialog
    const neither = <AlertDialog {...content} />
    // @ts-expect-error an open state needs its change handler
    const noHandler = <AlertDialog {...content} open />
    // @ts-expect-error a trigger and an open state cannot both open it
    const both = <AlertDialog {...content} trigger={<Button>x</Button>} open onOpenChange={() => {}} />
    expect([neither, noHandler, both]).toHaveLength(3)
  })
  it("shows its scrim when it opens from inside another dialog, such as a side drawer", () => {
    render(
      <Dialog open onOpenChange={() => {}} title="Student details">
        <AlertDialog
          open
          onOpenChange={() => {}}
          title="Remove this counselor?"
          description="Their 38 students go back to the unassigned list."
          confirmLabel="Remove"
          variant="destructive"
          icon={TrashIcon}
          onConfirm={() => {}}
        />
      </Dialog>
    )
    expect(document.querySelectorAll('[data-slot="alert-dialog-overlay"]')).toHaveLength(1)
  })

})
