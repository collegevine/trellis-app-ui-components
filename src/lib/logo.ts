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
  /** The minimum height at which a logo still reads. */
  preferredMinHeight: number
  /** The maximum height, so that a square seal does not crowd the bar. */
  maxHeight: number
  /** The maximum width, so that a long wordmark leaves room for the rest of the bar. */
  maxWidth: number
}

export interface LogoSize {
  width: number
  height: number
}

/**
 * Sizes a logo with the given width-to-height ratio to cover the area of the
 * space, within its minimum and maximum heights. A logo so wide that it would
 * pass the maximum width shrinks to that width, even below the minimum height.
 */
export function logoSize(ratio: number, space: LogoSpace): LogoSize {
  const ideal = Math.sqrt(space.area / ratio)
  let height = Math.min(space.maxHeight, Math.max(space.preferredMinHeight, ideal))
  if (height * ratio > space.maxWidth) height = space.maxWidth / ratio
  return {
    width: Math.round(height * ratio),
    height: Math.round(height),
  }
}
