import type { SchoolLogo } from "../components/app-frame.js"
import { luminanceContrast, parseHex, rgbLuminance } from "./color.js"

export type LogoTone = "white" | "black" | "color"

export interface LogoColors {
  background: Rgb | null
  tone: LogoTone
}

export interface LogoAnalysis {
  logo: SchoolLogo
  aspectRatio: number
  tone: LogoTone
  readsOnDark: boolean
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
 * The solid background of the image, if it has one, and whether the check
 * considers the logo white, black or in color.
 */
export function readLogoColors(pixels: Uint8ClampedArray, width: number, height: number): LogoColors | null {
  const background = solidCorner(pixels, width, height)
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
    }
  }
  if (ink === 0) return null
  const tone: LogoTone =
    whiteInk / ink >= WHITE_SHARE ? "white" : blackInk / ink >= BLACK_SHARE ? "black" : "color"
  return { background, tone }
}

const DARK_TAB = "#35363a"
const DARK_TAB_CONTRAST = 3
const READABLE_SHARE = 0.5

export function readsOnDark(pixels: Uint8ClampedArray, colors: LogoColors) {
  const tab = rgbLuminance(parseHex(DARK_TAB))
  let ink = 0
  let readable = 0
  for (let i = 0; i < pixels.length; i += 4) {
    if (isClear(pixels, i, colors.background)) continue
    ink++
    if (luminanceContrast(rgbLuminance(pixelColor(pixels, i)), tab) >= DARK_TAB_CONTRAST) readable++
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
 * The check reads the logo's pixels to determine:
 *
 * - The tone of the logo: white, black or in color. The logo version picker
 *   uses the tone to ensure that the logo stands out from the frame behind it.
 *   For example, a white logo never appears on a light frame, and a black logo
 *   never appears on a dark frame.
 * - Whether the logo has a solid background. If it does, the check creates a
 *   version of the logo with that background removed, and the frame displays
 *   that version instead of the original. If it does not, the frame displays
 *   the original.
 * - Whether the logo stands out on a dark browser tab, which determines
 *   whether this version of the logo may be used as the favicon on dark
 *   browser tabs. If no version stands out, the favicon on dark tabs uses the
 *   same version as on light tabs.
 *
 * The analysis also calculates the logo's aspect ratio, which is used to
 * choose the version of the logo that fits best in the place where it is
 * displayed.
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
      const colors = readLogoColors(pixels, width, height)
      if (!colors) return null
      let cleanSrc: string | null = null
      if (colors.background) {
        const clean = context.getImageData(0, 0, width, height)
        clearBackground(clean.data, colors.background)
        const out = document.createElement("canvas")
        out.width = width
        out.height = height
        out.getContext("2d")?.putImageData(clean, 0, 0)
        cleanSrc = out.toDataURL("image/png")
      }
      return {
        logo,
        aspectRatio: logo.width / logo.height,
        tone: colors.tone,
        readsOnDark: readsOnDark(pixels, colors),
        cleanSrc,
      }
    })().catch(() => null)
    cache.set(logo.src, pending)
  }
  return pending.then((analysis) => (analysis ? { ...analysis, logo } : null))
}
