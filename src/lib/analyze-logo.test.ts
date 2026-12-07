// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest"

import { analyzeLogo, readLogoColors, readsOnDark, sizeOfLogoToAnalyze } from "./analyze-logo.js"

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

  it("marks a logo drawn in white", () => {
    const white = readLogoColors(image(60, 20, NAVY, PAPER, [5, 5, 54, 14]), 60, 20)
    const red = readLogoColors(image(60, 20, CLEAR, RED, [5, 5, 54, 14]), 60, 20)
    expect(white?.tone).toBe("white")
    expect(red?.tone).toBe("color")
  })

  it("marks a white logo whose soft edges blend into a dark background", () => {
    const pixels = image(60, 20, NAVY, [140, 143, 160, 255], [5, 5, 54, 14])
    for (let y = 7; y <= 12; y++) {
      for (let x = 7; x <= 52; x++) pixels.set(PAPER, (y * 60 + x) * 4)
    }
    expect(readLogoColors(pixels, 60, 20)?.tone).toBe("white")
  })

  it("does not mark a colored logo with white parts as white", () => {
    const pixels = image(60, 20, CLEAR, RED, [5, 5, 54, 14])
    for (let y = 5; y <= 7; y++) {
      for (let x = 5; x <= 54; x++) pixels.set(PAPER, (y * 60 + x) * 4)
    }
    expect(readLogoColors(pixels, 60, 20)?.tone).toBe("color")
  })

  it("marks a logo drawn in black", () => {
    expect(readLogoColors(image(60, 20, CLEAR, BLACK, [5, 5, 54, 14]), 60, 20)?.tone).toBe("black")
  })

  it("finds nothing in an empty file", () => {
    expect(readLogoColors(image(10, 10, CLEAR, CLEAR, [0, 0, 9, 9]), 10, 10)).toBeNull()
  })
})

describe("readsOnDark", () => {
  const GOLD: Rgba = [234, 170, 0, 255]
  const MID_NAVY: Rgba = [0, 33, 71, 255]
  function reads(ink: Rgba) {
    const pixels = image(40, 40, CLEAR, ink, [5, 5, 34, 34])
    const colors = readLogoColors(pixels, 40, 40)
    if (!colors) throw new Error("expected ink")
    return readsOnDark(pixels, colors)
  }

  it("passes a logo that stands out from a dark browser tab, such as a gold or white one", () => {
    expect(reads(GOLD)).toBe(true)
    expect(reads(PAPER)).toBe(true)
  })

  it("fails a navy or black logo, which a dark browser tab hides", () => {
    expect(reads(MID_NAVY)).toBe(false)
    expect(reads(BLACK)).toBe(false)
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
