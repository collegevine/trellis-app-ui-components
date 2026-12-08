import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router"
import { describe, expect, it } from "vitest"

import { AppFrame, type FrameSchool, type SchoolLogo } from "./app-frame.js"

const SEAL: SchoolLogo = {
  src: "/brand/seal.png",
  width: 400,
  height: 400,
  faviconSrc: "/brand/seal-favicon.png",
  background: "light",
}
const ONE_LINE: SchoolLogo = {
  src: "/brand/one-line.png",
  width: 1200,
  height: 230,
  faviconSrc: "/brand/one-line-favicon.png",
  background: "light",
}
const NEARLY_SQUARE: SchoolLogo = {
  src: "/brand/stacked.png",
  width: 440,
  height: 400,
  faviconSrc: "/brand/stacked-favicon.png",
  background: "light",
}
const DARK_SEAL: SchoolLogo = { ...SEAL, src: "/brand/seal-dark.png", faviconSrc: "/brand/seal-dark-favicon.png", background: "dark" }

function monza(logos: SchoolLogo[]): FrameSchool {
  return { name: "Monza University", primaryColor: "#7a1f2b", logos }
}

function iconLinks(element: React.ReactElement) {
  const html = renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>)
  return [...html.matchAll(/<link rel="icon"[^>]*>/g)].map(([tag]) => ({
    href: tag.match(/href="([^"]*)"/)?.[1] ?? null,
    media: tag.match(/media="([^"]*)"/)?.[1] ?? null,
  }))
}

function faviconIn(element: React.ReactElement) {
  return iconLinks(element)[0]?.href ?? null
}

describe("AppFrame favicon", () => {
  it("puts the favicon of the school's logo in the page that the server sends", () => {
    expect(faviconIn(<AppFrame school={monza([ONE_LINE, SEAL])} step="low" />)).toBe("/brand/seal-favicon.png")
  })

  it("picks the logo closest in shape to a square when several are square enough", () => {
    expect(faviconIn(<AppFrame school={monza([NEARLY_SQUARE, SEAL])} step="low" />)).toBe("/brand/seal-favicon.png")
  })

  it("shows the CollegeVine logo when every logo is too wide for a favicon", () => {
    expect(faviconIn(<AppFrame school={monza([ONE_LINE])} step="high" />)).toMatch(/^data:image\/svg\+xml,/)
  })

  it("shows the CollegeVine logo when the logo has no favicon or no size", () => {
    const { faviconSrc: _faviconSrc, ...noFavicon } = SEAL
    const { width: _width, height: _height, ...noSize } = SEAL
    expect(faviconIn(<AppFrame school={monza([noFavicon])} step="low" />)).toMatch(/^data:image\/svg\+xml,/)
    expect(faviconIn(<AppFrame school={monza([noSize])} step="low" />)).toMatch(/^data:image\/svg\+xml,/)
  })

  it("uses a logo for light backgrounds, not one for dark backgrounds", () => {
    expect(faviconIn(<AppFrame school={monza([DARK_SEAL])} step="low" />)).toMatch(/^data:image\/svg\+xml,/)
  })

  it("shows the favicon on a form page with no frame, and in an app with no school brand", () => {
    expect(faviconIn(<AppFrame school={monza([SEAL])} step="medium" layout="plain" />)).toBe("/brand/seal-favicon.png")
    expect(faviconIn(<AppFrame appName="Admissions dashboard" />)).toMatch(/^data:image\/svg\+xml,/)
  })

  it("adds the favicon of the school's logo for dark backgrounds, for dark browser tabs", () => {
    expect(iconLinks(<AppFrame school={monza([SEAL, DARK_SEAL])} step="low" />)).toEqual([
      { href: "/brand/seal-favicon.png", media: "(prefers-color-scheme: light)" },
      { href: "/brand/seal-dark-favicon.png", media: "(prefers-color-scheme: dark)" },
    ])
  })
})
