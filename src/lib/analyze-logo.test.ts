// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest"

import { analyzeLogo, readLogoColors, sizeOfLogoToAnalyze } from "./analyze-logo.js"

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

describe("readLogoColors", () => {
  it("finds no solid background in a clear file", () => {
    expect(readLogoColors(image(100, 40, CLEAR, RED, [10, 12, 89, 27]), 100, 40)?.background).toBeNull()
  })

  it("finds the solid background around the logo", () => {
    expect(readLogoColors(image(100, 40, PAPER, NAVY, [20, 5, 79, 34]), 100, 40)?.background).toEqual([255, 255, 255])
  })

  it("finds nothing in an empty file", () => {
    expect(readLogoColors(image(10, 10, CLEAR, CLEAR, [0, 0, 9, 9]), 10, 10)).toBeNull()
  })
})

describe("sizeOfLogoToAnalyze", () => {
  it("analyzes a small copy at its own size and never enlarges it", () => {
    expect(sizeOfLogoToAnalyze(1200, 60)).toEqual({ width: 1200, height: 60 })
  })

  it("shrinks a tall image to the analysis height and keeps its shape", () => {
    expect(sizeOfLogoToAnalyze(3000, 1000)).toEqual({ width: 1200, height: 400 })
  })
})

describe("analyzeLogo", () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  function stubImage(pixels: Uint8ClampedArray) {
    vi.stubGlobal(
      "Image",
      class {
        onload: (() => void) | null = null
        set src(_: string) {
          queueMicrotask(() => this.onload?.())
        }
      }
    )
    const context = {
      drawImage: () => {},
      getImageData: (_x: number, _y: number, width: number, height: number) => ({
        data: width * height * 4 === pixels.length ? pixels : new Uint8ClampedArray(width * height * 4),
      }),
      putImageData: () => {},
    }
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D)
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:clean")
  }

  it("takes the logo's shape from its width and height, not from the padding in its pixels", async () => {
    stubImage(image(100, 40, CLEAR, RED, [10, 12, 89, 27]))
    const analysis = await analyzeLogo({ src: "/padded.png", width: 100, height: 40 })
    expect(analysis?.aspectRatio).toBe(2.5)
    expect(analysis).not.toHaveProperty("crop")
  })
})
