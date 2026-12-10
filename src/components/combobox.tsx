import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react"
import { Field } from "@base-ui/react/field"
import { scrollShadow } from "../lib/scroll-shadow.js"
import { fieldLabelStyles } from "../lib/field-label.js"
import { cn } from "../lib/utils.js"

import { Button } from "./button.js"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "./input-group.js"
import { CaretDownIcon, XIcon, CheckIcon } from "@phosphor-icons/react"

/** One option in a {@link Combobox}. */
export type ComboboxOption<Value> = {
  /** The value that the combobox holds when the user picks the option. */
  value: Value
  /** The option's text. The list filters the options by it as the user types. */
  label: string
  /** A second line under the label, such as an email address. */
  description?: string
}

/** A group of options in a {@link Combobox}. */
export type ComboboxOptionGroup<Value> = {
  /** The heading above the group's options. */
  label?: string
  /** The options in the group. */
  items: readonly ComboboxOption<Value>[]
}

type ComboboxSelection<Value, Multiple extends boolean | undefined> = Multiple extends true
  ? Value[]
  : Value | null

/** Props for {@link Combobox}. */
export type ComboboxProps<Value, Multiple extends boolean | undefined = false> = Omit<
  ComboboxPrimitive.Root.Props<ComboboxOption<Value>, Multiple>,
  "items" | "children" | "value" | "defaultValue" | "onValueChange"
> & {
  /** The options, or the groups of options. */
  items: readonly ComboboxOption<Value>[] | readonly ComboboxOptionGroup<Value>[]
  /** The combobox's name. Every combobox has one. */
  label: string
  /** Hides the label, so that only screen readers read it. */
  hideLabel?: boolean
  /** The text in the field when it is empty. */
  placeholder?: string
  /** The text that the list shows when no option matches. Defaults to "No results.". */
  emptyText?: string
  /** Adds a button that clears the value. */
  showClear?: boolean
  /** The selected value, or the selected values with `multiple`, when the app controls it. */
  value?: ComboboxSelection<Value, Multiple>
  /** The value, or the values with `multiple`, that the combobox starts with. */
  defaultValue?: ComboboxSelection<Value, Multiple>
  /** Runs when the user picks or clears an option. */
  onValueChange?: (value: ComboboxSelection<Value, Multiple>) => void
  /** Classes for the outermost element. */
  className?: string
}

function isGroupList<Value>(
  items: readonly ComboboxOption<Value>[] | readonly ComboboxOptionGroup<Value>[]
): items is readonly ComboboxOptionGroup<Value>[] {
  return items.length > 0 && "items" in items[0]!
}

function ComboboxOptionItem<Value>({ option }: { option: ComboboxOption<Value> }) {
  return (
    <ComboboxItem value={option}>
      <span className="flex min-w-0 flex-col">
        <span>{option.label}</span>
        {option.description ? (
          <span className="text-xs text-muted-foreground">{option.description}</span>
        ) : null}
      </span>
    </ComboboxItem>
  )
}

/**
 * A text field with a list of options that filters as the user types. With
 * `multiple`, the user picks several options, and each one shows as a chip in
 * the field. For a short list, use {@link Select}.
 *
 * @example
 * ```tsx
 * <Combobox label="Counselor" items={counselors} placeholder="Assign a counselor" />
 * ```
 */
export function Combobox<Value, Multiple extends boolean | undefined = false>({
  items,
  label,
  hideLabel,
  placeholder,
  emptyText,
  showClear,
  value,
  defaultValue,
  onValueChange,
  multiple,
  disabled,
  className,
  ...props
}: ComboboxProps<Value, Multiple>) {
  const anchor = useComboboxAnchor()
  const options = isGroupList(items) ? items.flatMap((group) => group.items) : items
  const toOption = (selected: Value) => options.find((option) => Object.is(option.value, selected))
  const toSelection = (selection: ComboboxSelection<Value, Multiple> | undefined) => {
    if (selection === undefined) return undefined
    if (Array.isArray(selection)) return selection.map(toOption).filter((option) => option !== undefined)
    return selection === null ? null : (toOption(selection as Value) ?? null)
  }
  const fromSelection = (selection: unknown) => {
    if (Array.isArray(selection)) return selection.map((option: ComboboxOption<Value>) => option.value)
    return selection === null ? null : (selection as ComboboxOption<Value>).value
  }
  const root = {
    ...props,
    items,
    multiple,
    disabled,
    value: toSelection(value),
    defaultValue: toSelection(defaultValue),
    onValueChange: onValueChange
      ? (selection: unknown) => onValueChange(fromSelection(selection) as ComboboxSelection<Value, Multiple>)
      : undefined,
  } as unknown as ComboboxPrimitive.Root.Props<ComboboxOption<Value>, Multiple>
  return (
    <Field.Root data-slot="combobox" className={cn("flex flex-col gap-1.5", className)}>
      <Field.Label className={cn(fieldLabelStyles, hideLabel && "sr-only")}>{label}</Field.Label>
      <ComboboxPrimitive.Root {...root}>
        {multiple ? (
          <ComboboxChips ref={anchor}>
            <ComboboxValue>
              {(selected: ComboboxOption<Value>[]) => (
                <>
                  {selected.map((option, index) => (
                    <ComboboxChip key={index}>{option.label}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput placeholder={selected.length === 0 ? placeholder : undefined} />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
        ) : (
          <ComboboxInput placeholder={placeholder} showClear={showClear} disabled={disabled} />
        )}
        <ComboboxContent emptyText={emptyText} anchor={multiple ? anchor : undefined}>
          <ComboboxList>
            {isGroupList(items)
              ? (group: ComboboxOptionGroup<Value>, index: number) => (
                  <React.Fragment key={index}>
                    {index > 0 ? <ComboboxSeparator /> : null}
                    <ComboboxGroup items={group.items as ComboboxOption<Value>[]}>
                      {group.label ? <ComboboxLabel>{group.label}</ComboboxLabel> : null}
                      <ComboboxCollection>
                        {(option: ComboboxOption<Value>, optionIndex: number) => (
                          <ComboboxOptionItem key={optionIndex} option={option} />
                        )}
                      </ComboboxCollection>
                    </ComboboxGroup>
                  </React.Fragment>
                )
              : (option: ComboboxOption<Value>, index: number) => (
                  <ComboboxOptionItem key={index} option={option} />
                )}
          </ComboboxList>
        </ComboboxContent>
      </ComboboxPrimitive.Root>
    </Field.Root>
  )
}

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <CaretDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </ComboboxPrimitive.Trigger>
  )
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(className)}
      aria-label="Clear"
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <ComboboxPrimitive.InputGroup render={<InputGroup className={cn("w-auto", className)} />}>
      <ComboboxPrimitive.Input
        render={<InputGroupInput disabled={disabled} />}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </ComboboxPrimitive.InputGroup>
  )
}

function ComboboxContent({
  className,
  children,
  emptyText = "No results.",
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  > & {
    /** The text that the list shows when no option matches. Defaults to "No results.". */
    emptyText?: string
  }) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={cn("group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className )}
          {...props}
        >
          <ComboboxEmpty>{emptyText}</ComboboxEmpty>
          {children}
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain p-1 [background:var(--scroll-shadow)] data-empty:p-0",
        scrollShadow,
        className
      )}
      {...props}
    />
  )
}

function ComboboxItem({
  className,
  children,
  ...props
}: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn(className)}
      {...props}
    />
  )
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  )
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden w-full justify-center py-2 text-center text-sm text-muted-foreground group-data-empty/combobox-content:flex",
        className
      )}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> &
  ComboboxPrimitive.Chips.Props) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={cn(
        "flex min-h-8 flex-wrap items-center gap-1 rounded-lg border border-input bg-transparent bg-clip-padding px-2.5 py-1 text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 has-data-[slot=combobox-chip]:px-1",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean
}) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        "flex h-[calc(--spacing(5.25))] w-fit items-center justify-center gap-1 rounded-sm bg-muted px-1.5 text-xs font-medium whitespace-nowrap text-foreground has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pr-0",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={<Button variant="ghost" size="icon-xs" />}
          className="-ml-1 opacity-50 hover:opacity-100"
          data-slot="combobox-chip-remove"
          aria-label={["Remove", textOf(children)].filter(Boolean).join(" ")}
        >
          <XIcon className="pointer-events-none" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  )
}

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("").trim()
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children)
  return ""
}

function ComboboxChipsInput({
  className,
  ...props
}: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("min-w-16 flex-1 shadow-none outline-none", className)}
      {...props}
    />
  )
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}
