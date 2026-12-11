import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.js"

describe("CollapsibleTrigger", () => {
  it("fills its background on hover, past the edges of its label", () => {
    const html = renderToStaticMarkup(
      <Collapsible>
        <CollapsibleTrigger>Show details</CollapsibleTrigger>
        <CollapsibleContent>Details</CollapsibleContent>
      </Collapsible>
    )
    const trigger = html.match(/<button[^>]*data-slot="collapsible-trigger"[^>]*>/)?.[0] ?? ""
    expect(trigger).toMatch(/(^|\s)hover:bg-muted(\s|")/)
    expect(trigger).toMatch(/(^|\s)px-1\.5(\s|")/)
    expect(trigger).toMatch(/(^|\s)-mx-1\.5(\s|")/)
  })
})
