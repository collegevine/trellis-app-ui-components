import type { SchoolLogo } from "../components/app-frame.js"
import type { LogoAnalysis, LogoTone } from "./analyze-logo.js"

/**
 * The space for a school logo in one place in the app frame, in pixels.
 */
export interface LogoSpace {
  /**
   * The target area, in square pixels, for every logo to take up when it is
   * displayed in this place. The goal is to ensure consistency in the visual
   * weight, i.e. the visual prominence or heaviness, of different logos across
   * schools and apps. For example, a wide logo gets less height and a narrow
   * logo gets more height to compensate for their width.
   */
  area: number
  /**
   * This is the height below which a logo gets hard to read, based on design
   * judgment. The logo sizing logic keeps a logo at this height or taller in
   * most cases. The exception is a logo so wide that keeping it at this height
   * would make it wider than the maximum width. A logo that is too wide can
   * push its sibling elements out of their row or run past the edge of its
   * container, but a logo that is too short only gets harder to read, so the
   * maximum width matters more. Therefore, in that case, the logo's width
   * adheres to the maximum width, which causes the logo's height to drop below
   * this preferred minimum height.
   */
  preferredMinHeight: number
  /**
   * The maximum height of a logo. It ensures that a narrow logo, with a design
   * such as a seal or one that has elements stacked vertically, does not crowd
   * the top and bottom edges of its container.
   */
  maxHeight: number
  /**
   * The maximum width of a logo. It ensures that a wide logo, such as a long
   * wordmark, does not push its sibling elements out of their row or run past
   * the edge of its container.
   */
  maxWidth: number
}

export type LogoLook = "original" | "white" | "black"

export interface LogoSize {
  width: number
  height: number
  /**
   * Whether the logo fits into the space allotted for the logo in this place.
   * Specifically, whether the logo's height is at least the preferred minimum
   * height and its width is at most the maximum width of that space. A very
   * wide logo that had to shrink below the preferred minimum height does not
   * fit, so another version reads better.
   */
  fits: boolean
}

export interface LogoChoice {
  logo: SchoolLogo
  analysis: LogoAnalysis
  recolor: boolean
  size: LogoSize
}

/**
 * Sizes a logo with the given width-to-height ratio to cover the area of the
 * space, within its preferred minimum height and its maximum height. A logo so
 * wide that it would pass the maximum width shrinks to that width, even below
 * the preferred minimum height.
 */
export function calculateLogoDisplaySize(ratio: number, space: LogoSpace): LogoSize {
  const ideal = Math.sqrt(space.area / ratio)
  let height = Math.min(space.maxHeight, Math.max(space.preferredMinHeight, ideal))
  if (height * ratio > space.maxWidth) height = space.maxWidth / ratio
  const width = height * ratio
  return {
    width: Math.round(width),
    height: Math.round(height),
    fits: height >= space.preferredMinHeight && width <= space.maxWidth,
  }
}

/**
 * Picks the version of the school logo to show in one place of the app frame.
 * It first keeps the versions whose tone suits the frame's look: a white
 * version on the full-color frame, and a color or black version elsewhere.
 * When no version suits, it takes another version and marks it to be recolored.
 * Among the versions it keeps, it shows the widest one that still fits the
 * space, so a one-line logo gives way to a stacked logo where space is short.
 * When none fits, it shows the one that comes out tallest.
 */
export function pickBestLogoVersionForFrame(versions: LogoAnalysis[], space: LogoSpace, look: LogoLook): LogoChoice | null {
  if (versions.length === 0) return null
  const withTone = (tone: LogoTone) => versions.filter((v) => v.tone === tone)
  const preferred =
    look === "original"
      ? [withTone("color"), withTone("black")]
      : look === "white"
        ? [withTone("white")]
        : [withTone("black")]
  const matching = preferred.find((group) => group.length > 0)
  const nonWhite = versions.filter((v) => v.tone !== "white")
  const candidates = matching ?? (look === "white" || nonWhite.length === 0 ? versions : nonWhite)
  const recolor = !matching
  const sized = candidates.map((analysis) => ({ analysis, size: calculateLogoDisplaySize(analysis.ratio, space) }))
  const fitting = sized.filter((s) => s.size.fits)
  const pool = fitting.length > 0 ? fitting : sized
  const best = pool.reduce((a, b) =>
    fitting.length > 0 ? (b.analysis.ratio > a.analysis.ratio ? b : a) : b.size.height > a.size.height ? b : a
  )
  return { logo: best.analysis.logo, analysis: best.analysis, recolor, size: best.size }
}
