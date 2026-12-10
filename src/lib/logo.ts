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

export interface LogoSize {
  width: number
  height: number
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
  return {
    width: Math.round(height * aspectRatio),
    height: Math.round(height),
  }
}
