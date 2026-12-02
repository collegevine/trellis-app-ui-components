export type Check = "layout" | "contrast" | "a11y" | "focus"

export type Outcome = Exclude<Check, "focus"> | "coverage"

export type ViewportName = "mobile" | "laptop" | "wide" | "text200"

export type School = "dark" | "gold" | "gray" | "none"

export type Step = "low" | "medium" | "high"

export type Data = "demo" | "worst" | "empty" | "one" | "long"

export type Popup =
  | "select"
  | "combobox"
  | "chips"
  | "menu"
  | "popover"
  | "tooltip"
  | "nav"
  | "collapsible"
  | "dialog"
  | "alert-dialog"
  | "sheet"
  | "toast"
  | "frame-menu"

export interface State {
  school: School
  step: Step
  data: Data
  viewport: ViewportName
  layout: "top" | "left" | "plain"
  popup?: Popup
  tall?: boolean
  checks: Check[]
}

export const VIEWPORTS: Record<ViewportName, { width: number; height: number; rootFont?: string }> = {
  mobile: { width: 320, height: 640 },
  laptop: { width: 1280, height: 800 },
  wide: { width: 1920, height: 1080 },
  text200: { width: 1280, height: 800, rootFont: "200%" },
}

const TALL_HEIGHT = 3600

const SECTION: Record<Popup, string> = {
  select: "toolbar",
  combobox: "toolbar",
  chips: "toolbar",
  menu: "table",
  popover: "toolbar",
  tooltip: "toolbar",
  nav: "alerts",
  collapsible: "notes",
  dialog: "settings",
  "alert-dialog": "settings",
  sheet: "settings",
  toast: "alerts",
  "frame-menu": "alerts",
}

const POPUPS = Object.keys(SECTION) as Popup[]

const MENU_POPUPS: Popup[] = ["select", "combobox", "chips", "menu", "nav"]

export function isMenuPopup(popup: Popup | undefined) {
  return popup !== undefined && MENU_POPUPS.includes(popup)
}

const SCHOOLS: School[] = ["dark", "gold", "gray"]
const STEPS: Step[] = ["low", "medium", "high"]
const DATA: Data[] = ["demo", "worst", "empty", "one", "long"]
const HARD_DATA: Data[] = ["worst", "long", "empty", "one"]

const THEMES: { school: School; step: Step }[] = [
  ...SCHOOLS.flatMap((school) => STEPS.map((step) => ({ school, step }))),
  { school: "none", step: "medium" },
]

export function states(): State[] {
  const base = { layout: "top" as const, step: "medium" as const }
  const list: State[] = []
  for (const school of ["dark", "none"] as School[]) {
    for (const data of DATA) {
      for (const viewport of ["mobile", "laptop", "wide", "text200"] as ViewportName[]) {
        const checks: Check[] = viewport === "laptop" && school === "dark" ? ["layout", "a11y"] : ["layout"]
        list.push({ ...base, school, data, viewport, checks })
      }
    }
  }
  for (const layout of ["left", "plain"] as const) {
    for (const viewport of ["mobile", "laptop", "text200"] as ViewportName[]) {
      list.push({ ...base, school: "dark", data: "worst", viewport, layout, checks: viewport === "laptop" ? ["layout", "a11y"] : ["layout"] })
    }
  }
  for (const popup of POPUPS) {
    for (const data of HARD_DATA) {
      for (const viewport of (popup === "frame-menu" ? ["mobile"] : ["mobile", "text200"]) as ViewportName[]) {
        list.push({ ...base, school: "dark", data, viewport, popup, checks: ["layout"] })
      }
    }
    list.push({ ...base, school: "dark", data: "worst", viewport: popup === "frame-menu" ? "mobile" : "laptop", popup, checks: ["layout", "a11y"] })
  }
  for (const theme of THEMES) {
    list.push({ ...base, ...theme, data: "demo", viewport: "laptop", tall: true, checks: ["contrast", "focus"] })
    list.push({ ...base, ...theme, data: "demo", viewport: "mobile", popup: "frame-menu", checks: ["contrast", "focus"] })
    for (const popup of POPUPS.filter((popup) => popup !== "frame-menu")) {
      list.push({ ...base, ...theme, data: "demo", viewport: "laptop", popup, checks: ["contrast", "focus"] })
    }
  }
  return list
}

export function query(state: State) {
  const params = new URLSearchParams({ school: state.school, step: state.step, data: state.data, layout: state.layout })
  if (state.popup && state.popup !== "frame-menu") {
    params.set("show", state.popup)
    params.set("section", SECTION[state.popup])
  }
  return `?${params}`
}

export function viewportOf(state: State) {
  const viewport = VIEWPORTS[state.viewport]
  return { width: viewport.width, height: state.tall ? TALL_HEIGHT : viewport.height }
}

export function isPhone(state: State) {
  return state.viewport === "mobile"
}

const DATA_LABEL: Record<Data, string> = {
  demo: "demo data",
  worst: "worst-case data",
  empty: "empty data",
  one: "a single item",
  long: "a long list",
}

const VIEWPORT_LABEL: Record<ViewportName, string> = {
  mobile: "mobile width",
  laptop: "laptop width",
  wide: "wide screen",
  text200: "laptop width at 200% text size",
}

const SCHOOL_LABEL: Record<School, string> = {
  dark: "dark school color",
  gold: "gold school color",
  gray: "gray school color",
  none: "no school brand",
}

export function label(state: State) {
  const theme = state.school === "none" ? SCHOOL_LABEL.none : `${SCHOOL_LABEL[state.school]} at the ${state.step} level`
  const parts = [DATA_LABEL[state.data], VIEWPORT_LABEL[state.viewport], theme]
  if (state.layout !== "top") parts.push(`${state.layout} layout`)
  if (state.popup) parts.push(`${state.popup} open`)
  return parts.join(", ")
}
