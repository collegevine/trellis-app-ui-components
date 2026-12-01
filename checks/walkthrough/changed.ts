import { execFileSync } from "node:child_process"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = fileURLToPath(new URL("../..", import.meta.url))
const SRC = join(ROOT, "src")
const SCHOOL_COLOR = /var\(--school-|--frame-/

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : []
  })
}

function localImports(file: string): string[] {
  const source = readFileSync(file, "utf8")
  return Array.from(source.matchAll(/from "(\.{1,2}\/[^"]+)\.js"/g), (match) => {
    const base = resolve(dirname(file), match[1]!)
    return [`${base}.tsx`, `${base}.ts`].find((candidate) => {
      try {
        return statSync(candidate).isFile()
      } catch {
        return false
      }
    })
  }).filter((path): path is string => Boolean(path))
}

export function exportedComponents(): string[] {
  const index = readFileSync(join(SRC, "index.ts"), "utf8")
  return Array.from(new Set(Array.from(index.matchAll(/from "\.\/components\/([\w-]+)\.js"/g), (match) => match[1]!)))
}

function componentFile(component: string) {
  return join(SRC, "components", `${component}.tsx`)
}

function ownModules(component: string, exported: Set<string>): string[] {
  const seen = new Set<string>()
  const visit = (file: string) => {
    if (seen.has(file)) return
    seen.add(file)
    for (const next of localImports(file)) {
      const name = relative(join(SRC, "components"), next).replace(/\.tsx?$/, "")
      if (!exported.has(name)) visit(next)
    }
  }
  visit(componentFile(component))
  return [...seen]
}

export function takesSchoolColor(component: string) {
  const exported = new Set(exportedComponents())
  return ownModules(component, exported).some((file) => SCHOOL_COLOR.test(readFileSync(file, "utf8")))
}

export function defaultBase() {
  try {
    return execFileSync("gh", ["pr", "view", "--json", "baseRefName", "--jq", ".baseRefName"], { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim()
  } catch {
    return "main"
  }
}

export function changedComponents(base: string): string[] {
  const ref = [`origin/${base}`, base].find((candidate) => {
    try {
      execFileSync("git", ["rev-parse", "--verify", "--quiet", candidate], { cwd: ROOT, stdio: "ignore" })
      return true
    } catch {
      return false
    }
  })
  if (!ref) throw new Error(`The base branch ${base} does not exist here. Fetch it, or pass --base.`)
  const mergeBase = execFileSync("git", ["merge-base", ref, "HEAD"], { cwd: ROOT }).toString().trim()
  const changed = new Set(
    execFileSync("git", ["diff", "--name-only", mergeBase, "--", "src"], { cwd: ROOT })
      .toString()
      .split("\n")
      .filter(Boolean)
      .map((path) => join(ROOT, path))
  )
  const exported = exportedComponents()
  const exportedSet = new Set(exported)
  const known = new Set(sourceFiles(SRC))
  return exported.filter((component) => ownModules(component, exportedSet).some((file) => known.has(file) && changed.has(file)))
}
