import type { ReactNode } from "react"
import { cn } from "../lib/utils.js"

export function ChoiceLabel({
  label,
  children,
  controlAfter = false,
  className,
}: {
  label: string
  children: ReactNode
  controlAfter?: boolean
  className?: string
}) {
  const control = <span className="flex h-5 shrink-0 items-center">{children}</span>
  return (
    <label
      data-slot="choice-label"
      className={cn(
        "group/choice flex items-start gap-2 text-sm leading-5 has-[[data-disabled]]:cursor-not-allowed",
        controlAfter && "justify-between gap-4",
        className
      )}
    >
      {controlAfter ? null : control}
      <span className="group-has-[[data-disabled]]/choice:opacity-50">{label}</span>
      {controlAfter ? control : null}
    </label>
  )
}
