import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Table } from "./table.js"

describe("Table", () => {
  it("requires the id of the heading that names it", () => {
    // @ts-expect-error every table takes its name from a heading
    expect(renderToStaticMarkup(<Table />)).toContain("<table")
  })
})
