import { execFileSync } from "node:child_process"
import { basename } from "node:path"

import type { Recipe } from "./recipes.ts"

export interface Item {
  recipe: Recipe
  branded: boolean
  sheet?: string
  pointer?: string
  keyboard?: string
}

function list(words: string[]) {
  if (words.length < 2) return words.join("")
  return `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`
}

function capitalized(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function statesSentence(item: Item) {
  const { recipe, branded } = item
  const widths = `on desktop and mobile${branded ? ", with and without a school color" : ""}`
  if (recipe.say) return `${recipe.say}, ${widths}:`
  const phrases = recipe.states.map((shot) => shot.phrase ?? shot.label.toLowerCase())
  return `When the ${recipe.name} is ${list(phrases)}, ${widths}, it looks like this:`
}

export function walkthroughMarkdown(items: Item[], link: (file: string) => string) {
  const blocks: string[] = []
  for (const item of items) {
    const title = capitalized(item.recipe.name)
    if (item.sheet) blocks.push(statesSentence(item), `![${title} in each state](${link(item.sheet)})`)
    const motion = item.recipe.motion
    if (motion && item.pointer) blocks.push(`${motion.pointer.say}:`, `![${title} opens and closes with the pointer](${link(item.pointer)})`)
    if (motion && item.keyboard) blocks.push(`${motion.keyboard.say}:`, `![${title} opens and closes with the keyboard](${link(item.keyboard)})`)
  }
  return `${blocks.join("\n\n")}\n`
}

export function upload(files: string[], target: string) {
  const [repo, tag] = target.split("@")
  if (!repo || !tag) throw new Error("Pass --upload as <owner>/<repo>@<release tag>.")
  execFileSync("gh", ["release", "upload", tag, ...files, "--repo", repo, "--clobber"], { stdio: "inherit" })
  return (file: string) => `https://github.com/${repo}/releases/download/${tag}/${basename(file)}`
}
