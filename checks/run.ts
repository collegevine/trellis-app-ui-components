import { readFileSync, readdirSync } from "node:fs"
import { availableParallelism } from "node:os"
import { fileURLToPath } from "node:url"
import { chromium, type Browser, type Page } from "playwright-core"
import { preview } from "vite"

import { KNOWN_FAILURES, type KnownFailure } from "./known-failures.ts"
import { installProbes, type RawFinding } from "./probes.ts"
import { isMenuPopup, isPhone, label, query, states, viewportOf, VIEWPORTS, type Outcome, type State } from "./states.ts"

interface Finding extends RawFinding {
  check: Outcome
  state?: State
}

const ROOT = fileURLToPath(new URL("..", import.meta.url))
const AXE = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8")
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
const MAX_FOCUS_STOPS = 120
const MENU_STEPS = 2
const WORKERS = Math.min(6, Math.max(2, availableParallelism()))

async function settle(page: Page) {
  await page.waitForFunction(() => window.__probes.ready(), undefined, { timeout: 15000, polling: 50 })
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
}

async function axe(page: Page, rules: { contrastOnly: boolean }) {
  return page.evaluate(async ({ contrastOnly, tags }) => {
    const engine = (window as unknown as { axe: any }).axe
    engine.configure({
      checks: [{ id: "color-contrast", options: { contrastRatio: { large: { expected: 4.5 } } } }],
    })
    const result = await engine.run(
      { exclude: [["[data-fixture]"]] },
      contrastOnly
        ? { runOnly: { type: "rule", values: ["color-contrast"] }, resultTypes: ["violations"], elementRef: true }
        : { runOnly: { type: "tag", values: tags }, rules: { "color-contrast": { enabled: false } }, resultTypes: ["violations"], elementRef: true }
    )
    const findings: { rule: string; part: string; detail: string }[] = []
    const firstMessage = (node: any): string => [...(node.any ?? []), ...(node.all ?? []), ...(node.none ?? [])][0]?.message ?? ""
    for (const violation of result.violations) {
      for (const node of violation.nodes) {
        const element = node.element as Element | undefined
        const part = element?.closest("[data-sonner-toast]") ? "toaster" : element?.closest("[data-slot]")?.getAttribute("data-slot") ?? "page"
        const text = (element?.textContent ?? "").replace(/\s+/g, " ").trim()
        const quoted = text ? `"${text.length > 40 ? `${text.slice(0, 37)}…` : text}"` : "an element"
        const data = node.any?.[0]?.data
        const detail =
          violation.id === "color-contrast" && data
            ? `text ${quoted} has ${data.contrastRatio}:1 contrast (${data.fgColor} on ${data.bgColor}), below 4.5:1`
            : `${quoted}: ${violation.help}${firstMessage(node) ? ` (${firstMessage(node)})` : ""}`
        findings.push({ rule: violation.id === "color-contrast" ? "text-contrast" : violation.id, part, detail })
      }
    }
    return findings
  }, { contrastOnly: rules.contrastOnly, tags: WCAG_TAGS })
}

async function focusWalk(page: Page, state: State): Promise<RawFinding[]> {
  await page.evaluate(() => window.__probes.snapshotFocus())
  const findings: RawFinding[] = []
  if (isMenuPopup(state.popup)) {
    for (let i = 0; i < MENU_STEPS; i++) {
      await page.keyboard.press("ArrowDown")
      findings.push(...((await page.evaluate(() => window.__probes.focused())) ?? []))
    }
    return findings
  }
  const seen = new Set<string>()
  for (let i = 0; i < MAX_FOCUS_STOPS; i++) {
    await page.keyboard.press("Tab")
    const key = await page.evaluate(() => {
      const element = document.activeElement
      if (!element || element === document.body) return "body"
      if (!element.hasAttribute("data-focus-key")) element.setAttribute("data-focus-key", String(Math.random()))
      return element.getAttribute("data-focus-key") ?? "body"
    })
    if (seen.has(key)) break
    seen.add(key)
    findings.push(...((await page.evaluate(() => window.__probes.focused())) ?? []))
  }
  return findings
}

async function openFrameMenu(page: Page) {
  await page.getByRole("button", { name: "Open menu" }).click({ timeout: 5000 })
  await page.waitForSelector("[data-slot=app-frame-menu]")
}

async function visit(browser: Browser, base: string, state: State): Promise<Finding[]> {
  const phone = isPhone(state)
  const context = await browser.newContext({ viewport: viewportOf(state), reducedMotion: "reduce", deviceScaleFactor: 1, isMobile: phone, hasTouch: phone })
  await context.addInitScript(`(${installProbes.toString()})()`)
  await context.addInitScript(AXE)
  const rootFont = VIEWPORTS[state.viewport].rootFont
  if (rootFont) await context.addInitScript((size) => window.__probes.setRootFont(size), rootFont)
  const page = await context.newPage()
  const findings: Finding[] = []
  const add = (check: Outcome, raw: RawFinding[]) => findings.push(...raw.map((finding) => ({ ...finding, check, state })))
  try {
    await page.goto(base + query(state))
    await settle(page)
    if (state.popup === "frame-menu") {
      await openFrameMenu(page)
      await settle(page)
    }
    if (state.checks.includes("layout")) add("layout", await page.evaluate(() => window.__probes.layout()))
    if (state.checks.includes("contrast")) {
      add("contrast", await axe(page, { contrastOnly: true }))
      add("contrast", await page.evaluate(() => window.__probes.colors()))
    }
    if (state.checks.includes("a11y")) add("a11y", await axe(page, { contrastOnly: false }))
    if (state.checks.includes("focus")) {
      const focus = await focusWalk(page, state)
      add("a11y", focus.filter((finding) => finding.rule === "no-focus-indicator"))
      add("contrast", focus.filter((finding) => finding.rule === "focus-contrast"))
    }
  } catch (error) {
    findings.push({ check: "layout", rule: "page-error", part: "page", detail: `the page did not load or settle: ${String(error).split("\n")[0]}`, state })
  } finally {
    await context.close()
  }
  return findings
}

function missingFromFixture(): Finding[] {
  const components = new URL("../src/components/", import.meta.url)
  const exports = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8")
  const fixture = readFileSync(new URL("./fixture/main.tsx", import.meta.url), "utf8")
  const parts = readdirSync(components)
    .filter((name) => name.endsWith(".tsx") && !name.endsWith(".test.tsx"))
    .map((name) => readFileSync(new URL(name, components), "utf8"))
    .join("\n")
  const names = Array.from(exports.matchAll(/^\s+([A-Z][a-z]\w*),?\s*$/gm), (match) => match[1]!)
  const rendered = (name: string, source: string) => new RegExp(`<${name}[\\s/>]`).test(source)
  return names
    .filter((name) => !rendered(name, fixture) && !rendered(name, parts))
    .map((name) => ({ check: "coverage", rule: "not-on-fixture", part: name, detail: `${name} is not on the fixture page, so no check covers it` }))
}

function matches(known: KnownFailure, finding: Finding) {
  if (known.check !== finding.check || known.rule !== finding.rule) return false
  if (known.parts && !known.parts.includes(finding.part)) return false
  if (known.detail && !known.detail.test(finding.detail)) return false
  const when = known.when ?? {}
  return (Object.keys(when) as (keyof State)[]).every((key) => {
    const allowed = when[key] as unknown[] | undefined
    return !allowed || allowed.includes(finding.state?.[key])
  })
}

const CHECK_TITLE: Record<Finding["check"], string> = {
  layout: "Spill or cut",
  contrast: "Contrast",
  a11y: "Accessibility",
  coverage: "Fixture coverage",
}

function report(findings: Finding[], seconds: number, total: number) {
  const knownHits = new Set<KnownFailure>()
  const groups = new Map<string, Finding[]>()
  for (const finding of findings) {
    const known = KNOWN_FAILURES.find((entry) => matches(entry, finding))
    if (known) {
      knownHits.add(known)
      continue
    }
    const key = `${finding.check}|${finding.rule}|${finding.part}`
    groups.set(key, [...(groups.get(key) ?? []), finding])
  }
  const stale = KNOWN_FAILURES.filter((entry) => !knownHits.has(entry))
  console.log(`Component checks: ${total} page states in ${seconds} seconds.`)
  if (groups.size) {
    console.log(`\n${groups.size} new ${groups.size === 1 ? "problem" : "problems"}:\n`)
    for (const group of groups.values()) {
      const first = group[0]!
      const details = new Set(group.map((finding) => finding.detail))
      const states = new Set(group.map((finding) => (finding.state ? query(finding.state) + finding.state.viewport : "")))
      const others = details.size > 1 ? ` (and ${details.size - 1} more like it)` : ""
      console.log(`✗ ${CHECK_TITLE[first.check]}, ${first.rule}, ${first.part}: ${first.detail}${others}`)
      if (first.state) {
        const more = states.size > 1 ? ` and ${states.size - 1} other ${states.size === 2 ? "state" : "states"}` : ""
        const zoom = VIEWPORTS[first.state.viewport].rootFont ? ", with the text size at 200%" : ""
        console.log(`    seen with ${label(first.state)}${more}`)
        console.log(`    to see it: npm run fixture, then open ${query(first.state)} at ${viewportOf(first.state).width} px wide${zoom}`)
      }
    }
  }
  console.log(`\n${knownHits.size} known ${knownHits.size === 1 ? "problem still happens" : "problems still happen"} (checks/known-failures.ts).`)
  if (stale.length) {
    console.log(`${stale.length} known ${stale.length === 1 ? "problem no longer happens" : "problems no longer happen"}. Remove ${stale.length === 1 ? "it" : "them"} from checks/known-failures.ts:`)
    for (const entry of stale) console.log(`  - ${entry.reason}`)
  }
  if (!groups.size) console.log("No new problems.")
  return groups.size
}

async function main() {
  const started = Date.now()
  const server = await preview({ configFile: `${ROOT}checks/vite.config.ts`, logLevel: "error", preview: { host: "127.0.0.1", port: 4319 } })
  const base = server.resolvedUrls?.local[0] ?? "http://127.0.0.1:4319/"
  const browser = await chromium.launch()
  const only = process.argv[2]
  const queue = states().filter((state) => !only || label(state).includes(only))
  const total = queue.length
  const findings: Finding[] = []
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      for (let state = queue.shift(); state; state = queue.shift()) findings.push(...(await visit(browser, base, state)))
    })
  )
  await browser.close()
  await server.close()
  findings.push(...missingFromFixture())
  const failures = report(findings, Math.round((Date.now() - started) / 1000), total)
  process.exitCode = failures ? 1 : 0
}

await main()
