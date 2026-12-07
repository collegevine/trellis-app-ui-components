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
  targetArea: number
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
   * The maximum display height allotted for a logo in this place. It ensures
   * that a narrow logo, with a design such as a seal or one that has elements
   * stacked vertically, does not crowd the top and bottom edges of its
   * container.
   */
  maxHeight: number
  /**
   * The maximum display width allotted for a logo in this place. It ensures
   * that a wide logo, such as a long wordmark, does not push its sibling
   * elements out of their row or run past the edge of its container.
   */
  maxWidth: number
}

export type LogoLook = "original" | "white" | "black"

export interface LogoSize {
  width: number
  height: number
  /**
   * Whether the logo fits into the space allotted for the logo in this place:
   * whether its height is at least the preferred minimum height.
   */
  fitsSpace: boolean
}

export interface LogoChoice {
  logo: SchoolLogo
  analysis: LogoAnalysis
  recolor: boolean
  size: LogoSize
}

/**
 * Calculates the size at which a logo is displayed in a given space, based on
 * the logo's aspect ratio and on the target area, preferred minimum
 * height, maximum height and maximum width of that space.
 */
export function calculateLogoDisplaySize(aspectRatio: number, space: LogoSpace): LogoSize {
  const ideal = Math.sqrt(space.targetArea / aspectRatio)
  let height = Math.min(space.maxHeight, Math.max(space.preferredMinHeight, ideal))
  if (height * aspectRatio > space.maxWidth) height = space.maxWidth / aspectRatio
  const width = height * aspectRatio
  return {
    width: Math.round(width),
    height: Math.round(height),
    fitsSpace: height >= space.preferredMinHeight,
  }
}

/**
 * Picks which version of the logo to display in one place of the app frame.
 * The function first looks for the versions whose tone suits the frame: on
 * the full-color frame, a white version if the school color is dark and a
 * black version if it is light; on the other frames, a colored or black
 * version. If no version has a tone that suits the frame, the function selects
 * another version and marks it to be recolored before it is displayed. Among
 * the versions that are good candidates, the function selects the version that
 * best fits the allotted space.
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
  const sized = candidates.map((analysis) => ({ analysis, size: calculateLogoDisplaySize(analysis.aspectRatio, space) }))
  const fitting = sized.filter((s) => s.size.fitsSpace)
  const pool = fitting.length > 0 ? fitting : sized
  const best = pool.reduce((a, b) =>
    fitting.length > 0 ? (b.analysis.aspectRatio > a.analysis.aspectRatio ? b : a) : b.size.height > a.size.height ? b : a
  )
  return { logo: best.analysis.logo, analysis: best.analysis, recolor, size: best.size }
}
