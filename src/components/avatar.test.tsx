// @vitest-environment jsdom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, describe, expect, it } from "vitest"
import { Avatar, AvatarFallback, AvatarImage } from "./avatar.js"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | undefined
let container: HTMLDivElement | undefined

afterEach(() => {
  act(() => root?.unmount())
  container?.remove()
  root = undefined
  container = undefined
})

function render(ui: React.ReactElement) {
  container = document.createElement("div")
  document.body.append(container)
  root = createRoot(container)
  act(() => root!.render(ui))
  return container.querySelector<HTMLElement>("[data-slot=avatar-fallback]")
}

describe("AvatarFallback", () => {
  it("hides the initials while the picture loads", () => {
    const fallback = render(
      <Avatar>
        <AvatarImage src="https://example.com/maya.png" alt="" />
        <AvatarFallback>MR</AvatarFallback>
      </Avatar>
    )
    expect(fallback).not.toBeNull()
    expect(fallback!.className).toContain("text-transparent")
  })

})
