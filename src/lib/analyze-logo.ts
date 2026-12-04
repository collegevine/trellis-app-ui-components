import type { SchoolLogo } from "../components/app-frame.js"

export type LogoTone = "white" | "black" | "color"

export interface InkBounds {
  left: number
  top: number
  right: number
  bottom: number
  background: [number, number, number] | null
  tone: LogoTone
}

export interface Crop {
  x: number
  y: number
  width: number
  height: number
}

export interface LogoAnalysis {
  logo: SchoolLogo
  ratio: number
  tone: LogoTone
  crop: Crop
  cleanSrc: string | null
}

const CLEAR_ALPHA = 12
const BACKGROUND_DISTANCE = 36
const WHITE_CHANNEL = 180
const WHITE_SHARE = 0.5
const BLACK_CHANNEL = 80
const BLACK_SHARE = 0.7
const MAX_CHECK_HEIGHT = 400
const cache = new Map<string, Promise<LogoAnalysis | null>>()

function channel(pixels: Uint8ClampedArray, i: number) {
  return pixels[i] ?? 0
}

function distance(pixels: Uint8ClampedArray, i: number, color: [number, number, number]) {
  return (
    Math.abs(channel(pixels, i) - color[0]) +
    Math.abs(channel(pixels, i + 1) - color[1]) +
    Math.abs(channel(pixels, i + 2) - color[2])
  )
}

function solidCorner(pixels: Uint8ClampedArray, width: number, height: number): [number, number, number] | null {
  const corners = [0, width - 1, (height - 1) * width, height * width - 1].map((p) => p * 4)
  const first = corners[0] ?? 0
  const color: [number, number, number] = [channel(pixels, first), channel(pixels, first + 1), channel(pixels, first + 2)]
  const same = corners.every(
    (i) =>
      channel(pixels, i + 3) > 200 &&
      distance(pixels, i, color) + Math.abs(channel(pixels, i + 3) - channel(pixels, first + 3)) < 24
  )
  return same ? color : null
}

function clearBackground(pixels: Uint8ClampedArray, background: [number, number, number]) {
  for (let i = 0; i < pixels.length; i += 4) {
    if (distance(pixels, i, background) <= BACKGROUND_DISTANCE) pixels[i + 3] = 0
  }
}

export function inkBounds(pixels: Uint8ClampedArray, width: number, height: number): InkBounds | null {
  const background = solidCorner(pixels, width, height)
  let top = height
  let bottom = -1
  let left = width
  let right = -1
  let ink = 0
  let whiteInk = 0
  let blackInk = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4
      if (channel(pixels, i + 3) <= CLEAR_ALPHA) continue
      if (background && distance(pixels, i, background) <= BACKGROUND_DISTANCE) continue
      ink++
      if (Math.min(channel(pixels, i), channel(pixels, i + 1), channel(pixels, i + 2)) > WHITE_CHANNEL) whiteInk++
      if (Math.max(channel(pixels, i), channel(pixels, i + 1), channel(pixels, i + 2)) < BLACK_CHANNEL) blackInk++
      if (y < top) top = y
      if (y > bottom) bottom = y
      if (x < left) left = x
      if (x > right) right = x
    }
  }
  if (bottom < 0) return null
  const tone: LogoTone =
    whiteInk / ink >= WHITE_SHARE ? "white" : blackInk / ink >= BLACK_SHARE ? "black" : "color"
  return { left, top, right, bottom, background, tone }
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.decoding = "async"
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${src}`))
    image.src = src
  })
}

export function checkSize(width: number, height: number) {
  const scale = Math.min(1, MAX_CHECK_HEIGHT / height)
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

export function analyzeLogo(logo: SchoolLogo): Promise<LogoAnalysis | null> {
  let pending = cache.get(logo.src)
  if (!pending) {
    pending = (async (): Promise<LogoAnalysis | null> => {
      if (!logo.width || !logo.height) return null
      const image = await loadImage(logo.src)
      const { width, height } = checkSize(logo.width, logo.height)
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext("2d", { willReadFrequently: true })
      if (!context) return null
      context.drawImage(image, 0, 0, width, height)
      const pixels = context.getImageData(0, 0, width, height).data
      const bounds = inkBounds(pixels, width, height)
      if (!bounds) return null
      const inkWidth = bounds.right - bounds.left + 1
      const inkHeight = bounds.bottom - bounds.top + 1
      let cleanSrc: string | null = null
      if (bounds.background) {
        const cropped = context.getImageData(bounds.left, bounds.top, inkWidth, inkHeight)
        clearBackground(cropped.data, bounds.background)
        const out = document.createElement("canvas")
        out.width = inkWidth
        out.height = inkHeight
        out.getContext("2d")?.putImageData(cropped, 0, 0)
        cleanSrc = out.toDataURL("image/png")
      }
      return {
        logo,
        ratio: inkWidth / inkHeight,
        tone: bounds.tone,
        crop: {
          x: bounds.left / width,
          y: bounds.top / height,
          width: inkWidth / width,
          height: inkHeight / height,
        },
        cleanSrc,
      }
    })().catch(() => null)
    cache.set(logo.src, pending)
  }
  return pending.then((analysis) => (analysis ? { ...analysis, logo } : null))
}
