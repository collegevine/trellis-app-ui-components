"use client"

import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import { cn } from "../lib/utils.js"

/** Props for {@link Avatar}. */
export type AvatarProps = AvatarPrimitive.Root.Props & {
  /** The avatar's size. Defaults to `default`. */
  size?: "default" | "sm" | "lg"
}

/**
 * A round picture of someone or something. Holds an {@link AvatarImage} and an
 * {@link AvatarFallback}.
 *
 * @example
 * ```tsx
 * <Avatar>
 *   <AvatarImage src={person.photoUrl} alt="" />
 *   <AvatarFallback>MR</AvatarFallback>
 * </Avatar>
 * ```
 */
export function Avatar({
  className,
  size = "default",
  ...props
}: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "group/avatar relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6",
        className
      )}
      {...props}
    />
  )
}

/** The picture in an {@link Avatar}. */
export function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "aspect-square size-full rounded-full object-cover",
        className
      )}
      {...props}
    />
  )
}

/**
 * What the {@link Avatar} shows when there is no picture or the picture fails
 * to load: the initials of the name, or an icon when there is no name. While
 * the picture loads, the avatar is an empty circle.
 */
export function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={(state) =>
        cn(
          "flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs",
          state.imageLoadingStatus === "loading" && "text-transparent",
          typeof className === "function" ? className(state) : className
        )
      }
      {...props}
    />
  )
}

/** A small dot or icon at the bottom right of an {@link Avatar}, such as a status. */
export function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground bg-blend-color ring-2 ring-background select-none",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        className
      )}
      {...props}
    />
  )
}

/** A row of overlapping avatars. */
export function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2 has-data-[size=sm]:-space-x-0.5 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
        className
      )}
      {...props}
    />
  )
}

/**
 * The circle at the end of an {@link AvatarGroup} that shows how many more
 * avatars the group has.
 */
export function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full bg-muted px-1.5 text-sm text-muted-foreground tabular-nums ring-2 ring-background group-has-data-[size=lg]/avatar-group:h-10 group-has-data-[size=lg]/avatar-group:min-w-10 group-has-data-[size=sm]/avatar-group:h-6 group-has-data-[size=sm]/avatar-group:min-w-6 group-has-data-[size=sm]/avatar-group:px-1 group-has-data-[size=sm]/avatar-group:text-xs [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3",
        className
      )}
      {...props}
    />
  )
}
