// @vitest-environment jsdom

import { act, type ReactElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"

import { Button } from "./button.js"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu.js"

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

describe("DropdownMenu", () => {
  it("fits its menu to the widest item, at least as wide as its button and inside the space on screen, so that each item stays on one line", () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger render={<Button variant="outline">Region</Button>} />
        <DropdownMenuContent>
          <DropdownMenuItem>Northeast (1)</DropdownMenuItem>
          <DropdownMenuItem>International (1)</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    const menu = document.querySelector('[data-slot="dropdown-menu-content"]')!
    expect(menu.className).toMatch(/(^|\s)w-max(\s|$)/)
    expect(menu.className).toMatch(/(^|\s)min-w-\(--anchor-width\)(\s|$)/)
    expect(menu.className).toMatch(/(^|\s)max-w-\[min\([^\s]*var\(--available-width\)\)\](\s|$)/)
  })
})
