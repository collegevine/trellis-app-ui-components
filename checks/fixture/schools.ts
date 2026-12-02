import type { FrameSchool } from "../../src/index.js"

function crest(color: string, letter: string, text: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="140" viewBox="0 0 120 140"><path d="M10 10h100v60c0 35-25 55-50 65C35 125 10 105 10 70z" fill="${color}"/><path d="M22 22h76v48c0 27-19 43-38 51C41 113 22 97 22 70z" fill="none" stroke="${text}" stroke-width="4"/><text x="60" y="88" text-anchor="middle" font-family="Georgia, serif" font-size="56" font-weight="700" fill="${text}">${letter}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const SCHOOLS: Record<string, FrameSchool> = {
  dark: {
    name: "Fernhollow University",
    primaryColor: "#2b2d6e",
    logos: [{ src: crest("#2b2d6e", "F", "#ffffff") }],
  },
  gold: {
    name: "Calder Ridge College",
    primaryColor: "#e8b923",
    logos: [{ src: crest("#e8b923", "C", "#1a1a1a") }],
  },
  gray: {
    name: "Wexmoor State University",
    primaryColor: "#6f787e",
    logos: [{ src: crest("#6f787e", "W", "#ffffff") }],
  },
}
