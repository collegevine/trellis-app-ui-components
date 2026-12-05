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

export interface LogoSize {
  width: number
  height: number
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
  return {
    width: Math.round(height * ratio),
    height: Math.round(height),
  }
}
