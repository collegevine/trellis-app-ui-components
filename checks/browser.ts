import { fileURLToPath } from "node:url"
import { chromium, type Browser, type Page } from "playwright-core"
import { preview } from "vite"

const ROOT = fileURLToPath(new URL("..", import.meta.url))
const PREVIEW_PORT = 4319
const READY_TIMEOUT = 15000

export interface Fixture {
  base: string
  browser: Browser
  close(): Promise<void>
}

export async function startFixture(): Promise<Fixture> {
  const server = await preview({ configFile: `${ROOT}checks/vite.config.ts`, logLevel: "error", preview: { host: "127.0.0.1", port: PREVIEW_PORT } })
  const base = server.resolvedUrls?.local[0] ?? `http://127.0.0.1:${PREVIEW_PORT}/`
  const browser = await chromium.launch()
  return {
    base,
    browser,
    async close() {
      await browser.close()
      await server.close()
    },
  }
}

export async function settle(page: Page) {
  await page.waitForFunction(
    () => {
      const logos = Array.from(document.querySelectorAll("[data-slot=app-frame-logo]"))
      if (logos.some((logo) => getComputedStyle(logo).visibility === "hidden")) return false
      const running = document.getAnimations().some((animation) => animation.playState === "running" && animation.effect?.getComputedTiming().iterations !== Infinity)
      return document.fonts.status === "loaded" && !running && Boolean(document.querySelector("#root > *"))
    },
    undefined,
    { timeout: READY_TIMEOUT, polling: 50 }
  )
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
}
