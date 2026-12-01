import type { Locator, Page } from "playwright-core"

import type { DataKey } from "../fixture/data.ts"
import type { PagePart } from "../fixture/parts.ts"
import type { Popup } from "../states.ts"
import type { Recorder } from "./motion.ts"

export type Find = (page: Page) => Locator

export type Act = "hover" | "focus" | "press" | "click" | ((page: Page, on: Locator) => Promise<void>)

export interface Theme {
  school: "none" | "dark"
}

export interface Shot {
  label: string
  phrase?: string
  crop: Find
  on?: Find
  act?: Act
  also?: Find[]
  data?: DataKey
  show?: Popup
  fullscreen?: boolean | "mobile"
  desktopOnly?: boolean
  pad?: number
  tight?: boolean
}

export interface Motion {
  regions: Find[]
  anchor?: Find
  fullscreen?: boolean
  pointer: { say: string; run(rec: Recorder): Promise<void> }
  keyboard: { say: string; start: Find; run(rec: Recorder): Promise<void> }
}

export interface Recipe {
  component: string
  name: string
  say?: string
  section?: PagePart
  states: Shot[]
  motion?: Motion
}

export function fixtureUrl(base: string, recipe: Recipe, theme: Theme, shot?: Pick<Shot, "data" | "show">) {
  const params = new URLSearchParams({ school: theme.school, step: "medium", data: shot?.data ?? "demo", layout: "top" })
  if (recipe.section) params.set("section", recipe.section)
  if (shot?.show) params.set("show", shot.show)
  return `${base}?${params}`
}

const css =
  (selector: string, nth = 0): Find =>
  (page) =>
    page.locator(selector).nth(nth)
const label =
  (section: PagePart, text: string): Find =>
  (page) =>
    page.locator(`#${section} label`, { hasText: text }).first()
const inside =
  (outer: Find, selector: string): Find =>
  (page) =>
    outer(page).locator(selector).first()
const withText =
  (selector: string, text: string): Find =>
  (page) =>
    page.locator(selector, { hasText: text }).first()
const button =
  (name: string): Find =>
  (page) =>
    page.getByRole("button", { name, exact: true }).first()
const option =
  (name: string): Find =>
  (page) =>
    page.getByRole("option", { name, exact: true }).first()

const keyboardThen =
  (...keys: string[]) =>
  async (page: Page, on: Locator) => {
    await focusFromKeyboard(page, on)
    for (const key of keys) await page.keyboard.press(key)
  }

export async function focusFromKeyboard(page: Page, on: Locator) {
  await on.focus()
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Tab")
}

function pointerStates(crop: Find, on: Find = crop, extra: Partial<Shot> = {}): Shot[] {
  return [
    { label: "At rest", crop, ...extra },
    { label: "Hover", phrase: "under the pointer", crop, on, act: "hover", ...extra },
    { label: "Keyboard focus", phrase: "focused from the keyboard", crop, on, act: "focus", ...extra },
    { label: "Pressed", crop, on, act: "press", ...extra },
  ]
}

function overlayStates(trigger: Find, content: Find, show: Popup): Shot[] {
  const common = { crop: content, on: trigger, fullscreen: "mobile" as const, pad: 40 }
  return [
    { label: "Open", act: "click", ...common },
    { label: "Open from the keyboard", phrase: "opened from the keyboard", act: keyboardThen("Enter"), desktopOnly: true, ...common },
    { label: "Open, worst-case text", phrase: "open with the longest text", show, data: "worst", ...common },
  ]
}

const selectTrigger = css("#toolbar [data-slot=select-trigger]")
const selectContent = css("[data-slot=select-content]")
const comboboxField: Find = (page) => page.locator("#toolbar [data-slot=input-group]", { has: page.getByRole("combobox", { name: "Assign a counselor" }) })
const comboboxInput: Find = (page) => page.getByRole("combobox", { name: "Assign a counselor" })
const comboboxContent = css("[data-slot=combobox-content]")
const menuTrigger = css("#table [data-slot=dropdown-menu-trigger]")
const menuContent = css("[data-slot=dropdown-menu-content]")
const menuSub = css("[data-slot=dropdown-menu-sub-content]")
const popoverTrigger = css("#toolbar [data-slot=popover-trigger]")
const popoverContent = css("[data-slot=popover-content]")
const tooltipTrigger = css("#toolbar [data-slot=tooltip-trigger]")
const tooltipContent = css("[data-slot=tooltip-content]")
const navTrigger = css("[data-slot=navigation-menu-trigger]")
const navContent = css("[data-slot=navigation-menu-content]")
const notesCard = css("#notes [data-slot=card]", 1)
const collapsibleTrigger = css("#notes [data-slot=collapsible-trigger]")
const dialogTrigger = css("#settings [data-slot=dialog-trigger]")
const alertDialogTrigger = css("#settings [data-slot=alert-dialog-trigger]")
const sheetTrigger = css("#settings [data-slot=sheet-trigger]")
const tabsList = css("[data-slot=tabs-list]")
const tab = (name: string): Find => (page) => page.getByRole("tab", { name, exact: true })
const toggleGroup = css("#toolbar [data-slot=toggle-group]")
const toggle = (name: string): Find => (page) => page.locator("#toolbar [data-slot=toggle-group-item]", { hasText: name }).first()
const pagination = css("#table [data-slot=pagination]")
const pageLink = (name: string): Find => (page) => page.locator("#table [data-slot=pagination-link]", { hasText: name }).first()
const checkbox = (text: string) => inside(label("settings", text), "[data-slot=checkbox]")
const switchIn = (text: string) => inside(label("settings", text), "[data-slot=switch]")
const radioGroup = css("#settings [data-slot=radio-group]")
const radio = (text: string) => inside(label("settings", text), "[data-slot=radio-group-item]")
const sendButton = withText("#form [data-slot=button]", "Send reminders")
const toast = css("[data-sonner-toast]")

export const RECIPES: Recipe[] = [
  {
    component: "alert",
    name: "alert",
    section: "alerts",
    states: [
      { label: "At rest", crop: css("#alerts [data-slot=alert]") },
      { label: "Error", phrase: "showing an error", crop: css("#alerts [data-slot=alert]", 1) },
      { label: "Worst-case text", phrase: "full of the longest text", crop: css("#alerts [data-slot=alert]"), data: "worst" },
    ],
  },
  {
    component: "alert-dialog",
    name: "alert dialog",
    section: "settings",
    states: overlayStates(alertDialogTrigger, css("[data-slot=alert-dialog-content]"), "alert-dialog"),
    motion: {
      regions: [alertDialogTrigger],
      fullscreen: true,
      pointer: {
        say: "When a counselor clicks the button that turns off reminders and then keeps them, the alert dialog opens over the page and closes",
        async run(rec) {
          await rec.click(alertDialogTrigger)
          await rec.hold(1000)
          await rec.click(button("Keep reminders"))
          await rec.hold(800)
        },
      },
      keyboard: {
        say: "When a counselor opens the same alert dialog with Enter and closes it with Escape, focus moves into the dialog and back to the button",
        start: alertDialogTrigger,
        async run(rec) {
          await rec.key("Enter")
          await rec.hold(1000)
          await rec.key("Escape")
          await rec.hold(800)
        },
      },
    },
  },
  {
    component: "avatar",
    name: "avatar",
    section: "stats",
    states: [
      { label: "With a photo", phrase: "showing a photo", crop: css("#stats [data-slot=avatar]"), pad: 6 },
      { label: "Initials", phrase: "showing initials", crop: css("#stats [data-slot=avatar-group] [data-slot=avatar]"), pad: 6 },
      { label: "Group with a count", phrase: "in a group with a count", crop: css("#stats [data-slot=avatar-group]"), pad: 6 },
    ],
  },
  {
    component: "badge",
    name: "badge",
    section: "table",
    states: [
      { label: "Default", phrase: "in the default style", crop: withText("#table [data-slot=badge]", "Deposited") },
      { label: "Secondary", phrase: "in the secondary style", crop: withText("#table [data-slot=badge]", "Admitted") },
      { label: "Outline", phrase: "in the outline style", crop: withText("#table [data-slot=badge]", "Incomplete") },
      { label: "Error", phrase: "showing an error", crop: withText("#table [data-slot=badge]", "Withdrawn") },
    ],
  },
  {
    component: "breadcrumb",
    name: "breadcrumb",
    section: "alerts",
    states: [
      ...pointerStates(css("[data-slot=breadcrumb]"), css("[data-slot=breadcrumb] a"), { tight: true }).slice(0, 3),
      { label: "Worst-case text", phrase: "full of the longest text", crop: css("[data-slot=breadcrumb]"), data: "worst", tight: true },
    ],
  },
  {
    component: "card",
    name: "card",
    section: "stats",
    states: [
      { label: "At rest", crop: css("#stats [data-slot=card]") },
      { label: "Empty data", phrase: "empty", crop: css("#stats [data-slot=card]"), data: "empty" },
      { label: "Worst-case data", phrase: "full of the longest text", crop: css("#stats [data-slot=card]", 1), data: "worst" },
    ],
  },
  {
    component: "checkbox",
    name: "checkbox",
    section: "settings",
    states: [
      ...pointerStates(checkbox("Include students who applied"), checkbox("Include students who applied"), { pad: 6 }),
      { label: "Checked", crop: checkbox("Stop reminders"), pad: 6 },
      { label: "Disabled", crop: checkbox("Remind students who already deposited"), pad: 6 },
      { label: "Error", phrase: "in error", crop: checkbox("Students agreed"), pad: 6 },
    ],
  },
  {
    component: "collapsible",
    name: "collapsible",
    section: "notes",
    states: [
      ...pointerStates(notesCard, collapsibleTrigger, { tight: true, pad: 16 }),
      { label: "Open", crop: notesCard, on: collapsibleTrigger, act: "click", tight: true, pad: 16 },
    ],
    motion: {
      regions: [notesCard],
      pointer: {
        say: "When a counselor clicks to show the older notes and clicks again, the notes open below the button and close",
        async run(rec) {
          await rec.click(collapsibleTrigger)
          await rec.hold(900)
          await rec.click(collapsibleTrigger)
          await rec.hold(800)
        },
      },
      keyboard: {
        say: "When a counselor presses Enter on the same button twice, the notes open and close the same way",
        start: collapsibleTrigger,
        async run(rec) {
          await rec.key("Enter")
          await rec.hold(900)
          await rec.key("Enter")
          await rec.hold(800)
        },
      },
    },
  },
  {
    component: "combobox",
    name: "combobox",
    section: "toolbar",
    states: [
      ...pointerStates(comboboxField, comboboxInput).slice(0, 3),
      { label: "Open", crop: comboboxField, on: comboboxInput, act: "click", also: [comboboxContent] },
      {
        label: "No match",
        phrase: "showing no match",
        crop: comboboxField,
        on: comboboxInput,
        act: async (page, on) => {
          await on.click()
          await page.keyboard.type("Zz")
        },
        also: [comboboxContent],
      },
      { label: "Many choices", phrase: "holding several choices", crop: css("#toolbar [data-slot=combobox-chips]") },
    ],
    motion: {
      regions: [comboboxField, comboboxContent],
      pointer: {
        say: "When a counselor clicks the counselor field and picks a name, the list opens below the field and closes on the choice",
        async run(rec) {
          await rec.click(comboboxInput)
          await rec.hold(800)
          await rec.click(option("Marcus Ellery"))
          await rec.hold(800)
        },
      },
      keyboard: {
        say: "When a counselor types part of a name, picks it with the arrow keys and presses Enter, the list filters and closes on the choice",
        start: comboboxInput,
        async run(rec) {
          await rec.type("Da")
          await rec.hold(600)
          await rec.key("ArrowDown")
          await rec.hold(400)
          await rec.key("Enter")
          await rec.hold(800)
        },
      },
    },
  },
  {
    component: "dialog",
    name: "dialog",
    section: "settings",
    states: overlayStates(dialogTrigger, css("[data-slot=dialog-content]"), "dialog"),
    motion: {
      regions: [dialogTrigger],
      fullscreen: true,
      pointer: {
        say: "When a counselor clicks the button that edits the message and then cancels, the dialog opens over the page and closes",
        async run(rec) {
          await rec.click(dialogTrigger)
          await rec.hold(1000)
          await rec.click(button("Cancel"))
          await rec.hold(800)
        },
      },
      keyboard: {
        say: "When a counselor opens the same dialog with Enter and closes it with Escape, focus moves into the dialog and back to the button",
        start: dialogTrigger,
        async run(rec) {
          await rec.key("Enter")
          await rec.hold(1000)
          await rec.key("Escape")
          await rec.hold(800)
        },
      },
    },
  },
  {
    component: "dropdown-menu",
    name: "dropdown menu",
    section: "table",
    states: [
      { label: "Open", crop: menuTrigger, act: "click", also: [menuContent] },
      {
        label: "Submenu open",
        phrase: "showing its submenu",
        crop: menuTrigger,
        act: async (page, on) => {
          await on.click()
          await page.getByRole("menuitem", { name: "Reassign counselor" }).hover()
        },
        also: [menuContent, menuSub],
        desktopOnly: true,
      },
      {
        label: "Open from the keyboard",
        phrase: "opened from the keyboard",
        crop: menuTrigger,
        act: keyboardThen("Enter", "ArrowDown"),
        also: [menuContent],
        desktopOnly: true,
      },
    ],
    motion: {
      regions: [menuTrigger, menuContent, menuSub],
      pointer: {
        say: "When a counselor clicks the actions button, points at the reassign item and clicks away, the menu and its submenu open and close",
        async run(rec) {
          await rec.click(menuTrigger)
          await rec.hold(600)
          await rec.move((page) => page.getByRole("menuitem", { name: "Reassign counselor" }))
          await rec.hold(900)
          await rec.click(css("#table [data-slot=table-head]", 5))
          await rec.hold(800)
        },
      },
      keyboard: {
        say: "When a counselor opens the same menu with Enter, moves with the arrow keys and leaves with Escape, the menu and its submenu open and close",
        start: menuTrigger,
        async run(rec) {
          await rec.key("Enter")
          await rec.hold(500)
          for (let i = 0; i < 2; i++) {
            await rec.key("ArrowDown")
            await rec.hold(250)
          }
          await rec.key("ArrowRight")
          await rec.hold(800)
          await rec.key("Escape")
          await rec.hold(400)
          await rec.key("Escape")
          await rec.hold(800)
        },
      },
    },
  },
  {
    component: "empty",
    name: "empty state",
    say: "When a list has no messages yet, the empty state explains why and offers a first step",
    section: "notes",
    states: [{ label: "At rest", crop: css("#notes [data-slot=empty]") }],
  },
  {
    component: "navigation-menu",
    name: "navigation menu",
    section: "alerts",
    states: [
      { label: "At rest", crop: css("[data-slot=navigation-menu]") },
      { label: "Hover", phrase: "under the pointer", crop: css("[data-slot=navigation-menu]"), on: navTrigger, act: "hover", also: [navContent] },
      { label: "Keyboard focus", phrase: "focused from the keyboard", crop: css("[data-slot=navigation-menu]"), on: navTrigger, act: "focus" },
      { label: "Open", crop: css("[data-slot=navigation-menu]"), on: navTrigger, act: "click", also: [navContent] },
    ],
    motion: {
      regions: [css("[data-slot=navigation-menu]"), navContent],
      pointer: {
        say: "When a counselor points at the guides item, moves into the list and points away, the list opens below the item and closes",
        async run(rec) {
          await rec.move(navTrigger)
          await rec.hold(900)
          await rec.move(css("[data-slot=navigation-menu-content] a"))
          await rec.hold(700)
          await rec.move((page) => page.locator("h1"))
          await rec.hold(1000)
        },
      },
      keyboard: {
        say: "When a counselor opens the same list with Enter and closes it with Escape, the list opens and closes the same way",
        start: navTrigger,
        async run(rec) {
          await rec.key("Enter")
          await rec.hold(900)
          await rec.key("Escape")
          await rec.hold(800)
        },
      },
    },
  },
  {
    component: "pagination",
    name: "pagination",
    section: "table",
    states: [
      ...pointerStates(pagination, pageLink("3"), { tight: true }),
      { label: "Only one page", phrase: "on the only page", crop: pagination, data: "one", tight: true },
    ],
  },
  {
    component: "popover",
    name: "popover",
    section: "toolbar",
    states: [
      { label: "At rest", crop: popoverTrigger },
      { label: "Open", crop: popoverTrigger, act: "click", also: [popoverContent] },
      { label: "Open from the keyboard", phrase: "opened from the keyboard", crop: popoverTrigger, act: keyboardThen("Enter"), also: [popoverContent], desktopOnly: true },
    ],
    motion: {
      regions: [popoverTrigger, popoverContent],
      pointer: {
        say: "When a counselor clicks the filters button, ticks a filter and clicks away, the popover opens below the button and closes",
        async run(rec) {
          await rec.click(popoverTrigger)
          await rec.hold(700)
          await rec.click(inside(css("[data-slot=popover-content]"), "label:last-of-type [data-slot=checkbox]"))
          await rec.hold(500)
          await rec.click((page) => page.locator("#toolbar h2"))
          await rec.hold(800)
        },
      },
      keyboard: {
        say: "When a counselor opens the same popover with Enter and closes it with Escape, focus moves into the popover and back to the button",
        start: popoverTrigger,
        async run(rec) {
          await rec.key("Enter")
          await rec.hold(900)
          await rec.key("Escape")
          await rec.hold(800)
        },
      },
    },
  },
  {
    component: "progress",
    name: "progress bar",
    section: "stats",
    states: [
      { label: "Partly done", phrase: "partly done", crop: css("#stats [data-slot=progress]") },
      { label: "Not started", phrase: "not started", crop: css("#stats [data-slot=progress]"), data: "empty" },
      { label: "Done", phrase: "done", crop: css("#stats [data-slot=progress]"), data: "one" },
    ],
  },
  {
    component: "radio-group",
    name: "radio group",
    section: "settings",
    states: [
      { label: "At rest", crop: radioGroup, tight: true },
      { label: "Hover", phrase: "under the pointer", crop: radioGroup, on: radio("Every day"), act: "hover", tight: true },
      { label: "Keyboard focus", phrase: "focused from the keyboard", crop: radioGroup, on: radio("Once a week"), act: "focus", tight: true },
      { label: "Pressed", crop: radioGroup, on: radio("Every day"), act: "press", tight: true },
    ],
  },
  {
    component: "select",
    name: "select",
    section: "toolbar",
    states: [
      ...pointerStates(selectTrigger).slice(0, 3),
      { label: "Open", crop: selectTrigger, act: "click", also: [selectContent] },
      { label: "Open from the keyboard", phrase: "opened from the keyboard", crop: selectTrigger, act: keyboardThen("ArrowDown"), also: [selectContent], desktopOnly: true },
    ],
    motion: {
      regions: [selectTrigger, selectContent],
      pointer: {
        say: "When a counselor clicks the term field and picks a term, the list opens over the field and closes on the choice",
        async run(rec) {
          await rec.click(selectTrigger)
          await rec.hold(800)
          await rec.click(option("Fall 2026 entering class"))
          await rec.hold(800)
        },
      },
      keyboard: {
        say: "When a counselor opens the same field with the arrow keys and picks a term with Enter, the list opens and closes the same way",
        start: selectTrigger,
        async run(rec) {
          await rec.key("ArrowDown")
          await rec.hold(600)
          await rec.key("ArrowDown")
          await rec.hold(300)
          await rec.key("ArrowDown")
          await rec.hold(400)
          await rec.key("Enter")
          await rec.hold(800)
        },
      },
    },
  },
  {
    component: "separator",
    name: "separator",
    say: "When a card holds two groups of settings, the separator divides them",
    section: "settings",
    states: [{ label: "At rest", crop: css("#settings [data-slot=separator]"), pad: 16 }],
  },
  {
    component: "sheet",
    name: "sheet",
    section: "settings",
    states: overlayStates(sheetTrigger, css("[data-slot=sheet-content]"), "sheet"),
    motion: {
      regions: [sheetTrigger],
      fullscreen: true,
      pointer: {
        say: "When a counselor clicks the button that previews the schedule and then clicks done, the sheet slides in from the side and back out",
        async run(rec) {
          await rec.click(sheetTrigger)
          await rec.hold(1000)
          await rec.click(button("Done"))
          await rec.hold(900)
        },
      },
      keyboard: {
        say: "When a counselor opens the same sheet with Enter and closes it with Escape, focus moves into the sheet and back to the button",
        start: sheetTrigger,
        async run(rec) {
          await rec.key("Enter")
          await rec.hold(1000)
          await rec.key("Escape")
          await rec.hold(900)
        },
      },
    },
  },
  {
    component: "skeleton",
    name: "loading skeleton",
    say: "When a card waits for its data, the loading skeleton holds the place of the text",
    section: "stats",
    states: [{ label: "Loading", phrase: "loading", crop: css("#stats [data-slot=card]", 2) }],
  },
  {
    component: "spinner",
    name: "spinner",
    say: "When a card waits for its data, the spinner turns next to the loading text",
    section: "stats",
    states: [{ label: "Loading", phrase: "loading", crop: (page) => page.locator("#stats div", { has: page.locator("> [data-slot=spinner]") }).first(), tight: true, pad: 8 }],
  },
  {
    component: "switch",
    name: "switch",
    section: "settings",
    states: [
      ...pointerStates(switchIn("Copy the assigned counselor"), switchIn("Copy the assigned counselor"), { pad: 6 }),
      { label: "On", phrase: "on", crop: switchIn("Send text reminders"), pad: 6 },
      { label: "Disabled", crop: switchIn("Call students who do not reply"), pad: 6 },
    ],
  },
  {
    component: "table",
    name: "table",
    section: "table",
    states: [
      { label: "At rest", phrase: "at rest with a selected row", crop: css("#table [data-slot=table-container]") },
      {
        label: "Row hover",
        phrase: "with a row under the pointer",
        crop: css("#table [data-slot=table-container]"),
        on: css("#table [data-slot=table-body] [data-slot=table-row]", 2),
        act: "hover",
      },
      { label: "Empty", phrase: "empty", crop: css("#table [data-slot=table-container]"), data: "empty" },
    ],
  },
  {
    component: "tabs",
    name: "tabs",
    section: "alerts",
    states: [
      ...pointerStates(tabsList, tab("My students")),
      { label: "Selected", phrase: "selected", crop: tabsList, on: tab("My students"), act: "click" },
    ],
    motion: {
      regions: [tabsList],
      pointer: {
        say: "When a counselor clicks one tab after another, the line under the selected tab moves with each click",
        async run(rec) {
          await rec.click(tab("My students"))
          await rec.hold(600)
          await rec.click(tab("Flagged"))
          await rec.hold(600)
          await rec.click(tab("All students"))
          await rec.hold(800)
        },
      },
      keyboard: {
        say: "When a counselor moves between the same tabs with the arrow keys, the focus ring and the selected tab move together",
        start: tab("All students"),
        async run(rec) {
          for (const key of ["ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft"]) {
            await rec.key(key)
            await rec.hold(500)
          }
          await rec.hold(400)
        },
      },
    },
  },
  {
    component: "toaster",
    name: "toast",
    say: "When a send works and when it fails, a toast shows at the corner",
    section: "form",
    states: [{ label: "Open", phrase: "open", crop: toast, also: [(page) => page.locator("[data-sonner-toast]")], show: "toast", pad: 24 }],
    motion: {
      regions: [toast],
      anchor: sendButton,
      pointer: {
        say: "When a counselor sends reminders and swipes the toast away, the toast slides in at the corner and out to the side",
        async run(rec) {
          await rec.click(sendButton)
          await rec.hold(1200)
          await rec.swipe(toast, 180, 0)
          await rec.hold(900)
        },
      },
      keyboard: {
        say: "When a counselor sends reminders with Enter, the toast slides in at the corner and leaves by itself",
        start: sendButton,
        async run(rec) {
          await rec.key("Enter")
          await rec.hold(5200)
        },
      },
    },
  },
  {
    component: "toggle-group",
    name: "toggle group",
    section: "toolbar",
    states: [
      ...pointerStates(toggleGroup, toggle("Board")),
      { label: "Selected", phrase: "with a new choice", crop: toggleGroup, on: toggle("Board"), act: "click" },
    ],
  },
  {
    component: "tooltip",
    name: "tooltip",
    section: "toolbar",
    states: [
      { label: "At rest", crop: tooltipTrigger },
      { label: "Hover", phrase: "under the pointer", crop: tooltipTrigger, act: "hover", also: [tooltipContent] },
      { label: "Keyboard focus", phrase: "focused from the keyboard", crop: tooltipTrigger, act: "focus", also: [tooltipContent] },
      { label: "Open", crop: tooltipTrigger, show: "tooltip", also: [tooltipContent] },
    ],
    motion: {
      regions: [tooltipTrigger, tooltipContent],
      pointer: {
        say: "When a counselor points at the download button and then away, the tooltip opens above the button and closes",
        async run(rec) {
          await rec.move(tooltipTrigger)
          await rec.hold(1300)
          await rec.move(toggle("List"))
          await rec.hold(800)
        },
      },
      keyboard: {
        say: "When a counselor tabs to the same button and presses Escape, the tooltip opens and closes the same way",
        start: toggle("List"),
        async run(rec) {
          await rec.key("Tab")
          await rec.hold(1300)
          await rec.key("Escape")
          await rec.hold(800)
        },
      },
    },
  },
  {
    component: "button",
    name: "button",
    section: "form",
    states: [...pointerStates(sendButton), { label: "Disabled", crop: withText("#form [data-slot=button]", "Sending") }],
  },
  {
    component: "text-field",
    name: "text field",
    section: "form",
    states: [
      ...pointerStates(css("#form [data-slot=text-field]"), css("#form [data-slot=text-field] input")).slice(0, 3),
      { label: "Error", phrase: "in error", crop: css("#form [data-slot=text-field]", 1) },
      { label: "Disabled", crop: css("#form [data-slot=text-field]", 2) },
    ],
  },
]

export function recipeFor(component: string): Recipe {
  const known = RECIPES.find((recipe) => recipe.component === component)
  if (known) return known
  const crop = css(`[data-slot=${component}]`)
  return { component, name: component.replaceAll("-", " "), states: pointerStates(crop).slice(0, 3) }
}
