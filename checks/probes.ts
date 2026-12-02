export interface RawFinding {
  rule: string
  part: string
  detail: string
}

export interface Probes {
  setRootFont(size: string): void
  ready(): boolean
  layout(): RawFinding[]
  colors(): RawFinding[]
  snapshotFocus(): void
  focused(): RawFinding[] | null
}

declare global {
  interface Window {
    __probes: Probes
  }
}

export function installProbes(): void {
  const SKIP = "[data-fixture], style, script, noscript, template"
  const SIDEWAYS_SCROLLERS = new Set(["table-container", "tabs-list"])
  const TOLERANCE = 1
  const MIN_NON_TEXT = 3

  type Rgba = [number, number, number, number]
  type Box = { left: number; top: number; right: number; bottom: number }

  const canvas = document.createElement("canvas")
  canvas.width = 1
  canvas.height = 1
  const context = canvas.getContext("2d", { willReadFrequently: true })!
  const colorCache = new Map<string, Rgba>()

  function rgba(color: string): Rgba {
    const cached = colorCache.get(color)
    if (cached) return cached
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = "rgba(0, 0, 0, 0)"
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
    const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data
    const value: Rgba = [r, g, b, a / 255]
    colorCache.set(color, value)
    return value
  }

  function over(top: Rgba, bottom: Rgba): Rgba {
    const a = top[3] + bottom[3] * (1 - top[3])
    if (a === 0) return [0, 0, 0, 0]
    const mix = (i: 0 | 1 | 2) => (top[i] * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a
    return [mix(0), mix(1), mix(2), a]
  }

  function luminance([r, g, b]: Rgba) {
    const channel = (v: number) => {
      const s = v / 255
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
  }

  function contrast(a: Rgba, b: Rgba) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
    return (hi + 0.05) / (lo + 0.05)
  }

  function ratio(value: number) {
    return `${(Math.floor(value * 100) / 100).toFixed(2)}:1`
  }

  function partOf(element: Element | null): string {
    if (!element) return "page"
    if (element.closest("[data-sonner-toast]")) return "toaster"
    const slotted = element.closest("[data-slot]")
    return slotted?.getAttribute("data-slot") ?? "page"
  }

  function describe(element: Element) {
    const labels = element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? Array.from(element.labels ?? []) : []
    const name =
      element.getAttribute("aria-label") ||
      labels.map((label) => label.textContent ?? "").join(" ").trim() ||
      element.getAttribute("placeholder") ||
      (element.closest("label")?.textContent ?? "").trim() ||
      (element.textContent ?? "").replace(/\s+/g, " ").trim()
    return name ? quote(name) : `the ${element.tagName.toLowerCase()}`
  }

  function hidden(element: Element) {
    if (element.closest(SKIP)) return true
    for (let node: Element | null = element; node; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.display === "none" || style.opacity === "0") return true
      const box = node.getBoundingClientRect()
      const clipped = clips(style.overflowX) || style.clipPath !== "none" || style.clip !== "auto"
      if (box.width <= 1 && box.height <= 1 && clipped) return true
    }
    return getComputedStyle(element).visibility !== "visible"
  }

  function srOnly(box: DOMRect) {
    return box.width <= 1 && box.height <= 1
  }

  function makesFixedBox(style: CSSStyleDeclaration) {
    return (
      style.transform !== "none" ||
      style.translate !== "none" ||
      style.scale !== "none" ||
      style.rotate !== "none" ||
      style.filter !== "none" ||
      style.perspective !== "none" ||
      /paint|layout|strict|content/.test(style.contain) ||
      /transform|filter/.test(style.willChange)
    )
  }

  function clips(value: string) {
    return value === "hidden" || value === "clip"
  }

  function scrolls(value: string) {
    return value === "auto" || value === "scroll"
  }

  function paddingBox(element: Element): Box {
    const box = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    return {
      left: box.left + parseFloat(style.borderLeftWidth),
      right: box.right - parseFloat(style.borderRightWidth),
      top: box.top + parseFloat(style.borderTopWidth),
      bottom: box.bottom - parseFloat(style.borderBottomWidth),
    }
  }

  function containingChain(element: Element): Element[] {
    const chain: Element[] = []
    let position = getComputedStyle(element).position
    for (let node = element.parentElement; node; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (position === "fixed" && !makesFixedBox(style)) continue
      if (position === "absolute" && style.position === "static" && !makesFixedBox(style)) continue
      chain.push(node)
      position = style.position
    }
    return chain
  }

  function endsInViewport(element: Element) {
    let position = getComputedStyle(element).position
    for (const node of containingChain(element)) position = getComputedStyle(node).position
    return position === "fixed"
  }

  interface Cut {
    by: Element | null
    axis: "x" | "y"
  }

  function cutOf(element: Element, box: Box, isText: boolean): { cut: Cut | null; visible: Box } {
    const visible = { left: box.left, top: box.top, right: box.right, bottom: box.bottom }
    const reach = { ...visible }
    for (const node of isText ? [element, ...containingChain(element)] : containingChain(element)) {
      const style = getComputedStyle(node)
      const area = paddingBox(node)
      const outX = reach.right > area.right + TOLERANCE || reach.left < area.left - TOLERANCE
      const outY = reach.bottom > area.bottom + TOLERANCE || reach.top < area.top - TOLERANCE
      if (clips(style.overflowX) && outX) {
        if (!(isText && style.textOverflow === "ellipsis")) return { cut: { by: node, axis: "x" }, visible }
        visible.left = reach.left = Math.max(reach.left, area.left)
        visible.right = reach.right = Math.min(reach.right, area.right)
      }
      if (clips(style.overflowY) && outY) {
        if (!(isText && style.webkitLineClamp !== "none")) return { cut: { by: node, axis: "y" }, visible }
        visible.top = reach.top = Math.max(reach.top, area.top)
        visible.bottom = reach.bottom = Math.min(reach.bottom, area.bottom)
      }
      if (scrolls(style.overflowX)) {
        reach.left = area.left
        reach.right = area.right
      }
      if (scrolls(style.overflowY)) {
        reach.top = area.top
        reach.bottom = area.bottom
      }
    }
    if (endsInViewport(element)) {
      if (reach.right > innerWidth + TOLERANCE || reach.left < -TOLERANCE) return { cut: { by: null, axis: "x" }, visible }
      if (reach.bottom > innerHeight + TOLERANCE || reach.top < -TOLERANCE) return { cut: { by: null, axis: "y" }, visible }
    }
    return { cut: null, visible }
  }

  function paintsBox(element: Element) {
    const style = getComputedStyle(element)
    if (rgba(style.backgroundColor)[3] > 0.05) return true
    const sides = ["top", "right", "bottom", "left"]
    const bordered = sides.some(
      (side) => parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 && rgba(style.getPropertyValue(`border-${side}-color`))[3] > 0.05
    )
    return bordered || style.boxShadow !== "none"
  }

  function spillOf(element: Element, box: Box): Element | null {
    for (let node = element.parentElement; node; node = node.parentElement) {
      if (node.matches(SKIP)) return null
      const style = getComputedStyle(node)
      if (scrolls(style.overflowX) || scrolls(style.overflowY)) return null
      if (style.position === "fixed") return null
      if (!node.hasAttribute("data-slot") || !paintsBox(node)) continue
      const area = node.getBoundingClientRect()
      const out =
        box.right > area.right + TOLERANCE ||
        box.left < area.left - TOLERANCE ||
        box.bottom > area.bottom + TOLERANCE ||
        box.top < area.top - TOLERANCE
      return out ? node : null
    }
    return null
  }

  const FLOATING = new Set([
    "dialog-content",
    "alert-dialog-content",
    "popover-content",
    "select-content",
    "combobox-content",
    "dropdown-menu-content",
    "dropdown-menu-sub-content",
    "tooltip-content",
    "navigation-menu-content",
  ])
  const EDGE_GAP = 4

  const TARGETS =
    "button, a[href], input:not([type=hidden]), textarea, select, img, [role=button], [role=checkbox], [role=switch], [role=radio], [role=tab], [role=combobox], [role=menuitem], [role=menuitemradio], [role=menuitemcheckbox], [role=option]"

  function textLines(): { owner: Element; box: DOMRect; text: string }[] {
    const lines: { owner: Element; box: DOMRect; text: string }[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? ""
      if (!text.trim()) continue
      const owner = node.parentElement
      if (!owner || hidden(owner)) continue
      range.selectNodeContents(node)
      for (const box of Array.from(range.getClientRects())) {
        if (box.width > 0 && box.height > 0 && !srOnly(box)) lines.push({ owner, box, text: text.trim() })
      }
    }
    return lines
  }

  function cutter(cut: Cut) {
    if (!cut.by) return "by the edge of the screen"
    const part = partOf(cut.by)
    return part === "page" ? "by the box around it" : `by ${part}`
  }

  function quote(text: string) {
    return `"${text.length > 48 ? `${text.slice(0, 45)}…` : text}"`
  }

  function sidewaysCulprit(container: Element) {
    const edge = container.getBoundingClientRect().right
    let culprit: Element = container
    let widest = edge
    for (const child of Array.from(container.querySelectorAll("*"))) {
      const right = child.getBoundingClientRect().right
      if (right > widest + TOLERANCE && !hidden(child)) {
        widest = right
        culprit = child
      }
    }
    return culprit
  }

  function layout(): RawFinding[] {
    const findings: RawFinding[] = []
    const root = document.scrollingElement ?? document.documentElement
    if (root.scrollWidth > innerWidth + TOLERANCE) {
      const culprit = sidewaysCulprit(document.body)
      findings.push({ rule: "page-scrolls-sideways", part: partOf(culprit), detail: `${describe(culprit)} makes the page scroll sideways` })
    }
    for (const element of Array.from(document.querySelectorAll("*"))) {
      if (element === root || hidden(element)) continue
      const style = getComputedStyle(element)
      const slot = element.getAttribute("data-slot") ?? partOf(element)
      if (scrolls(style.overflowX) && element.scrollWidth > element.clientWidth + TOLERANCE && !SIDEWAYS_SCROLLERS.has(slot)) {
        const culprit = sidewaysCulprit(element)
        findings.push({ rule: "scrolls-sideways", part: partOf(culprit), detail: `${describe(culprit)} makes ${slot} scroll sideways` })
      }
      const overflowsY = scrolls(style.overflowY) && element.scrollHeight > element.clientHeight + TOLERANCE
      const scrollButtons = element.closest("[data-slot=select-content]")?.querySelector("[data-slot$=scroll-down-button], [data-slot$=scroll-up-button]")
      if (overflowsY && style.scrollbarWidth === "none" && style.backgroundImage === "none" && style.maskImage === "none" && !scrollButtons) {
        findings.push({ rule: "hidden-scroll", part: slot, detail: `${slot} cuts off content and hides its scrollbar` })
      }
    }
    for (const element of Array.from(document.querySelectorAll("[data-slot]"))) {
      const slot = element.getAttribute("data-slot") ?? ""
      if (!FLOATING.has(slot) || hidden(element)) continue
      const box = element.getBoundingClientRect()
      if (box.left < EDGE_GAP || box.right > innerWidth - EDGE_GAP) {
        findings.push({ rule: "touches-edge", part: slot, detail: `${slot} reaches the side of the screen, with no space around it` })
      }
    }
    for (const line of textLines()) {
      const { cut, visible } = cutOf(line.owner, line.box, true)
      if (cut) {
        findings.push({ rule: "cut-off", part: partOf(line.owner), detail: `text ${quote(line.text)} is cut off ${cut.axis === "x" ? "at the side" : "at the top or bottom"} ${cutter(cut)}` })
        continue
      }
      const spill = spillOf(line.owner, visible)
      if (spill) findings.push({ rule: "spills-out", part: partOf(line.owner), detail: `text ${quote(line.text)} sticks out of ${partOf(spill)}` })
    }
    for (const element of Array.from(document.querySelectorAll(TARGETS))) {
      if (hidden(element) || element.closest("[data-slot=app-frame-logo]")) continue
      const box = element.getBoundingClientRect()
      if (box.width === 0 || box.height === 0 || srOnly(box)) continue
      const { cut, visible } = cutOf(element, box, false)
      if (cut) {
        findings.push({ rule: "cut-off", part: partOf(element), detail: `${describe(element)} is cut off ${cut.axis === "x" ? "at the side" : "at the top or bottom"} ${cutter(cut)}` })
        continue
      }
      const spill = spillOf(element, visible)
      if (spill) findings.push({ rule: "spills-out", part: partOf(element), detail: `${describe(element)} sticks out of ${partOf(spill)}` })
    }
    return findings
  }

  function backdrop(element: Element): Rgba | null {
    let color: Rgba = [0, 0, 0, 0]
    for (let node: Element | null = element; node; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.backgroundImage !== "none") return null
      color = over(color, rgba(style.backgroundColor))
      if (color[3] >= 0.99) return color
    }
    return over(color, [255, 255, 255, 1])
  }

  function behind(element: Element) {
    return element.parentElement ? backdrop(element.parentElement) : null
  }

  function borderColor(style: CSSStyleDeclaration): Rgba | null {
    if (parseFloat(style.borderTopWidth) < 1 && parseFloat(style.borderBottomWidth) < 1) return null
    const color = rgba(style.borderTopWidth !== "0px" ? style.borderTopColor : style.borderBottomColor)
    return color[3] > 0 ? color : null
  }

  function edgeContrast(element: Element, pseudo?: string): number | null {
    const base = behind(element)
    if (!base) return null
    const style = getComputedStyle(element, pseudo)
    const candidates: number[] = []
    const fill = rgba(style.backgroundColor)
    if (fill[3] > 0) candidates.push(contrast(over(fill, base), base))
    const border = borderColor(style)
    if (border) candidates.push(contrast(over(border, base), base))
    for (const shadow of shadowRings(style.boxShadow)) candidates.push(contrast(over(shadow, base), base))
    return candidates.length ? Math.max(...candidates) : 1
  }

  function splitTop(value: string) {
    const parts: string[] = []
    let depth = 0
    let start = 0
    for (let i = 0; i < value.length; i++) {
      const char = value[i]
      if (char === "(") depth++
      else if (char === ")") depth--
      else if (char === "," && depth === 0) {
        parts.push(value.slice(start, i))
        start = i + 1
      }
    }
    parts.push(value.slice(start))
    return parts.map((part) => part.trim()).filter(Boolean)
  }

  function shadowRings(value: string): Rgba[] {
    if (!value || value === "none") return []
    return splitTop(value).flatMap((layer) => {
      if (/\binset\b/.test(layer)) return []
      const color = layer.match(/^[a-z-]+\([^)]*\)|^#[0-9a-f]+|^[a-z]+/i)?.[0]
      const lengths = layer.replace(color ?? "", "").match(/-?[\d.]+px/g)?.map(parseFloat) ?? []
      const spread = lengths[3] ?? 0
      if (!color || spread < 1) return []
      const value = rgba(color)
      return value[3] > 0 ? [value] : []
    })
  }

  const BOUNDARIES = [
    "[data-slot=text-field] input:not(:disabled)",
    "[data-slot=text-area] textarea:not(:disabled)",
    "[data-slot=input-group]",
    "[data-slot=select-trigger]",
    "[data-slot=combobox-chips]",
    "[data-slot=checkbox]:not([data-checked]):not([data-disabled])",
    "[data-slot=radio-group-item]:not([data-checked]):not([data-disabled])",
    "[data-slot=switch][data-unchecked]:not([data-disabled])",
  ]

  const SELECTED: [string, string | undefined][] = [
    ["[data-slot=checkbox][data-checked]", undefined],
    ["[data-slot=radio-group-item][data-checked]", undefined],
    ["[data-slot=switch][data-checked]", undefined],
    ["[data-slot=pagination-link][aria-current=page]", undefined],
    ["[data-slot=toggle-group-item][data-pressed]", undefined],
    ["[data-slot=tabs-trigger][data-active]", "::after"],
    ["[data-slot=app-frame-nav-link][aria-current=page]", undefined],
    ["[data-slot=progress-indicator]", undefined],
  ]

  function colors(): RawFinding[] {
    const findings: RawFinding[] = []
    const seen = new Set<string>()
    const add = (rule: string, element: Element, value: number, what: string) => {
      const key = `${rule}|${partOf(element)}`
      if (seen.has(key)) return
      seen.add(key)
      findings.push({ rule, part: partOf(element), detail: `${what} has ${ratio(value)} contrast with what it sits on, below 3:1` })
    }
    for (const selector of BOUNDARIES) {
      for (const element of Array.from(document.querySelectorAll(selector))) {
        if (hidden(element)) continue
        const value = edgeContrast(element)
        if (value !== null && value < MIN_NON_TEXT) add("edge-contrast", element, value, `the edge of ${describe(element)}`)
      }
    }
    for (const [selector, pseudo] of SELECTED) {
      for (const element of Array.from(document.querySelectorAll(selector))) {
        if (hidden(element)) continue
        const value = edgeContrast(element, pseudo)
        if (value !== null && value < MIN_NON_TEXT) add("selected-contrast", element, value, `the selected look of ${describe(element)}`)
      }
    }
    return findings
  }

  interface Look {
    outline: string
    outlineColor: string
    outlineOffset: number
    outlineWidth: number
    boxShadow: string
    border: string
    background: string
    color: string
    decoration: string
  }

  const FOCUSABLE =
    "a[href], button, input, textarea, select, [tabindex], [role=menuitem], [role=menuitemradio], [role=menuitemcheckbox], [role=option], [contenteditable=true]"
  const before = new WeakMap<Element, Look>()

  function lookOf(element: Element): Look {
    const style = getComputedStyle(element)
    return {
      outline: style.outlineStyle,
      outlineColor: style.outlineColor,
      outlineOffset: parseFloat(style.outlineOffset),
      outlineWidth: parseFloat(style.outlineWidth),
      boxShadow: style.boxShadow,
      border: `${style.borderTopColor} ${style.borderRightColor} ${style.borderBottomColor} ${style.borderLeftColor}`,
      background: style.backgroundColor,
      color: style.color,
      decoration: `${style.textDecorationLine} ${style.textDecorationThickness}`,
    }
  }

  const FOCUS_ANCESTORS = 2

  function withAncestors(element: Element) {
    const chain = [element]
    for (let node = element.parentElement; node && chain.length <= FOCUS_ANCESTORS; node = node.parentElement) chain.push(node)
    return chain
  }

  function snapshotFocus() {
    const active = document.activeElement
    if (active instanceof HTMLElement && active !== document.body) active.blur()
    for (const element of Array.from(document.querySelectorAll(FOCUSABLE))) {
      for (const node of withAncestors(element)) if (!before.has(node)) before.set(node, lookOf(node))
    }
    if (active instanceof HTMLElement && active !== document.body) active.focus()
  }

  function focusTarget(): Element | null {
    let element = document.activeElement
    while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement
    if (!element || element === document.body || element.hasAttribute("data-base-ui-focus-guard")) return null
    const active = element.getAttribute("aria-activedescendant")
    if (active) return document.getElementById(active) ?? element
    const highlighted = element.getAttribute("aria-expanded") === "true" ? document.querySelector("[data-highlighted]") : null
    return highlighted ?? element
  }

  function indicator(node: Element, was: Look | undefined, isTarget: boolean) {
    const now = lookOf(node)
    const keys: (keyof Look)[] = isTarget ? ["outline", "outlineColor", "boxShadow", "border", "background", "color", "decoration"] : ["outline", "outlineColor", "boxShadow", "border", "background"]
    const changed = was ? keys.filter((key) => now[key] !== was[key]) : (["outline", "boxShadow"] as (keyof Look)[]).filter((key) => (key === "outline" ? now.outline !== "none" : now.boxShadow !== "none"))
    const values: number[] = []
    const base = behind(node)
    const own = backdrop(node)
    if ((changed.includes("outline") || changed.includes("outlineColor")) && now.outline !== "none" && now.outlineWidth >= 1) {
      const against = now.outlineOffset < 0 ? own : base
      if (against) values.push(contrast(over(rgba(now.outlineColor), against), against))
    }
    if (changed.includes("boxShadow") && base) {
      for (const ring of shadowRings(now.boxShadow)) values.push(contrast(over(ring, base), base))
    }
    if (changed.includes("border") && base) {
      const border = borderColor(getComputedStyle(node))
      if (border) values.push(contrast(over(border, base), base))
    }
    if (changed.includes("background") && was && base) {
      values.push(contrast(over(rgba(now.background), base), over(rgba(was.background), base)))
    }
    return { changed: changed.length > 0, values }
  }

  function focused(): RawFinding[] | null {
    const element = focusTarget()
    if (!element || element.closest(SKIP)) return null
    const part = partOf(element)
    const name = describe(element)
    const results = withAncestors(element).map((node, index) => indicator(node, before.get(node), index === 0))
    if (!results.some((result) => result.changed)) {
      return [{ rule: "no-focus-indicator", part, detail: `${name} shows no change when it has keyboard focus` }]
    }
    const values = results.flatMap((result) => result.values)
    const best = values.length ? Math.max(...values) : null
    if (best !== null && best < MIN_NON_TEXT) {
      return [{ rule: "focus-contrast", part, detail: `the focus indicator of ${name} has ${ratio(best)} contrast with what it sits on, below 3:1` }]
    }
    return []
  }

  function ready() {
    const logos = Array.from(document.querySelectorAll("[data-slot=app-frame-logo]"))
    if (logos.some((logo) => getComputedStyle(logo).visibility === "hidden")) return false
    const running = document.getAnimations().some((animation) => animation.playState === "running" && animation.effect?.getComputedTiming().iterations !== Infinity)
    return document.fonts.status === "loaded" && !running && Boolean(document.querySelector("#root > *"))
  }

  function whenRoot(apply: (root: HTMLElement) => void) {
    if (document.documentElement) return apply(document.documentElement)
    const observer = new MutationObserver(() => {
      if (!document.documentElement) return
      observer.disconnect()
      apply(document.documentElement)
    })
    observer.observe(document, { childList: true })
  }

  function setRootFont(size: string) {
    whenRoot((root) => root.style.setProperty("font-size", size))
  }

  whenRoot((root) => {
    const style = document.createElement("style")
    style.textContent = "*, *::before, *::after { transition: none !important; }"
    root.append(style)
  })

  window.__probes = { setRootFont, ready, layout, colors, snapshotFocus, focused }
}
