import type { SchoolLogo } from "../components/app-frame.js"

const MAX_FAVICON_RATIO = 1.25
const MARK_BOUNDS = { x: 70, y: 60, width: 148, height: 169 }
const MARK_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_BOUNDS.x} ${MARK_BOUNDS.y} ${MARK_BOUNDS.width} ${MARK_BOUNDS.height}">` +
  `<path fill-rule="evenodd" clip-rule="evenodd" d="M151.015 62.6517C146.674 60.1161 141.326 60.1161 136.984 62.6517L77.1971 97.5569C72.8556 100.093 70.1816 104.776 70.1816 109.844V179.655C70.1816 184.723 72.8556 189.406 77.1971 191.942L136.984 226.847C138.31 227.62 139.73 228.161 141.186 228.463C142.332 228.698 143.5 228.79 144.663 228.734L144.524 202.417C144.497 197.293 147.203 192.554 151.604 190.016L176.331 175.758L176.483 204.542C176.502 208.1 175.202 211.473 172.931 214.053L210.803 191.942C215.143 189.406 217.818 184.723 217.818 179.655V109.844C217.818 104.776 215.143 100.093 210.803 97.5569L151.015 62.6517ZM112.668 138.858L137.395 153.118C141.796 155.657 144.502 160.395 144.475 165.519L144.324 194.303L119.596 180.043C115.196 177.507 112.49 172.766 112.516 167.642L112.668 138.858ZM176.483 130.747L176.331 101.963L151.604 116.221C147.203 118.759 144.497 123.498 144.524 128.621L144.676 157.405L169.402 143.145C173.804 140.609 176.51 135.868 176.483 130.747Z" fill="#9E9E9E"/>` +
  `</svg>`
const COLLEGEVINE_MARK = `data:image/svg+xml,${encodeURIComponent(MARK_SVG)}`

function squareness(logo: SchoolLogo) {
  return logo.width && logo.height ? Math.abs(Math.log(logo.width / logo.height)) : Infinity
}

function faviconClosestToSquare(logos: SchoolLogo[], background: "light" | "dark") {
  const candidates = logos.filter(
    (logo) => (logo.background ?? "light") === background && logo.faviconSrc && squareness(logo) <= Math.log(MAX_FAVICON_RATIO)
  )
  const closestToSquare = candidates.reduce<SchoolLogo | null>(
    (best, logo) => (best && squareness(best) <= squareness(logo) ? best : logo),
    null
  )
  return closestToSquare?.faviconSrc ?? null
}

/**
 * Chooses the favicons to use, from the favicons generated from the school's
 * logos. It chooses the favicon of the logo for light backgrounds that is
 * closest in shape to a square. When no logo for light backgrounds is square
 * enough or has a favicon, it chooses the CollegeVine mark. For dark browser
 * tabs, it makes the same choice among the logos for dark backgrounds, or
 * chooses nothing, so that dark tabs show the light favicon.
 *
 * Light tabs use only the logo for light backgrounds, because a logo for dark
 * backgrounds is often white, so it can disappear in a light tab.
 */
export function faviconsFor(logos: SchoolLogo[]): { light: string; dark: string | null } {
  return { light: faviconClosestToSquare(logos, "light") ?? COLLEGEVINE_MARK, dark: faviconClosestToSquare(logos, "dark") }
}
