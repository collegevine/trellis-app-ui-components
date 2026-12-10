import { describe, expect, it } from "vitest"

import { calculateLogoDisplaySize, type LogoSpace } from "./logo.js"

const topEdge: LogoSpace = { targetArea: 28 * 28 * 5, preferredMinHeight: 16, maxHeight: 36, maxWidth: 240 }

describe("calculateLogoDisplaySize", () => {
  it("gives a wide logo and a compact logo about the same area", () => {
    const wide = calculateLogoDisplaySize(8, topEdge)
    const compact = calculateLogoDisplaySize(4, topEdge)
    expect(wide.height).toBeLessThan(compact.height)
    expect(Math.abs(wide.width * wide.height - compact.width * compact.height)).toBeLessThan(topEdge.targetArea * 0.05)
  })

  it("keeps a square logo within the tallest size of the space", () => {
    expect(calculateLogoDisplaySize(1, topEdge).height).toBe(topEdge.maxHeight)
  })

  it("shrinks a very wide logo to the width of the space, even below the smallest height", () => {
    const size = calculateLogoDisplaySize(22, topEdge)
    expect(size.width).toBeLessThanOrEqual(topEdge.maxWidth)
    expect(size.height).toBeLessThan(topEdge.preferredMinHeight)
  })
})
