/**
 * The room for a school logo in one place in the app frame, in pixels.
 */
export interface LogoSpace {
  /**
   * The area, in square pixels, that every logo covers in this place. It makes
   * logos of different shapes appear with the same visual weight, i.e. the
   * same visual prominence or heaviness. For example, a wide logo gets less
   * height and a narrow logo gets more height.
   */
  area: number
  /** The minimum height at which a logo still reads. */
  minHeight: number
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
  let height = Math.min(space.maxHeight, Math.max(space.minHeight, ideal))
  if (height * ratio > space.maxWidth) height = space.maxWidth / ratio
  return {
    width: Math.round(height * ratio),
    height: Math.round(height),
  }
}
