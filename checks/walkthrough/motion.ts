import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import type { Browser, Page } from "playwright-core"

import { settle } from "../browser.ts"
import { padded, union, type Box } from "./box.ts"
import { hideFixtureLabels, installOverlay } from "./overlay.ts"
import { fixtureUrl, focusFromKeyboard, type Find, type Recipe, type Theme } from "./recipes.ts"

export interface Point {
  x: number
  y: number
}

export type Target = Find | Point

export interface Recorder {
  page: Page
  move(target: Target): Promise<void>
  click(target: Target): Promise<void>
  swipe(target: Find, dx: number, dy: number): Promise<void>
  key(key: string): Promise<void>
  type(text: string): Promise<void>
  hold(ms: number): Promise<void>
}

interface Frame {
  data: Buffer
  time: number
}

export type Way = "pointer" | "keyboard"

const VIEWPORT = { width: 1280, height: 800 }
const GIF_WIDTH = 640
const FPS = 20
const PAD = 24
const MOVE_MS = 360
const STEP_MS = 16
const CLICK_MS = 90
const TYPE_MS = 120
const LEAD_IN_MS = 400
const LOOK_MS = 250
const POINTER_OFFSETS = [
  { x: -48, y: 44 },
  { x: 0, y: 64 },
  { x: -140, y: 24 },
  { x: 0, y: -44 },
]

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)

async function boxOf(page: Page, find: Find): Promise<Box[]> {
  const boxes = await Promise.all((await find(page).all()).map((element) => element.boundingBox().catch(() => null)))
  return boxes.filter((box): box is Box => Boolean(box && box.width > 0 && box.height > 0))
}

function recorder(page: Page, start: Point, onStep: () => Promise<void>): Recorder {
  let at = start
  const pointOf = async (target: Target): Promise<Point> => {
    if (typeof target !== "function") return target
    const [box] = await boxOf(page, (p) => target(p).first())
    if (!box) throw new Error("a target of the recording is not on the page")
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  const glide = async (to: Point) => {
    const steps = Math.round(MOVE_MS / STEP_MS)
    const from = at
    for (let i = 1; i <= steps; i++) {
      const t = ease(i / steps)
      await page.mouse.move(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t)
      await page.waitForTimeout(STEP_MS)
    }
    at = to
  }
  return {
    page,
    async move(target) {
      await glide(await pointOf(target))
      await onStep()
    },
    async click(target) {
      await glide(await pointOf(target))
      await page.mouse.down()
      await page.waitForTimeout(CLICK_MS)
      await page.mouse.up()
      await onStep()
    },
    async swipe(target, dx, dy) {
      const from = await pointOf(target)
      await glide(from)
      await page.mouse.down()
      await glide({ x: from.x + dx, y: from.y + dy })
      await page.mouse.up()
      await onStep()
    },
    async key(key) {
      await page.keyboard.press(key)
      await onStep()
    },
    async type(text) {
      for (const character of text) {
        await page.keyboard.press(character)
        await page.waitForTimeout(TYPE_MS)
      }
      await onStep()
    },
    async hold(ms) {
      for (let left = ms; left > 0; left -= LOOK_MS) {
        await page.waitForTimeout(Math.min(LOOK_MS, left))
        await onStep()
      }
    },
  }
}

async function openPage(browser: Browser, base: string, recipe: Recipe, theme: Theme) {
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: "no-preference" })
  await context.addInitScript(`(${installOverlay.toString()})()`)
  await context.addInitScript(`(${hideFixtureLabels.toString()})()`)
  const page = await context.newPage()
  await page.goto(fixtureUrl(base, recipe, theme))
  await settle(page)
  return page
}

async function startPoint(page: Page, recipe: Recipe): Promise<Point> {
  const [trigger] = await boxOf(page, (p) => anchorOf(recipe)(p).first())
  if (!trigger) throw new Error(`the ${recipe.name} is not on the page`)
  const candidates = POINTER_OFFSETS.map((offset) => ({
    x: Math.min(VIEWPORT.width - 24, Math.max(24, trigger.x + trigger.width / 2 + offset.x)),
    y: Math.min(VIEWPORT.height - 24, Math.max(24, (offset.y > 0 ? trigger.y + trigger.height : trigger.y) + offset.y)),
  }))
  const quiet = await page.evaluate(
    (points) =>
      points.findIndex(({ x, y }) => !document.elementFromPoint(x, y)?.closest("button, a, input, label, [role], [tabindex]")),
    candidates
  )
  return candidates[Math.max(0, quiet)]!
}

function anchorOf(recipe: Recipe): Find {
  return recipe.motion!.anchor ?? recipe.motion!.regions[0]!
}

async function prepare(page: Page, recipe: Recipe, way: Way): Promise<Point> {
  await anchorOf(recipe)(page).first().scrollIntoViewIfNeeded()
  const start = await startPoint(page, recipe)
  if (way === "keyboard") await focusFromKeyboard(page, recipe.motion!.keyboard.start(page).first())
  else await page.mouse.move(start.x, start.y)
  await settle(page)
  return start
}

async function measure(browser: Browser, base: string, recipe: Recipe, theme: Theme, way: Way): Promise<Box | null> {
  const motion = recipe.motion!
  if (motion.fullscreen) return { x: 0, y: 0, ...VIEWPORT }
  const page = await openPage(browser, base, recipe, theme)
  try {
    const seen: Box[] = []
    const look = async () => {
      for (const region of motion.regions) seen.push(...(await boxOf(page, region)))
    }
    const start = await prepare(page, recipe, way)
    await look()
    if (way === "pointer" && !motion.anchor) seen.push({ ...start, width: 22, height: 22 })
    await motion[way].run(recorder(page, start, look))
    const area = union(seen)
    return area && padded(area, PAD, VIEWPORT)
  } finally {
    await page.context().close()
  }
}

async function capture(browser: Browser, base: string, recipe: Recipe, theme: Theme, way: Way, crop: Box) {
  const page = await openPage(browser, base, recipe, theme)
  try {
    const start = await prepare(page, recipe, way)
    await page.evaluate(
      ({ right, bottom }) => window.__overlay.placeKeys(right, bottom),
      { right: VIEWPORT.width - crop.x - crop.width + 8, bottom: VIEWPORT.height - crop.y - crop.height + 8 }
    )
    const cdp = await page.context().newCDPSession(page)
    const frames: Frame[] = []
    cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
      frames.push({ data: Buffer.from(data, "base64"), time: metadata.timestamp ?? Date.now() / 1000 })
      cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => undefined)
    })
    await page.evaluate(() => window.__overlay.clearKeys())
    await cdp.send("Page.startScreencast", { format: "png", everyNthFrame: 1 })
    await page.evaluate(() => window.__overlay.repaint())
    await page.waitForTimeout(LEAD_IN_MS)
    await recipe.motion![way].run(recorder(page, start, async () => undefined))
    const end = Date.now() / 1000
    await cdp.send("Page.stopScreencast")
    return { frames, end }
  } finally {
    await page.context().close()
  }
}

function encode(frames: Frame[], end: number, crop: Box, out: string, ffmpeg: string) {
  if (!frames.length) throw new Error("the recording has no frames")
  const dir = mkdtempSync(join(tmpdir(), "walkthrough-"))
  try {
    const list: string[] = []
    frames.forEach((frame, index) => {
      const name = `f${String(index).padStart(5, "0")}.png`
      writeFileSync(join(dir, name), frame.data)
      const next = frames[index + 1]?.time ?? end
      list.push(`file '${name}'`, `duration ${Math.max(0.01, next - frame.time).toFixed(3)}`)
    })
    list.push(list.at(-2)!)
    writeFileSync(join(dir, "list.txt"), list.join("\n"))
    const scale = crop.width > GIF_WIDTH ? `,scale=${GIF_WIDTH}:-2:flags=lanczos` : ""
    const filter = `crop=${crop.width}:${crop.height}:${crop.x}:${crop.y},fps=${FPS}${scale},split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`
    execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt", "-vf", filter, "-loop", "0", out], { cwd: dir })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

export async function recordMotions(browser: Browser, base: string, recipe: Recipe, theme: Theme, outs: Record<Way, string>, ffmpeg: string) {
  const ways = Object.keys(outs) as Way[]
  const crops = await Promise.all(ways.map((way) => measure(browser, base, recipe, theme, way)))
  const crop = union(crops.filter((each): each is Box => Boolean(each)))
  if (!crop) throw new Error(`the ${recipe.name} never showed on the page`)
  for (const way of ways) {
    const { frames, end } = await capture(browser, base, recipe, theme, way, crop)
    encode(frames, end, crop, outs[way], ffmpeg)
  }
}
