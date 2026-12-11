"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { fieldLabelStyles } from "../lib/field-label.js"
import { cn } from "../lib/utils.js"
import { CaretDownIcon, CheckIcon, CaretUpIcon } from "@phosphor-icons/react"

/** One option in a {@link Select}. */
export type SelectOption<Value> = {
  /** The value that the select holds when the user picks the option. */
  value: Value
  /** The text that the option shows, in the list and in the button. */
  label: React.ReactNode
}

/** A group of options in a {@link Select}. */
export type SelectOptionGroup<Value> = {
  /** The heading above the group's options. */
  label?: React.ReactNode
  /** The options in the group. */
  items: readonly SelectOption<Value>[]
}

/** Props for {@link Select}. */
export type SelectProps<Value> = Omit<
  SelectPrimitive.Root.Props<Value, false>,
  "items" | "children" | "multiple"
> & {
  /** The options, or the groups of options. */
  items: readonly SelectOption<Value>[] | readonly SelectOptionGroup<Value>[]
  /** The select's name. Every select has one. */
  label: string
  /** Hides the label, so that only screen readers read it. */
  hideLabel?: boolean
  /** The text in the button when no option is selected. */
  placeholder?: React.ReactNode
  /** The button's size. Defaults to `default`. */
  size?: "sm" | "default"
  /** Classes for the outermost element. */
  className?: string
}

function isGroupList<Value>(
  items: readonly SelectOption<Value>[] | readonly SelectOptionGroup<Value>[]
): items is readonly SelectOptionGroup<Value>[] {
  return items.length > 0 && "items" in items[0]!
}

function optionLabels<Value>(
  items: readonly SelectOption<Value>[] | readonly SelectOptionGroup<Value>[]
) {
  const options = isGroupList(items) ? items.flatMap((group) => group.items) : items
  return options.map((option) => option.label)
}

function SelectWidth({ labels }: { labels: React.ReactNode[] }) {
  return (
    <>
      <span aria-hidden data-slot="select-width" className="invisible col-start-1 row-start-1 h-0 w-24" />
      {labels.map((label, index) => (
        <span
          key={index}
          aria-hidden
          data-slot="select-width"
          className="invisible col-start-1 row-start-1 h-0 max-w-64 truncate pr-2"
        >
          {label}
        </span>
      ))}
    </>
  )
}

function SelectOptions<Value>({ options }: { options: readonly SelectOption<Value>[] }) {
  return options.map((option, index) => (
    <SelectItem key={index} value={option.value}>
      {option.label}
    </SelectItem>
  ))
}

/**
 * A button that opens a short list of options, of which the user picks one.
 *
 * @example
 * ```tsx
 * <Select label="Term" items={terms} defaultValue="fall-2027" />
 * ```
 */
export function Select<Value>({
  items,
  label,
  hideLabel,
  placeholder,
  size,
  className,
  ...props
}: SelectProps<Value>) {
  return (
    <SelectPrimitive.Root items={items} {...props} multiple={false}>
      <div data-slot="select" className={cn("flex flex-col gap-1.5", className)}>
        <SelectPrimitive.Label className={cn(fieldLabelStyles, hideLabel && "sr-only")}>
          {label}
        </SelectPrimitive.Label>
        <SelectTrigger size={size} className="w-full">
          <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] overflow-hidden">
            <SelectValue placeholder={placeholder} className="col-start-1 row-start-1 w-0 min-w-full" />
            <SelectWidth labels={[placeholder, ...optionLabels(items)]} />
          </span>
        </SelectTrigger>
        <SelectContent>
          {isGroupList(items) ? (
            items.map((group, index) => (
              <React.Fragment key={index}>
                {index > 0 ? <SelectSeparator /> : null}
                <SelectGroup>
                  {group.label ? <SelectLabel>{group.label}</SelectLabel> : null}
                  <SelectOptions options={group.items} />
                </SelectGroup>
              </React.Fragment>
            ))
          ) : (
            <SelectOptions options={items} />
          )}
        </SelectContent>
      </div>
    </SelectPrimitive.Root>
  )
}

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn(className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("min-w-0 flex-1 truncate text-left has-[svg]:flex has-[svg]:items-center has-[svg]:gap-1.5", className)}
      {...props}
    />
  )
}

type SelectTriggerProps = SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default"
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: SelectTriggerProps) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-md [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        render={
          <CaretDownIcon weight="bold" className="pointer-events-none size-3 text-muted-foreground" />
        }
      />
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={alignItemWithTrigger}
          className={cn("relative isolate z-50 max-h-(--available-height) w-max max-w-[min(--spacing(80),var(--available-width))] min-w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className )}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List className="scroll-my-1 p-1">{children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex min-w-0 flex-1 gap-2">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon weight="bold" className="pointer-events-none size-3" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <CaretUpIcon
      />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <CaretDownIcon
      />
    </SelectPrimitive.ScrollDownArrow>
  )
}
