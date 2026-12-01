import { execFileSync } from "node:child_process"
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { availableParallelism } from "node:os"
import { join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

import { startFixture } from "./browser.ts"
import { isOnPage } from "./fixture/parts.ts"
import { changedComponents, defaultBase, exportedComponents, takesSchoolColor } from "./walkthrough/changed.ts"
import { upload, walkthroughMarkdown, type Item } from "./walkthrough/markdown.ts"
import { recordMotions } from "./walkthrough/motion.ts"
import { recipeFor } from "./walkthrough/recipes.ts"
import { captureCell, composeSheet, rowLabel, rowsFor } from "./walkthrough/sheet.ts"

const ROOT = fileURLToPath(new URL("..", import.meta.url))
const LIVE_PREVIEW = "http://localhost:4318/"
const CELL_WORKERS = Math.min(6, Math.max(2, availableParallelism()))
const MOTION_WORKERS = 2
const MARKDOWN = "walkthrough.md"

const USAGE = `Usage: npm run walkthrough -- [component ...] [--base <branch>] [--name <file prefix>] [--upload <owner>/<repo>@<release tag>] [--out <folder>] [--no-gifs]

With no components, the recorder finds the components that changed against the base branch
(the pull request's base, or main).`

async function pool<T>(tasks: (() => Promise<T>)[], workers: number): Promise<T[]> {
  const results: T[] = new Array(tasks.length)
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(workers, tasks.length) }, async () => {
      while (next < tasks.length) {
        const index = next++
        results[index] = await tasks[index]!()
      }
    })
  )
  return results
}

function findFfmpeg() {
  for (const candidate of ["ffmpeg", "/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"]) {
    try {
      execFileSync(candidate, ["-version"], { stdio: "ignore" })
      return candidate
    } catch {}
  }
  return null
}

function currentBranch() {
  return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd: ROOT }).toString().trim().replace(/[^\w.-]+/g, "-")
}

function isBranded(component: string) {
  return exportedComponents().includes(component) && takesSchoolColor(component)
}

function shown(path: string) {
  const near = relative(process.cwd(), path)
  return near.startsWith("..") ? path : near || "."
}

function seconds(since: number) {
  return Math.round((Date.now() - since) / 1000)
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      base: { type: "string" },
      name: { type: "string" },
      upload: { type: "string" },
      out: { type: "string" },
      "no-gifs": { type: "boolean" },
      help: { type: "boolean" },
    },
  })
  if (values.help) return console.log(USAGE)
  const started = Date.now()
  const base = values.base ?? defaultBase()
  const components = positionals.length ? positionals : changedComponents(base)
  if (!components.length) return console.log(`No component changed against ${base}.`)
  const name = values.name ?? currentBranch()
  const out = resolve(values.out ?? join(ROOT, "dist-walkthrough", name))
  mkdirSync(out, { recursive: true })
  for (const file of readdirSync(out).filter((each) => each.startsWith(`${name}-`) || each === MARKDOWN)) rmSync(join(out, file))
  console.log(`Recording ${components.length} ${components.length === 1 ? "component" : "components"}${positionals.length ? "" : ` that changed against ${base}`}: ${components.join(", ")}`)
  for (const component of components.filter((each) => !isOnPage(each))) {
    console.log(`  ${component} is not on the fixture page, so its state sheet stays empty. Add it to checks/fixture/main.tsx and checks/fixture/parts.ts.`)
  }

  const recipes = components.map((component) => ({ recipe: recipeFor(component), branded: isBranded(component) }))
  const { base: url, browser, close } = await startFixture()
  const problems: string[] = []
  const items: Item[] = []
  try {
    const cellTasks = recipes.flatMap(({ recipe, branded }) =>
      rowsFor(branded).flatMap((row) =>
        recipe.states.map((shot) => async () => {
          try {
            return await captureCell(browser, url, recipe, shot, row)
          } catch (error) {
            problems.push(`${recipe.name}, ${shot.label}, ${rowLabel(row, branded)}: ${String(error).split("\n")[0]}`)
            return null
          }
        })
      )
    )
    const cells = await pool(cellTasks, CELL_WORKERS)
    console.log(`State captures: ${cellTasks.length} in ${seconds(started)} seconds.`)
    let offset = 0
    for (const { recipe, branded } of recipes) {
      const rows = rowsFor(branded)
      const grid = rows.map(() => recipe.states.map(() => cells[offset++] ?? null))
      const item: Item = { recipe, branded }
      if (grid.flat().some(Boolean)) {
        const sheet = join(out, `${name}-${recipe.component}-states.png`)
        const columns = recipe.states.map((shot) => shot.label)
        writeFileSync(sheet, await composeSheet(browser, recipe.name.charAt(0).toUpperCase() + recipe.name.slice(1), columns, rows.map((row) => rowLabel(row, branded)), grid))
        item.sheet = sheet
      }
      items.push(item)
    }

    const ffmpeg = values["no-gifs"] ? null : findFfmpeg()
    if (!values["no-gifs"] && !ffmpeg) console.log("ffmpeg is not installed, so the recorder makes no GIFs.")
    const moving = ffmpeg ? items.filter((item) => item.recipe.motion) : []
    const motionStarted = Date.now()
    await pool(
      moving.map((item) => async () => {
        const outs = {
          pointer: join(out, `${name}-${item.recipe.component}-pointer.gif`),
          keyboard: join(out, `${name}-${item.recipe.component}-keyboard.gif`),
        }
        try {
          await recordMotions(browser, url, item.recipe, { school: item.branded ? "dark" : "none" }, outs, ffmpeg!)
          Object.assign(item, outs)
        } catch (error) {
          problems.push(`${item.recipe.name}, GIF: ${String(error).split("\n")[0]}`)
        }
      }),
      MOTION_WORKERS
    )
    if (moving.length) console.log(`GIFs: ${moving.length * 2} in ${seconds(motionStarted)} seconds.`)
  } finally {
    await close()
  }

  const files = items.flatMap((item) => [item.sheet, item.pointer, item.keyboard]).filter((file): file is string => Boolean(file))
  const link = values.upload ? upload(files, values.upload) : (file: string) => relative(out, file)
  const markdown = join(out, MARKDOWN)
  writeFileSync(markdown, walkthroughMarkdown(items, link))

  if (problems.length) {
    console.log(`\n${problems.length} ${problems.length === 1 ? "capture" : "captures"} failed:`)
    for (const problem of problems) console.log(`  - ${problem}`)
  }
  console.log(`\nDone in ${seconds(started)} seconds. ${files.length} images in ${shown(out)}`)
  console.log(`Markdown for the UI walkthrough: ${shown(markdown)}`)
  console.log(`\nTo try the components live: npm run fixture, then open ${LIVE_PREVIEW}?only=${components.join(",")}`)
  process.exitCode = problems.length ? 1 : 0
}

await main()
