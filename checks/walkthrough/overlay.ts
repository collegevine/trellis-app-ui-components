export interface Overlay {
  placeKeys(right: number, bottom: number): void
  clearKeys(): void
  repaint(): void
}

declare global {
  interface Window {
    __overlay: Overlay
  }
}

export function hideFixtureLabels(): void {
  const style = document.createElement("style")
  style.textContent = "section > h2[data-fixture] { visibility: hidden; }"
  const add = () => document.head.append(style)
  if (document.head) add()
  else document.addEventListener("DOMContentLoaded", add)
}

export function installOverlay(): void {
  const CURSOR =
    '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l14 8.2-6.3 1.4 3.7 7.1-2.6 1.3-3.6-7.2L3 17z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  let cursor: HTMLDivElement | null = null
  let keys: HTMLDivElement | null = null
  let pixel: HTMLDivElement | null = null
  let hideKeys = 0

  function layer() {
    if (cursor || !document.body) return
    cursor = document.createElement("div")
    cursor.style.cssText =
      "position:fixed;left:-40px;top:-40px;width:22px;height:22px;z-index:2147483647;pointer-events:none;transform-origin:3px 2px;transition:transform 80ms ease-out"
    cursor.innerHTML = CURSOR
    keys = document.createElement("div")
    keys.style.cssText =
      "position:fixed;right:12px;bottom:12px;z-index:2147483647;pointer-events:none;padding:4px 10px;border-radius:6px;background:rgba(17,17,17,.82);color:#fff;font:600 13px/1.4 system-ui,sans-serif;opacity:0;transition:opacity 120ms"
    pixel = document.createElement("div")
    pixel.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;z-index:2147483647;pointer-events:none;background:rgba(0,0,0,0.01)"
    document.body.append(cursor, keys, pixel)
  }

  const NAMES: Record<string, string> = {
    " ": "Space",
    ArrowDown: "↓",
    ArrowUp: "↑",
    ArrowLeft: "←",
    ArrowRight: "→",
    Escape: "Esc",
  }

  document.addEventListener(
    "mousemove",
    (event) => {
      layer()
      if (cursor) cursor.style.translate = `${event.clientX - 3}px ${event.clientY - 2}px`
      if (cursor) cursor.style.left = cursor.style.top = "0"
    },
    true
  )
  document.addEventListener("mousedown", () => cursor?.style.setProperty("transform", "scale(0.82)"), true)
  document.addEventListener("mouseup", () => cursor?.style.setProperty("transform", "scale(1)"), true)

  function showKey(label: string) {
    layer()
    if (!keys) return
    keys.textContent = label
    keys.style.opacity = "1"
    window.clearTimeout(hideKeys)
    hideKeys = window.setTimeout(() => keys && (keys.style.opacity = "0"), 700)
  }

  document.addEventListener(
    "keydown",
    (event) => {
      if (["Shift", "Control", "Alt", "Meta"].includes(event.key)) return
      const name = NAMES[event.key] ?? event.key
      showKey(event.shiftKey && event.key === "Tab" ? "Shift + Tab" : name)
    },
    true
  )

  function placeKeys(right: number, bottom: number) {
    layer()
    if (!keys) return
    keys.style.right = `${right}px`
    keys.style.bottom = `${bottom}px`
  }

  function clearKeys() {
    window.clearTimeout(hideKeys)
    keys?.style.setProperty("opacity", "0")
  }

  function repaint() {
    layer()
    pixel?.style.setProperty("background", pixel.style.background.includes("0.01") ? "rgba(0, 0, 0, 0.02)" : "rgba(0, 0, 0, 0.01)")
  }

  window.__overlay = { placeKeys, clearKeys, repaint }
}
