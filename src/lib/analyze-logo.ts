import type { SchoolLogo } from "../components/app-frame.js"
import { luminanceContrast, parseHex, rgbLuminance } from "./color.js"

export type LogoTone = "white" | "black" | "color"

export interface InkBounds {
  left: number
  top: number
  right: number
  bottom: number
  background: Rgb | null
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
  readsOnDark: boolean
  crop: Crop
  cleanSrc: string | null
}

/** Opacity, out of 255, at or below which a pixel is empty space. Smoothed edges leave faint pixels that are not part of the logo. */
const CLEAR_ALPHA = 12
/** How close a pixel's color must be to a solid background, summed over red, green and blue, to count as background. It absorbs compression noise. */
const BACKGROUND_DISTANCE = 36
/** The check considers a logo white when at least WHITE_SHARE of its visible pixels have every color value above WHITE_CHANNEL. */
const WHITE_CHANNEL = 180
const WHITE_SHARE = 0.5
/** The check considers a logo black when at least BLACK_SHARE of its visible pixels have every color value below BLACK_CHANNEL. */
const BLACK_CHANNEL = 80
const BLACK_SHARE = 0.7
/**
 * The check is designed to read images at this height or less. If an image
 * arrives taller than this, the check scales it down to this height before
 * running. The platform's small copies of logos are at most this height.
 */
const MAX_CHECK_HEIGHT = 400
const cache = new Map<string, Promise<LogoAnalysis | null>>()

type Rgb = [number, number, number]

function pixelColor(pixels: Uint8ClampedArray, i: number): Rgb {
  return [pixels[i] ?? 0, pixels[i + 1] ?? 0, pixels[i + 2] ?? 0]
}

function pixelOpacity(pixels: Uint8ClampedArray, i: number) {
  return pixels[i + 3] ?? 0
}

function colorDistance(pixels: Uint8ClampedArray, i: number, color: Rgb) {
  const [red, green, blue] = pixelColor(pixels, i)
  return Math.abs(red - color[0]) + Math.abs(green - color[1]) + Math.abs(blue - color[2])
}

function isBackground(pixels: Uint8ClampedArray, i: number, background: Rgb) {
  return colorDistance(pixels, i, background) <= BACKGROUND_DISTANCE
}

function isClear(pixels: Uint8ClampedArray, i: number, background: Rgb | null) {
  return pixelOpacity(pixels, i) <= CLEAR_ALPHA || (background !== null && isBackground(pixels, i, background))
}

/**
 * The background color of a file with a solid background, such as a JPEG.
 * Such a file has the same opaque color in all four corners. If the logo
 * touches a corner, the corners' colors won't all match, so the check
 * determines that none of the logo's colors are background colors.
 */
function solidCorner(pixels: Uint8ClampedArray, width: number, height: number): Rgb | null {
  const corners = [0, width - 1, (height - 1) * width, height * width - 1].map((p) => p * 4)
  const first = corners[0] ?? 0
  const color = pixelColor(pixels, first)
  const same = corners.every(
    (i) =>
      pixelOpacity(pixels, i) > 200 &&
      colorDistance(pixels, i, color) + Math.abs(pixelOpacity(pixels, i) - pixelOpacity(pixels, first)) < 24
  )
  return same ? color : null
}

/** Makes a solid background clear, so a logo with a white background sits directly on a colored background. */
function clearBackground(pixels: Uint8ClampedArray, background: Rgb) {
  for (let i = 0; i < pixels.length; i += 4) {
    if (isBackground(pixels, i, background)) pixels[i + 3] = 0
  }
}

/**
 * The visible part of the logo, and whether the check considers it white,
 * black or in color. The tone decides where a version can appear: a white
 * logo never lands on a light background.
 */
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
      if (isClear(pixels, i, background)) continue
      ink++
      const color = pixelColor(pixels, i)
      if (Math.min(...color) > WHITE_CHANNEL) whiteInk++
      if (Math.max(...color) < BLACK_CHANNEL) blackInk++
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

const DARK_TAB = "#35363a"
const DARK_TAB_CONTRAST = 3
const READABLE_SHARE = 0.5

export function readsOnDark(pixels: Uint8ClampedArray, width: number, bounds: InkBounds) {
  const tab = rgbLuminance(parseHex(DARK_TAB))
  let ink = 0
  let readable = 0
  for (let y = bounds.top; y <= bounds.bottom; y++) {
    for (let x = bounds.left; x <= bounds.right; x++) {
      const i = (y * width + x) * 4
      if (isClear(pixels, i, bounds.background)) continue
      ink++
      if (luminanceContrast(rgbLuminance(pixelColor(pixels, i)), tab) >= DARK_TAB_CONTRAST) readable++
    }
  }
  return ink > 0 && readable / ink >= READABLE_SHARE
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.decoding = "async"
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${src}`))
    image.src = src
  })
}

/**
 * The size at which the check reads an image. A copy is read at its own size,
 * because enlarging it adds pixels that the check must read without adding
 * detail to the image.
 */
export function checkSize(width: number, height: number) {
  const scale = Math.min(1, MAX_CHECK_HEIGHT / height)
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

/**
 * Runs the whole check on one version of the logo and returns four results:
 *
 * - The visible area: where the logo sits inside the image, as fractions of
 *   its width and height. The frame uses it to cut away any padding that is
 *   left.
 * - The shape: the visible area's width divided by its height. The sizing
 *   uses it to give logos of different shapes the same visual weight, and the
 *   version picker uses it to choose a one-line or a stacked logo.
 * - The tone: white, black or in color. The picker uses it so that a white
 *   logo never appears on a light background.
 * - A clean version: only for a logo with a solid background, a new image
 *   with that background made clear. The frame shows it instead of the
 *   original.
 *
 * It checks each address once and reuses the result.
 */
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
        readsOnDark: readsOnDark(pixels, width, bounds),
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
