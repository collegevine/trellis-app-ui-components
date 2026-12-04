/**
 * The room for a school logo in one place in the app frame, in pixels.
 */
export interface LogoSpace {
  /**
   * The area that every logo covers in this place. A wide logo gets less
   * height and a compact logo more, so logos of different shapes look about
   * equally heavy.
   */
  area: number
  /** The smallest height at which a logo still reads. */
  minHeight: number
  /** The tallest that a compact logo grows, so that a square seal does not crowd the bar. */
  maxHeight: number
  /** The widest that a logo grows, so that a long wordmark leaves room for the rest of the bar. */
  maxWidth: number
}

export interface LogoSize {
  width: number
  height: number
}

/**
 * Sizes a logo with the given width-to-height ratio to cover the area of the
 * space, within its height limits. A logo so wide that it would pass the
 * widest size shrinks to that width, even below the smallest height.
 */
export function logoSize(ratio: number, space: LogoSpace): LogoSize {
  const ideal = Math.sqrt(space.area / ratio)
  let height = Math.min(space.maxHeight, Math.max(space.minHeight, ideal))
  if (height * ratio > space.maxWidth) height = space.maxWidth / ratio
  return {
    width: Math.round(height * ratio),
    height: Math.round(height),
  }
}
