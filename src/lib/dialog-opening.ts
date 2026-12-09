import type * as React from "react"

/**
 * How a dialog, an alert dialog or a sheet opens: from a trigger, or from
 * code with `open` and `onOpenChange`. Give one of the two, never both.
 */
export type DialogOpening =
  | {
      /**
       * The control that opens the dialog, usually a button. Leave it out to
       * open the dialog from code with `open`.
       */
      trigger: React.ReactElement
      open?: never
      onOpenChange?: never
    }
  | {
      trigger?: never
      /** Whether the dialog is open, when no trigger opens it. */
      open: boolean
      /** Runs when the dialog opens or closes. */
      onOpenChange: (open: boolean) => void
    }
