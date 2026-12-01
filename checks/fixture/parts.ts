export const PAGE_PARTS = {
  breadcrumb: ["breadcrumb"],
  nav: ["navigation-menu"],
  tabs: ["tabs"],
  alerts: ["alert", "button"],
  stats: ["card", "progress", "avatar", "skeleton", "spinner"],
  toolbar: ["select", "combobox", "popover", "checkbox", "toggle-group", "tooltip", "button"],
  table: ["card", "table", "checkbox", "badge", "avatar", "dropdown-menu", "pagination", "button"],
  settings: ["card", "switch", "radio-group", "separator", "checkbox", "alert-dialog", "dialog", "sheet", "button"],
  form: ["card", "field-group", "text-field", "button", "link", "toaster"],
  notes: ["card", "empty", "collapsible", "button"],
} as const satisfies Record<string, readonly string[]>

export type PagePart = keyof typeof PAGE_PARTS

export const ALWAYS_SHOWN = ["app-frame", "toaster"]

export function partsShowing(components: readonly string[]): PagePart[] {
  return (Object.keys(PAGE_PARTS) as PagePart[]).filter((part) => PAGE_PARTS[part].some((component) => components.includes(component)))
}

export function isOnPage(component: string) {
  return ALWAYS_SHOWN.includes(component) || partsShowing([component]).length > 0
}
