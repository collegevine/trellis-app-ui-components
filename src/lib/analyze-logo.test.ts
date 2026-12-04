import { describe, expect, it } from "vitest"

import { checkSize, inkBounds } from "./analyze-logo.js"

type Rgba = [number, number, number, number]

const CLEAR: Rgba = [0, 0, 0, 0]
const NAVY: Rgba = [20, 30, 70, 255]
const PAPER: Rgba = [255, 255, 255, 255]
const RED: Rgba = [196, 18, 48, 255]
const BLACK: Rgba = [12, 12, 14, 255]

function image(width: number, height: number, fill: Rgba, ink: Rgba, box: [number, number, number, number]) {
  const pixels = new Uint8ClampedArray(width * height * 4)
  const [left, top, right, bottom] = box
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const color = x >= left && x <= right && y >= top && y <= bottom ? ink : fill
      pixels.set(color, (y * width + x) * 4)
    }
  }
  return pixels
}

describe("inkBounds", () => {
  it("finds the edges of the logo inside the empty space of a clear file", () => {
    const bounds = inkBounds(image(100, 40, CLEAR, RED, [10, 12, 89, 27]), 100, 40)
    expect(bounds).toMatchObject({ left: 10, top: 12, right: 89, bottom: 27, background: null })
  })

  it("treats a solid background around the logo as empty space", () => {
    const bounds = inkBounds(image(100, 40, PAPER, NAVY, [20, 5, 79, 34]), 100, 40)
    expect(bounds).toMatchObject({ left: 20, top: 5, right: 79, bottom: 34, background: [255, 255, 255] })
  })

  it("finds nothing in an empty file", () => {
    expect(inkBounds(image(10, 10, CLEAR, CLEAR, [0, 0, 9, 9]), 10, 10)).toBeNull()
  })
})

describe("checkSize", () => {
  it("checks a small copy at its own size and never enlarges it", () => {
    expect(checkSize(1200, 60)).toEqual({ width: 1200, height: 60 })
  })

  it("shrinks a tall image to the check height and keeps its shape", () => {
    expect(checkSize(3000, 1000)).toEqual({ width: 1200, height: 400 })
  })
})
