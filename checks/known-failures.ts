import type { Outcome, State } from "./states.ts"

export interface KnownFailure {
  check: Outcome
  rule: string
  parts?: string[]
  detail?: RegExp
  when?: { [K in keyof State]?: State[K][] }
  reason: string
}

const GLOW_ONLY_FOCUS = ["tabs-content", "navigation-menu-trigger", "navigation-menu-link", "link", "select-item", "dropdown-menu-item"]
const DESTRUCTIVE_BUTTONS = /"(Turn off reminders|Delete draft)"/

export const KNOWN_FAILURES: KnownFailure[] = [
  {
    check: "layout",
    rule: "cut-off",
    parts: ["app-frame-nav-link", "app-frame-mobile-bar"],
    when: { data: ["worst", "long"] },
    reason: "The app frame's top bar has no room for a long school name, a long app name or many nav links, so the last nav links run off the side.",
  },
  {
    check: "layout",
    rule: "cut-off",
    parts: ["navigation-menu-link"],
    when: { viewport: ["mobile"] },
    reason: "The navigation menu's panel is wider than a mobile screen.",
  },
  {
    check: "layout",
    rule: "touches-edge",
    parts: ["alert-dialog-content"],
    when: { viewport: ["mobile"] },
    reason: "The alert dialog is as wide as a mobile screen, with no space at its sides.",
  },
  {
    check: "layout",
    rule: "cut-off",
    parts: ["button"],
    detail: /"Send reminders to every student/,
    reason: "A button label never wraps, so a long label is wider than a mobile screen or a narrow card.",
  },
  {
    check: "layout",
    rule: "cut-off",
    parts: ["avatar-fallback", "avatar-group-count"],
    when: { viewport: ["text200"] },
    reason: "An avatar keeps its size when the text size grows, so its initials no longer fit.",
  },
  {
    check: "layout",
    rule: "spills-out",
    parts: ["combobox-chip-remove"],
    reason: "The remove button in a selected chip is taller than the chip.",
  },
  {
    check: "a11y",
    rule: "aria-allowed-attr",
    parts: ["toggle-group"],
    reason: "The toggle group gives its direction with an attribute that its role does not allow.",
  },
  {
    check: "a11y",
    rule: "button-name",
    parts: ["input-group-button", "combobox-chip-remove"],
    reason: "The button that opens a combobox list and the button that removes a chip have no name for screen readers.",
  },
  {
    check: "a11y",
    rule: "aria-hidden-focus",
    when: { popup: ["combobox", "chips", "nav"] },
    reason: "While a combobox list or the navigation menu is open, the rest of the page is hidden from screen readers, but the keyboard can still reach it.",
  },
  {
    check: "a11y",
    rule: "aria-required-children",
    parts: ["select-content", "combobox-list"],
    reason: "The line between groups in a select or combobox list has a role that a list may not hold.",
  },
  {
    check: "a11y",
    rule: "aria-required-children",
    parts: ["dropdown-menu-content"],
    reason: "The menu points to its submenu from an element that a menu may not hold.",
  },
  {
    check: "contrast",
    rule: "edge-contrast",
    parts: ["text-field", "text-area", "input-group", "select-trigger", "combobox-chips"],
    reason: "The border of text fields, selects and comboboxes is faint: the theme's input color is close to the page color.",
  },
  {
    check: "contrast",
    rule: "selected-contrast",
    parts: ["toggle-group-item"],
    reason: "A pressed toggle shows its state with a light gray fill only.",
  },
  {
    check: "contrast",
    rule: "selected-contrast",
    parts: ["pagination-link"],
    reason: "Where the school color does not fill it, the current page number has only a faint border.",
  },
  {
    check: "contrast",
    rule: "selected-contrast",
    parts: ["app-frame-nav-link"],
    reason: "The current nav item's fill is a slightly darker shade of the frame.",
  },
  {
    check: "contrast",
    rule: "text-contrast",
    detail: /#eb4246|#ed5558/,
    reason: "The theme's red is too light for text on white and on its own light red fill.",
  },
  {
    check: "contrast",
    rule: "text-contrast",
    parts: ["avatar-fallback", "avatar-group-count", "table-cell"],
    detail: /#757575 on #f5f5/,
    reason: "Gray text on the light gray fill of avatars and of a selected table row.",
  },
  {
    check: "contrast",
    rule: "text-contrast",
    parts: ["breadcrumb-link"],
    when: { school: ["none"] },
    reason: "Gray text on the off-white page of an app with no school brand.",
  },
  {
    check: "contrast",
    rule: "focus-contrast",
    parts: GLOW_ONLY_FOCUS,
    reason: "These parts show keyboard focus with the half-transparent glow or a light fill only.",
  },
  {
    check: "contrast",
    rule: "focus-contrast",
    parts: ["button", "alert-dialog-trigger", "alert-dialog-action"],
    detail: DESTRUCTIVE_BUTTONS,
    reason: "A destructive button shows keyboard focus with a faint red glow only.",
  },
  {
    check: "contrast",
    rule: "focus-contrast",
    parts: ["app-frame-nav-link", "app-frame-mobile-bar"],
    when: { step: ["high"] },
    reason: "The gray focus outline blends into a frame in the school color.",
  },
  {
    check: "contrast",
    rule: "focus-contrast",
    parts: ["toaster"],
    reason: "Toasts and their buttons show keyboard focus with the toast library's faint ring.",
  },
  {
    check: "coverage",
    rule: "not-on-fixture",
    parts: ["NavigationMenuIndicator", "DropdownMenuPortal"],
    reason: "No part renders these two, and the parts on the page already do their job: the navigation menu trigger draws its own arrow, and the menu content opens in its own portal.",
  },
]
