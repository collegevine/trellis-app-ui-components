import { InfoIcon } from "@phosphor-icons/react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Alert, AlertDescription, AlertTitle } from "./alert.js"

describe("Alert", () => {
  it("shows its icon before the title, hidden from screen readers", () => {
    const html = renderToStaticMarkup(
      <Alert icon={InfoIcon}>
        <AlertTitle>12 student records need review</AlertTitle>
        <AlertDescription>Some birth dates differ.</AlertDescription>
      </Alert>
    )
    expect(html).toMatch(/^<div[^>]*role="alert"[^>]*><svg[^>]*aria-hidden="true"/)
    expect(html.indexOf("<svg")).toBeLessThan(html.indexOf("12 student records"))
  })

  it("requires an icon", () => {
    // @ts-expect-error every alert has an icon
    const element = <Alert><AlertTitle>No icon</AlertTitle></Alert>
    expect(element).toBeDefined()
  })
})
