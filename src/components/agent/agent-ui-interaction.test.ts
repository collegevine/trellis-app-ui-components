// @vitest-environment jsdom

import { act, createElement, StrictMode } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { AgentChat, AgentComposer, AgentInputCard } from "./agent-ui.js"
import type { AgentChatProps } from "./agent-ui.js"
import type { AgentConversationEntry, AgentInputRequest } from "@collegevine/trellis-app-sdk"

let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  container = document.createElement("div")
  document.body.append(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

function button(text: string): HTMLButtonElement {
  const match = [...container.querySelectorAll("button")].find(element => element.textContent === text)
  if (!match) throw new Error(`Expected button "${text}"`)
  return match
}

async function pickFiles(files: File[]) {
  const input = container.querySelector('input[type="file"]')
  if (!input) throw new Error("Expected a file picker")
  Object.defineProperty(input, "files", { configurable: true, value: files })
  await act(async () => { input.dispatchEvent(new Event("change", { bubbles: true })) })
}

function uploadFile(file: File) {
  return Promise.resolve({ id: file.name, name: file.name, content_type: file.type, size_bytes: file.size })
}

describe("agent chat interactions", () => {
  it.each([
    { confirmation: false, expected: "approved" },
    { confirmation: true, expected: "confirmed" }
  ] as const)("uses the $expected decision with confirmation=$confirmation", async ({ confirmation, expected }) => {
    const onRespond = vi.fn()
    const request: AgentInputRequest = {
      id: "approval", kind: "tool_approval", status: "pending",
      tool_approval: { tool_name: "Write", arguments: { path: "report.txt" }, confirmation_required: confirmation }
    }
    act(() => root.render(createElement(AgentInputCard, { request, onRespond })))
    const details = container.querySelector("details")
    expect(details?.open).toBe(!confirmation)
    expect(details?.querySelector("pre")?.textContent).toContain("report.txt")
    if (confirmation) {
      act(() => button("Review approval").click())
      expect(onRespond).not.toHaveBeenCalled()
      expect(details?.open).toBe(true)
    }
    await act(async () => button(confirmation ? "Confirm tool call" : "Approve tool call").click())
    expect(onRespond).toHaveBeenCalledExactlyOnceWith({ outcome: expected })
  })

  it("keeps Close unavailable until a failed turn’s pending request has a decision", async () => {
    const onClose = vi.fn()
    const entry: AgentConversationEntry = {
      id: "source", accepted_at: "2026-12-14T12:00:00Z",
      event: { id: "message", kind: "app-request", text: "Draft a report." },
      output: { status: "failed", input_requests: [{ id: "approval", kind: "tool_approval", status: "pending" }] }
    }
    const chat = { agent: { name: "Assistant" }, onSend: vi.fn(), onClose, entries: [entry] }
    act(() => root.render(createElement(AgentChat, chat)))
    const close = button("Close chat")
    expect(close.disabled).toBe(true)
    expect(document.getElementById(close.getAttribute("aria-describedby")!)?.textContent).toContain("Resolve pending")
    act(() => close.click())
    expect(onClose).not.toHaveBeenCalled()

    for (const status of ["queued", "dispatching", "ambiguous"] as const) {
      act(() => root.render(createElement(AgentChat, {
        ...chat, inputRequests: [{ executionId: entry.id, request: {
          id: "approval", kind: "tool_approval", status: "resolved",
          tool_approval: { tool_name: "Write", arguments: {} },
          tool_effect: { id: "effect", status }, response: { outcome: "approved" }
        } }]
      })))
      expect(button("Close chat").disabled).toBe(false)
      expect(container.textContent).not.toContain("Resolve pending")
    }
    await act(async () => button("Close chat").click())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("uses a newer continuation to settle an off-page request and let the user close", async () => {
    const chat: AgentChatProps = {
      agent: { name: "Assistant" }, entries: [], onSend: vi.fn(), onRespond: vi.fn(),
      onClose: vi.fn().mockRejectedValue({ status: 409 }),
      inputRequests: [{ executionId: "older", request: {
        id: "question", kind: "question", status: "pending",
        question: { questions: [{ id: "q", text: "Which term?" }] }
      } }]
    }
    act(() => root.render(createElement(AgentChat, chat)))
    expect(button("Close chat").disabled).toBe(true)
    expect(button("Dismiss questions").disabled).toBe(false)

    act(() => root.render(createElement(AgentChat, { ...chat, entries: [{
      id: "newer", accepted_at: "2026-12-14T12:00:00Z",
      event: { id: "reply", kind: "user-input-response", input_request: {
        id: "question", kind: "question", status: "resolved", outcome: "answered"
      } },
      output: { status: "completed" }
    }] })))
    expect(button("Close chat").disabled).toBe(false)
    expect(container.textContent).not.toContain("Dismiss questions")
    await act(async () => button("Close chat").click())
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("Refresh the chat")
  })

  it("distinguishes a conflicting decision from a temporary failure", async () => {
    const onRespond = vi.fn().mockRejectedValueOnce(new Response(null, { status: 409 })).mockRejectedValueOnce(new Error())
    act(() => root.render(createElement(AgentInputCard, { onRespond, request: {
      id: "approval", kind: "tool_approval", status: "pending", tool_approval: { tool_name: "Write", arguments: {} }
    } })))
    await act(async () => button("Deny tool call").click())
    expect(container.querySelector('[role="alert"]')?.textContent).toBe("Refresh the chat to see the current decision.")
    await act(async () => button("Deny tool call").click())
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("Try again")
  })

  it("keeps questions read-only when the host omits onRespond", () => {
    act(() => root.render(createElement(AgentChat, {
      agent: { name: "Assistant" }, entries: [], onSend: vi.fn(),
      inputRequests: [{ executionId: "old", request: {
        id: "question", kind: "question", status: "pending",
        question: { questions: [{ id: "q", text: "Which term?" }] }
      } }]
    })))
    expect(button("Dismiss questions").disabled).toBe(true)
    expect(button("Submit answers").disabled).toBe(true)
  })

  it("keeps new turns and other inputs available after a stale request is removed", async () => {
    const onRespond = vi.fn()
    act(() => root.render(createElement(AgentChat, {
      agent: { name: "Assistant" }, onSend: vi.fn(), onRespond,
      entries: [{
        id: "first", accepted_at: "2026-12-14T12:00:00Z",
        event: { id: "message", kind: "app-request", text: "Original question" },
        output: { status: "completed", input_requests: [{ id: "stale", kind: "question", status: "pending" }] }
      }],
      inputRequests: [{ executionId: "second", request: {
        id: "current", kind: "question", status: "pending",
        question: { questions: [{ id: "q", text: "Which term?" }] }
      } }]
    })))
    expect(container.querySelector<HTMLTextAreaElement>('textarea[placeholder="Ask the agent…"]')?.disabled).toBe(false)
    await act(async () => button("Dismiss questions").click())
    expect(onRespond).toHaveBeenCalledWith("second", "current", { outcome: "dismissed" })
  })

  it("adds a widget prompt to the chat draft and waits for Enter outside IME composition", async () => {
    const onSend = vi.fn()
    const prompt = "Show enrollment trends"
    const render = (withHistory: boolean, closed = false) => act(() => root.render(createElement(AgentChat, {
      agent: { name: "Assistant" }, onSend, closed,
      entries: withHistory ? [{
        id: "turn", accepted_at: "2026-12-14T12:00:00Z",
        event: { id: "event", kind: "app-request", text: "How many enrolled?" },
        output: { status: "completed", widgets: [{
          id: "metric", version: 1, kind: "metric", title: "Enrollment", value: "42",
          actions: [{ label: "Trends", prompt }]
        }] }
      }] : []
    })))
    render(true)
    act(() => button("Trends").click())
    const draft = container.querySelector("textarea")
    expect(draft?.value).toBe(prompt)
    const enter = (isComposing: boolean) => draft?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, isComposing })
    )
    await act(async () => { enter(true) })
    expect(onSend).not.toHaveBeenCalled()
    await act(async () => { enter(false) })
    expect(onSend).toHaveBeenCalledExactlyOnceWith(prompt)
    expect(draft?.value).toBe("")

    render(false)
    render(true)
    expect(draft?.value).toBe("")
    act(() => button("Trends").click())
    expect(draft?.value).toBe(prompt)
    render(true, true)
    render(true)
    expect(container.querySelector("textarea")?.value).toBe("")
  })

  it("applies an initial prompt once in Strict Mode", () => {
    const props = { onSend: vi.fn(), promptSuggestion: { prompt: "Show enrollment trends" } }
    act(() => root.render(createElement(StrictMode, null, createElement(AgentComposer, props))))
    expect(container.querySelector("textarea")?.value).toBe(props.promptSuggestion.prompt)
  })

  it("focuses the draft from the action bar and opens the file picker only on Attach", () => {
    const onSend = vi.fn()
    act(() => root.render(createElement(AgentComposer, { onSend, uploadAttachment: vi.fn() })))
    const actions = container.querySelector<HTMLElement>('[data-slot="input-group-addon"]')
    const file = container.querySelector<HTMLInputElement>('input[type="file"]')
    if (!actions || !file) throw new Error("Expected the composer actions and file picker")
    const open = vi.fn()
    file.addEventListener("click", open)

    act(() => actions.click())
    expect(document.activeElement).toBe(container.querySelector("textarea"))
    expect(open).not.toHaveBeenCalled()
    act(() => button("Attach file").click())
    expect(open).toHaveBeenCalledOnce()
    expect(onSend).not.toHaveBeenCalled()
  })

  it("uses the file extension when the browser omits the type or reports a generic type", async () => {
    const uploadAttachment = vi.fn(uploadFile)
    act(() => root.render(createElement(AgentComposer, { onSend: vi.fn(), uploadAttachment })))
    await pickFiles([
      new File(["abc"], "report.CSV", { lastModified: 123 }),
      new File(["data"], "notes.md", { type: "application/octet-stream", lastModified: 456 })
    ])
    expect(uploadAttachment.mock.calls.map(([file]) => [file.name, file.type, file.size, file.lastModified])).toEqual([
      ["report.CSV", "text/csv", 3, 123],
      ["notes.md", "text/plain", 4, 456]
    ])
  })

  it("counts earlier selections toward the five-file limit before uploading a batch", async () => {
    const uploadAttachment = vi.fn(uploadFile)
    act(() => root.render(createElement(AgentComposer, { onSend: vi.fn(), uploadAttachment })))
    await pickFiles(Array.from({ length: 4 }, (_, i) => new File(["x"], i + ".txt")))
    await pickFiles([new File(["a"], "a.txt"), new File(["b"], "b.txt")])
    expect(uploadAttachment).toHaveBeenCalledTimes(4)
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("five nonempty files")
    await pickFiles([new File(["a"], "a.txt")])
    expect(uploadAttachment).toHaveBeenCalledTimes(5)
    expect(button("Attach file").disabled).toBe(true)
  })

  it("accepts 10 MiB across files and rejects the next byte in the same turn", async () => {
    const uploadAttachment = vi.fn(uploadFile)
    act(() => root.render(createElement(AgentComposer, { onSend: vi.fn(), uploadAttachment })))
    const half = new Uint8Array(5 * 1024 * 1024)
    await pickFiles([new File([half], "one.txt"), new File([half], "two.txt")])
    expect(uploadAttachment).toHaveBeenCalledTimes(2)
    await pickFiles([new File(["a"], "three.txt")])
    expect(uploadAttachment).toHaveBeenCalledTimes(2)
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("totaling 10 MiB")
  })

  it("rejects unsupported attachments before calling the app upload", async () => {
    const uploadAttachment = vi.fn()
    act(() => root.render(createElement(AgentComposer, { onSend: vi.fn(), uploadAttachment })))
    await pickFiles([new File(["x"], "unsupported.exe")])
    expect(uploadAttachment).not.toHaveBeenCalled()
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("supported document")
  })

  it("keeps the draft after a failed send and clears it after retry succeeds", async () => {
    const onSend = vi.fn().mockRejectedValueOnce(new Error("Network unavailable")).mockResolvedValueOnce(undefined)
    const prompt = "Synthetic enrollment question"
    act(() => root.render(createElement(AgentComposer, { onSend, promptSuggestion: { prompt } })))
    const draft = container.querySelector("textarea")
    expect(draft?.value).toBe(prompt)

    await act(async () => button("Send").click())
    expect(onSend).toHaveBeenNthCalledWith(1, prompt)
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("Couldn't send")
    expect(draft?.value).toBe(prompt)

    await act(async () => button("Send").click())
    expect(onSend).toHaveBeenNthCalledWith(2, prompt)
    expect(container.querySelector('[role="alert"]')).toBeNull()
    expect(draft?.value).toBe("")
  })
})
