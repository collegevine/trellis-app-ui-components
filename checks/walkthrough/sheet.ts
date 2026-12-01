import type { Browser, Page } from "playwright-core"

import { settle } from "../browser.ts"
import { VIEWPORTS } from "../states.ts"
import { padded, union, type Box } from "./box.ts"
import { hideFixtureLabels } from "./overlay.ts"
import { fixtureUrl, focusFromKeyboard, type Recipe, type Shot, type Theme } from "./recipes.ts"

export interface Row {
  viewport: "laptop" | "mobile"
  theme: Theme
}

interface Cell {
  png: Buffer
  width: number
  height: number
  fullscreen: boolean
}

const SCALE = 2
const PAD = 14
const WAIT_FOR_POPUP = 2500
const SHEET_WIDTH = 1180
const ROW_LABEL_WIDTH = 150
const MAX_CELL_HEIGHT = 440
const MAX_ZOOM = 2
const POINTER_ACTS = ["hover", "focus", "press"]

export function rowsFor(branded: boolean): Row[] {
  const themes: Theme[] = branded ? [{ school: "none" }, { school: "dark" }] : [{ school: "none" }]
  return (["laptop", "mobile"] as const).flatMap((viewport) => themes.map((theme) => ({ viewport, theme })))
}

export function rowLabel(row: Row, branded: boolean) {
  const width = row.viewport === "laptop" ? "Desktop" : "Mobile"
  if (!branded) return width
  return `${width}, ${row.theme.school === "none" ? "no school color" : "dark school color"}`
}

export function appliesTo(shot: Shot, row: Row) {
  const desktopOnly = shot.desktopOnly ?? (typeof shot.act === "string" && POINTER_ACTS.includes(shot.act))
  return !(desktopOnly && row.viewport === "mobile")
}

async function act(page: Page, shot: Shot) {
  if (!shot.act) return
  const on = (shot.on ?? shot.crop)(page).first()
  if (shot.act === "hover") return on.hover()
  if (shot.act === "click") return on.click()
  if (shot.act === "focus") return focusFromKeyboard(page, on)
  if (shot.act === "press") {
    const box = await on.boundingBox()
    if (!box) throw new Error("the pressed element is not on the page")
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    return
  }
  await shot.act(page, on)
}

async function contentBox(page: Page, shot: Shot): Promise<Box | null> {
  return shot.crop(page)
    .first()
    .evaluate((element) => {
      const rects: DOMRect[] = []
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
      for (let node: Node | null = walker.currentNode; node; node = walker.nextNode()) {
        if (node instanceof Text && node.textContent?.trim()) {
          const range = document.createRange()
          range.selectNodeContents(node)
          rects.push(range.getBoundingClientRect())
        } else if (node instanceof Element && node.matches("[role=radio], [role=checkbox], [role=switch], svg, img")) {
          rects.push(node.getBoundingClientRect())
        }
      }
      const shown = rects.filter((rect) => rect.width > 0 && rect.height > 0)
      if (!shown.length) return null
      const x = Math.min(...shown.map((rect) => rect.left))
      const y = Math.min(...shown.map((rect) => rect.top))
      return { x, y, width: Math.max(...shown.map((rect) => rect.right)) - x, height: Math.max(...shown.map((rect) => rect.bottom)) - y }
    })
}

async function regions(page: Page, shot: Shot): Promise<Box[]> {
  const tight = shot.tight ? await contentBox(page, shot) : null
  const boxes: Box[] = tight ? [tight] : []
  for (const find of tight ? shot.also ?? [] : [shot.crop, ...(shot.also ?? [])]) {
    for (const element of await find(page).all()) {
      const box = await element.boundingBox()
      if (box && box.width > 0 && box.height > 0) boxes.push(box)
    }
    if (find === shot.crop) boxes.splice(1)
  }
  return boxes
}

export async function captureCell(browser: Browser, base: string, recipe: Recipe, shot: Shot, row: Row): Promise<Cell | null> {
  if (!appliesTo(shot, row)) return null
  const viewport = VIEWPORTS[row.viewport]
  const phone = row.viewport === "mobile"
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: SCALE,
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: "reduce",
  })
  try {
    await context.addInitScript(`(${hideFixtureLabels.toString()})()`)
    const page = await context.newPage()
    await page.goto(fixtureUrl(base, recipe, row.theme, shot))
    await settle(page)
    await (shot.on ?? shot.crop)(page).first().scrollIntoViewIfNeeded()
    await act(page, shot)
    for (const find of shot.also ?? []) await find(page).first().waitFor({ state: "visible", timeout: WAIT_FOR_POPUP }).catch(() => undefined)
    await settle(page)
    const size = { width: viewport.width, height: viewport.height }
    const fullscreen = shot.fullscreen === true || (shot.fullscreen === "mobile" && phone)
    const pad = fullscreen ? 0 : shot.pad ?? PAD
    let area = fullscreen ? { x: 0, y: 0, ...size } : union(await regions(page, shot))
    if (!area) throw new Error(`the ${recipe.name} is not on the page`)
    const overflow = Math.min(area.y + area.height + pad - size.height, area.y - pad)
    if (!fullscreen && overflow > 0) {
      await page.mouse.wheel(0, overflow)
      await settle(page)
      area = union(await regions(page, shot)) ?? area
    }
    const clip = padded(area, pad, size)
    const png = await page.screenshot({ clip })
    return { png, width: clip.width, height: clip.height, fullscreen }
  } finally {
    await context.close()
  }
}

function escape(text: string) {
  return text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`)
}

export async function composeSheet(browser: Browser, title: string, columns: string[], rows: string[], cells: (Cell | null)[][]) {
  const room = (SHEET_WIDTH - ROW_LABEL_WIDTH) / columns.length - 16
  const fit = (cell: Cell) => Math.min(MAX_ZOOM, room / cell.width, MAX_CELL_HEIGHT / cell.height)
  const inline = cells.flat().filter((cell): cell is Cell => Boolean(cell && !cell.fullscreen))
  const shared = inline.length ? Math.min(...inline.map(fit)) : 1
  const zoomOf = (cell: Cell) => (cell.fullscreen ? fit(cell) : shared)
  const head = columns.map((column) => `<th>${escape(column)}</th>`).join("")
  const body = rows
    .map((label, r) => {
      const tds = cells[r]!.map((cell) =>
        cell
          ? `<td><img src="data:image/png;base64,${cell.png.toString("base64")}" width="${Math.round(cell.width * zoomOf(cell))}" height="${Math.round(cell.height * zoomOf(cell))}"></td>`
          : `<td class="none">Not on mobile</td>`
      ).join("")
      return `<tr><th class="row">${escape(label)}</th>${tds}</tr>`
    })
    .join("")
  const html = `<!doctype html><html><head><style>
    body { margin: 0; background: #fff; color: #171717; font: 13px/1.35 -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
    #sheet { display: inline-block; padding: 20px 24px 24px; }
    h1 { margin: 0 0 12px; font-size: 18px; font-weight: 600; }
    table { border-collapse: separate; border-spacing: 12px 10px; margin: -10px -12px; }
    th { font-weight: 600; text-align: left; vertical-align: bottom; color: #404040; }
    th.row { width: ${ROW_LABEL_WIDTH - 12}px; vertical-align: middle; }
    td { vertical-align: middle; }
    img { display: block; border: 1px solid #e5e5e5; border-radius: 6px; image-rendering: auto; }
    td.none { color: #a3a3a3; font-style: italic; }
  </style></head><body><div id="sheet"><h1>${escape(title)}</h1><table><tr><th></th>${head}</tr>${body}</table></div></body></html>`
  const page = await browser.newPage({ deviceScaleFactor: SCALE, viewport: { width: SHEET_WIDTH + 200, height: 600 } })
  try {
    await page.setContent(html)
    await page.evaluate(() => Promise.all(Array.from(document.images, (image) => image.decode())))
    return await page.locator("#sheet").screenshot()
  } finally {
    await page.close()
  }
}
