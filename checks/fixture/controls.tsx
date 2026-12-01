import { useState } from "react"

import { SCHOOLS } from "./schools.js"

const CHOICES: { name: string; label: string; fallback: string; options: [string, string][] }[] = [
  {
    name: "school",
    label: "School",
    fallback: "dark",
    options: [
      ...Object.entries(SCHOOLS).map(([key, school]): [string, string] => [key, school.name]),
      ["none", "No school brand"],
    ],
  },
  { name: "step", label: "Branding level", fallback: "medium", options: [["low", "Low"], ["medium", "Medium"], ["high", "High"]] },
  {
    name: "data",
    label: "Data",
    fallback: "demo",
    options: [["demo", "Demo"], ["worst", "Worst case"], ["empty", "Empty"], ["one", "One item"], ["long", "Long list"]],
  },
  { name: "layout", label: "Layout", fallback: "top", options: [["top", "Top bar"], ["left", "Left rail"], ["plain", "No frame"]] },
]

function reloadWith(change: (params: URLSearchParams) => void) {
  const params = new URLSearchParams(window.location.search)
  change(params)
  window.location.search = params.toString()
}

function Choices() {
  const params = new URLSearchParams(window.location.search)
  const only = params.get("only")
  return (
    <>
      {CHOICES.map((choice) => (
        <label key={choice.name} className="flex items-center gap-1">
          {choice.label}
          <select
            className="rounded border bg-background px-1 py-0.5"
            value={params.get(choice.name) ?? choice.fallback}
            onChange={(event) => reloadWith((next) => next.set(choice.name, event.target.value))}
          >
            {choice.options.map(([value, text]) => (
              <option key={value} value={value}>{text}</option>
            ))}
          </select>
        </label>
      ))}
      {only ? (
        <span className="flex items-center gap-1">
          Showing {only.split(",").join(", ")}
          <button type="button" className="underline" onClick={() => reloadWith((next) => next.delete("only"))}>
            Show all
          </button>
        </span>
      ) : null}
    </>
  )
}

export function PreviewControls() {
  const [open, setOpen] = useState(true)
  return (
    <div
      data-fixture=""
      className="fixed right-2 bottom-2 z-[1000] flex max-w-[calc(100vw-1rem)] flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border bg-background px-3 py-2 text-xs shadow-lg"
    >
      {open ? <Choices /> : null}
      <button type="button" className="underline" onClick={() => setOpen(!open)}>
        {open ? "Hide" : "Preview settings"}
      </button>
    </div>
  )
}
