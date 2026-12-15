import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router"
import { describe, expect, it } from "vitest"

import { frameColors, plainPageColor } from "../lib/branding.js"
import { AppFrame, AppFrameNavLink, type FrameSchool } from "./app-frame.js"

const northfield: FrameSchool = {
  name: "Northfield University",
  primaryColor: "#003da5",
  logos: [
    { src: "/logos/northfield.svg", background: "light" },
    { src: "/logos/northfield-dark.svg", background: "dark" },
  ],
}

const noLogo: FrameSchool = { name: "Monza University", primaryColor: "#7a1f2b", logos: [] }

const goldfield: FrameSchool = {
  name: "Goldfield College",
  primaryColor: "#ffcd00",
  logos: [
    { src: "/logos/goldfield.svg", background: "light" },
    { src: "/logos/goldfield-dark.svg", background: "dark" },
  ],
}

const redmond: FrameSchool = {
  name: "Redmond State University",
  primaryColor: "#c41230",
  logos: [{ src: "/logos/redmond.svg", showsName: true }],
}

function render(element: React.ReactElement, path = "/") {
  return renderToStaticMarkup(<MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>)
}

const nav = (
  <>
    <AppFrameNavLink to="/" end>
      Overview
    </AppFrameNavLink>
    <AppFrameNavLink to="/by-college">By college</AppFrameNavLink>
  </>
)

function logoTag(html: string) {
  return html.match(/<img [^>]*data-slot="app-frame-logo"[^>]*>/)?.[0] ?? ""
}

describe("AppFrame", () => {
  it("shows the school name where the logo goes when the school has no logo", () => {
    const top = render(
      <AppFrame school={noLogo} step="medium" appName="Deposit holds" nav={nav}>
        <p>Page</p>
      </AppFrame>
    )
    const header = top.match(/<header[\s\S]*<\/header>/)?.[0] ?? ""
    expect(header).toMatch(/^<header[^>]*><span[^>]*>Monza University<\/span>/)
    expect(header).toContain("w-px")
    expect(header).toContain("Deposit holds")
    const plain = render(
      <AppFrame school={noLogo} step="medium" layout="plain">
        <p>Form</p>
      </AppFrame>
    )
    expect(plain).toContain(">Monza University<")
    expect(plain.indexOf("Monza University")).toBeLessThan(plain.indexOf("<p>Form</p>"))
  })

  it("keeps positioned content inside the page, so that it cannot make the window scroll past the frame", () => {
    const html = render(
      <AppFrame appName="Admissions dashboard" nav={nav}>
        <p>Page</p>
      </AppFrame>
    )
    const page = html.match(/<div[^>]*data-slot="app-frame-page"[^>]*>/)?.[0] ?? ""
    expect(page).toMatch(/class="(?:[^"]*\s)?relative[\s"]/)
    expect(page).toContain("overflow-clip")
  })

  it("puts the logo, the app name and the nav in the top edge of the frame", () => {
    const html = render(
      <AppFrame school={northfield} step="medium" appName="Admissions dashboard" nav={nav}>
        <p>Page</p>
      </AppFrame>
    )
    const header = html.match(/<header[\s\S]*<\/header>/)?.[0] ?? ""
    expect(header).toContain("northfield.svg")
    expect(header).toContain("Admissions dashboard")
    expect(header).toContain("By college")
    expect(html).toMatch(/<main[^>]*>.*<p>Page<\/p>.*<\/main>/)
  })

  it("puts the nav down the left side with the left layout", () => {
    const html = render(
      <AppFrame school={northfield} step="medium" layout="left" appName="Admissions dashboard" nav={nav} />
    )
    const aside = html.match(/<aside[\s\S]*<\/aside>/)?.[0] ?? ""
    expect(aside).toContain("northfield.svg")
    expect(aside).toContain("By college")
    expect(html).not.toContain("<header")
  })

  it("sets the frame colors for the step", () => {
    const html = render(<AppFrame school={northfield} step="medium" />)
    expect(html).toContain(`--frame:${frameColors(northfield.primaryColor, "medium").frame}`)
    expect(html).toContain('data-step="medium"')
  })

  it.each(["top", "left"] as const)(
    "colors the page behind the app with the frame color in the %s layout, so overscroll shows the frame",
    (layout) => {
      const html = render(<AppFrame school={redmond} step="high" layout={layout} />)
      expect(html).toContain("<style>html{background-color:#c41230;scrollbar-gutter:auto}body{background-color:transparent}</style>")
    }
  )

  it("leaves the page behind the app alone in the plain layout", () => {
    expect(render(<AppFrame school={redmond} step="high" layout="plain" />)).not.toContain("<style>html{")
  })

  it("sizes a logo from its width and height, so a wide logo and a compact logo look equally heavy", () => {
    const sized = (width: number, height: number): FrameSchool => ({
      ...northfield,
      logos: [{ src: "/logos/northfield-web.png", width, height }],
    })
    const pixels = (tag: string, side: "width" | "height") => Number(tag.match(new RegExp(`${side}:(\\d+)px`))?.[1])

    const wide = logoTag(render(<AppFrame school={sized(800, 100)} step="low" />))
    const compact = logoTag(render(<AppFrame school={sized(400, 100)} step="low" />))

    expect(pixels(wide, "height")).toBeLessThan(pixels(compact, "height"))
    expect(pixels(wide, "width") * pixels(wide, "height")).toBeCloseTo(
      pixels(compact, "width") * pixels(compact, "height"),
      -2
    )
    expect(wide).not.toContain("visibility:hidden")
  })

  it("shows a logo without a size at once, at the fixed height", () => {
    const tag = logoTag(render(<AppFrame school={northfield} step="low" />))
    expect(tag).toContain("h-7")
    expect(tag).not.toContain("visibility:hidden")
  })

  it("shows the school's logo for dark backgrounds, unchanged, on a full-color frame in a dark color", () => {
    const html = render(<AppFrame school={northfield} step="high" />)
    expect(logoTag(html)).toContain("northfield-dark.svg")
    expect(logoTag(html)).not.toContain("filter")
  })

  it("shows the school's logo for light backgrounds, unchanged, on a full-color frame in a light color", () => {
    const html = render(<AppFrame school={goldfield} step="high" />)
    expect(logoTag(html)).toContain("goldfield.svg")
    expect(logoTag(html)).not.toContain("goldfield-dark.svg")
    expect(logoTag(html)).not.toContain("filter")
  })

  it("shows the school name on a full-color frame in a dark color when the school has no logo for dark backgrounds", () => {
    const html = render(<AppFrame school={redmond} step="high" />)
    expect(logoTag(html)).toBe("")
    expect(html).toContain(">Redmond State University<")
  })

  it.each(["medium", "low"] as const)(
    "shows the full-color logo unchanged at the %s step",
    (step) => {
      const html = render(<AppFrame school={northfield} step={step} />)
      expect(logoTag(html)).toContain("northfield.svg")
      expect(logoTag(html)).not.toContain("filter")
    }
  )

  it("leaves out the school name next to a wordmark", () => {
    expect(render(<AppFrame school={redmond} step="low" />)).not.toContain(">Redmond State University<")
  })

  it("draws no frame in the plain layout and puts the logo above the page", () => {
    const html = render(
      <AppFrame school={northfield} step="high" layout="plain" appName="Apply" nav={nav}>
        <p>Form</p>
      </AppFrame>
    )
    expect(html).not.toContain("--frame:")
    expect(html).not.toContain("By college")
    expect(logoTag(html)).toContain("northfield.svg")
    expect(html.indexOf("northfield.svg")).toBeLessThan(html.indexOf("<p>Form</p>"))
  })

  it("puts the form on a white page in the plain layout at the low level", () => {
    const html = render(<AppFrame school={northfield} step="low" layout="plain" />)
    expect(html).toContain("--frame-page:#ffffff")
    expect(html).toContain("bg-(--frame-page)")
  })

  it("puts the form on a light gray page in the plain layout at the medium level", () => {
    const html = render(<AppFrame school={northfield} step="medium" layout="plain" />)
    expect(html).toContain("--frame-page:#fafafa")
  })

  it("tints the form page in the school hue in the plain layout at the high level", () => {
    const html = render(<AppFrame school={northfield} step="high" layout="plain" />)
    expect(html).toContain(`--frame-page:${plainPageColor(northfield.primaryColor, "high")}`)
    expect(html).not.toContain("--frame-page:#ffffff")
    expect(html).not.toContain("--frame-page:#fafafa")
  })
})

describe("AppFrameNavLink", () => {
  it("marks the item for the current page and fills it from the frame", () => {
    const html = render(nav, "/by-college")
    const current = html.match(/<a [^>]*aria-current="page"[^>]*>([^<]*)</)
    expect(current?.[1]).toBe("By college")
    expect(html).toContain("aria-[current=page]:bg-(--frame-nav-selected)")
  })

  it("does not fill the current item with the hover color", () => {
    const html = render(nav)
    expect(html).not.toMatch(/(^|\s)hover:bg-\(--frame-nav-hover\)/)
    expect(html).toContain("hover:not-aria-[current=page]:bg-(--frame-nav-hover)")
  })
})

describe("AppFrame with no school brand", () => {
  it("draws the frame in the CollegeVine neutrals from the theme", () => {
    const html = render(<AppFrame appName="Admissions dashboard" nav={nav} />)
    expect(html).toContain("--frame:var(--secondary)")
    expect(html).toContain("--frame-page:var(--background)")
    expect(html).toContain('data-step="unbranded"')
  })

  it("puts the app name where the logo goes in the top edge, with no divider", () => {
    const html = render(<AppFrame appName="Admissions dashboard" nav={nav} />)
    const header = html.match(/<header[\s\S]*<\/header>/)?.[0] ?? ""
    expect(header).toMatch(/^<header[^>]*><span[^>]*>Admissions dashboard<\/span>/)
    expect(header).not.toContain('aria-hidden="true"')
    expect(html).not.toContain("<img")
  })

  it("puts the app name at the top of the left nav, once", () => {
    const html = render(<AppFrame layout="left" appName="Admissions dashboard" nav={nav} />)
    const aside = html.match(/<aside[\s\S]*<\/aside>/)?.[0] ?? ""
    expect(aside.match(/Admissions dashboard/g)).toHaveLength(1)
    expect(aside.indexOf("Admissions dashboard")).toBeLessThan(aside.indexOf("Overview"))
  })

  it("draws no frame when the app has no nav", () => {
    const html = render(
      <AppFrame appName="Admissions dashboard">
        <p>Page</p>
      </AppFrame>
    )
    expect(html).not.toContain("--frame:")
    expect(html).toContain("--frame-page:var(--background)")
    expect(html).not.toContain("<header")
    expect(html).toContain("<p>Page</p>")
  })

  it("puts the school colors on the whole page from the first page load, in every layout", () => {
    for (const layout of ["top", "left", "plain"] as const) {
      const colors = pageColors(
        render(
          <AppFrame school={northfield} step="medium" layout={layout} nav={nav}>
            <p>Page</p>
          </AppFrame>
        )
      )
      expect(colors, layout).toContain("--school-selected:#003da5")
      expect(colors, layout).toContain("--background:#fafafa")
    }
  })

  it("leaves the fill for selected controls out of the page colors at the low level", () => {
    const colors = pageColors(
      render(
        <AppFrame school={northfield} step="low" nav={nav}>
          <p>Page</p>
        </AppFrame>
      )
    )
    expect(colors).toContain("--school-main:#003da5")
    expect(colors).not.toContain("--school-selected")
  })

  it("gives the charts the school's secondary color", () => {
    const colors = pageColors(
      render(
        <AppFrame school={{ ...redmond, secondaryColor: "#0b5394" }} step="medium" nav={nav}>
          <p>Page</p>
        </AppFrame>
      )
    )
    expect(colors).toContain("--chart-2:#0b5394")
  })
})

function pageColors(html: string) {
  return html.match(/<style>:root\{([^<]*)\}<\/style>/)?.[1] ?? ""
}
