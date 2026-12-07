import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router"
import { describe, expect, it } from "vitest"

import { AppFrame, type FrameSchool, type SchoolLogo } from "./app-frame.js"

const SEAL: SchoolLogo = {
  src: "/brand/seal.png",
  width: 400,
  height: 400,
  icon: "/brand/seal-icon.png",
  background: "light",
}
const ONE_LINE: SchoolLogo = {
  src: "/brand/one-line.png",
  width: 1200,
  height: 230,
  icon: "/brand/one-line-icon.png",
  background: "light",
}
const NEARLY_SQUARE: SchoolLogo = {
  src: "/brand/stacked.png",
  width: 440,
  height: 400,
  icon: "/brand/stacked-icon.png",
  background: "light",
}
const DARK_SEAL: SchoolLogo = { ...SEAL, src: "/brand/seal-dark.png", icon: "/brand/seal-dark-icon.png", background: "dark" }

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

function tabIconIn(element: React.ReactElement) {
  return iconLinks(element)[0]?.href ?? null
}

describe("AppFrame tab icon", () => {
  it("puts the square icon of the school's logo in the page that the server sends", () => {
    expect(tabIconIn(<AppFrame school={monza([ONE_LINE, SEAL])} step="low" />)).toBe("/brand/seal-icon.png")
  })

  it("picks the squarest logo when several are square enough", () => {
    expect(tabIconIn(<AppFrame school={monza([NEARLY_SQUARE, SEAL])} step="low" />)).toBe("/brand/seal-icon.png")
  })

  it("shows the CollegeVine mark when every logo is too wide for a tab", () => {
    expect(tabIconIn(<AppFrame school={monza([ONE_LINE])} step="high" />)).toMatch(/^data:image\/svg\+xml,/)
  })

  it("shows the CollegeVine mark when the logo has no icon copy or no size", () => {
    const { icon: _icon, ...noIcon } = SEAL
    const { width: _width, height: _height, ...noSize } = SEAL
    expect(tabIconIn(<AppFrame school={monza([noIcon])} step="low" />)).toMatch(/^data:image\/svg\+xml,/)
    expect(tabIconIn(<AppFrame school={monza([noSize])} step="low" />)).toMatch(/^data:image\/svg\+xml,/)
  })

  it("uses a logo for light backgrounds, not one for dark backgrounds", () => {
    expect(tabIconIn(<AppFrame school={monza([DARK_SEAL])} step="low" />)).toMatch(/^data:image\/svg\+xml,/)
  })

  it("shows the tab icon on a form page with no frame, and in an app with no school brand", () => {
    expect(tabIconIn(<AppFrame school={monza([SEAL])} step="medium" layout="plain" />)).toBe("/brand/seal-icon.png")
    expect(tabIconIn(<AppFrame appName="Admissions dashboard" />)).toMatch(/^data:image\/svg\+xml,/)
  })

  it("adds the square icon of the school's logo for dark backgrounds, for dark browser tabs", () => {
    expect(iconLinks(<AppFrame school={monza([SEAL, DARK_SEAL])} step="low" />)).toEqual([
      { href: "/brand/seal-icon.png", media: "(prefers-color-scheme: light)" },
      { href: "/brand/seal-dark-icon.png", media: "(prefers-color-scheme: dark)" },
    ])
  })
})
